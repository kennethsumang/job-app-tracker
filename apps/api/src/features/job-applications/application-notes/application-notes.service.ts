import { Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicationNotes, jobApplications } from '../../../db/schema';
import type { CreateNoteDto } from './dto/create-note.dto';
import type { UpdateNoteDto } from './dto/update-note.dto';
import type { ApplicationNote } from './types';

@Injectable()
export class ApplicationNotesService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async getApplicationNotes(userId: string, applicationId: string): Promise<ApplicationNote[]> {
    return this.drizzleService.db
      .select({
        id: applicationNotes.id,
        applicationId: applicationNotes.applicationId,
        content: applicationNotes.content,
        createdAt: applicationNotes.createdAt,
        updatedAt: applicationNotes.updatedAt,
      })
      .from(applicationNotes)
      .innerJoin(jobApplications, eq(applicationNotes.applicationId, jobApplications.id))
      .where(
        and(
          eq(applicationNotes.applicationId, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .orderBy(desc(applicationNotes.createdAt));
  }

  async createNote(userId: string, applicationId: string, dto: CreateNoteDto): Promise<ApplicationNote> {
    const [application] = await this.drizzleService.db
      .select({ id: jobApplications.id })
      .from(jobApplications)
      .where(
        and(
          eq(jobApplications.id, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .limit(1);

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    const [note] = await this.drizzleService.db
      .insert(applicationNotes)
      .values({ applicationId, content: dto.content })
      .returning();

    return note;
  }

  async updateNote(
    userId: string,
    applicationId: string,
    noteId: string,
    dto: UpdateNoteDto,
  ): Promise<ApplicationNote> {
    await this.findOwnedNote(userId, applicationId, noteId);

    const updateData: Partial<typeof applicationNotes.$inferInsert> = { updatedAt: new Date() };
    if (dto.content !== undefined) updateData.content = dto.content;

    const [updated] = await this.drizzleService.db
      .update(applicationNotes)
      .set(updateData)
      .where(eq(applicationNotes.id, noteId))
      .returning();

    return updated;
  }

  async deleteNote(userId: string, applicationId: string, noteId: string): Promise<void> {
    await this.findOwnedNote(userId, applicationId, noteId);

    await this.drizzleService.db.delete(applicationNotes).where(eq(applicationNotes.id, noteId));
  }

  /** Load a note owned by `userId` under `applicationId`, or throw 404. */
  private async findOwnedNote(userId: string, applicationId: string, noteId: string): Promise<{ id: string }> {
    const [note] = await this.drizzleService.db
      .select({ id: applicationNotes.id })
      .from(applicationNotes)
      .innerJoin(jobApplications, eq(applicationNotes.applicationId, jobApplications.id))
      .where(
        and(
          eq(applicationNotes.id, noteId),
          eq(applicationNotes.applicationId, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .limit(1);

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    return note;
  }
}
