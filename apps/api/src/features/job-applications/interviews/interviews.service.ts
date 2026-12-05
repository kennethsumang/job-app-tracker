import { Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, gte, isNull, lte } from 'drizzle-orm';
import { fromTimezoneToUtc } from '../../../common/timezone-utils';
import { DrizzleService } from '../../../db/drizzle.service';
import { jobApplicationInterviews, jobApplications } from '../../../db/schema';
import type { CreateInterviewDto } from '../dto/create-interview.dto';
import type { GetUpcomingInterviewsDto } from '../dto/get-upcoming-interviews.dto';
import type { GetUserInterviewsDto } from '../dto/get-user-interviews.dto';
import type { UpdateInterviewDto } from '../dto/update-interview.dto';
import type { JobApplicationInterview } from '../types';

@Injectable()
export class InterviewsService {
  constructor(private readonly drizzleService: DrizzleService) {}

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Build a pre-configured select query that joins `jobApplicationInterviews`
   * to `jobApplications`.  Callers add their own where / orderBy / limit.
   */
  private buildInterviewsBaseQuery() {
    return this.drizzleService.db
      .select({
        id: jobApplicationInterviews.id,
        applicationId: jobApplicationInterviews.applicationId,
        type: jobApplicationInterviews.type,
        scheduledAt: jobApplicationInterviews.scheduledAt,
        timezone: jobApplicationInterviews.timezone,
        location: jobApplicationInterviews.location,
        notes: jobApplicationInterviews.notes,
        createdAt: jobApplicationInterviews.createdAt,
        updatedAt: jobApplicationInterviews.updatedAt,
      })
      .from(jobApplicationInterviews)
      .innerJoin(jobApplications, eq(jobApplicationInterviews.applicationId, jobApplications.id));
  }

  async getApplicationInterviews(userId: string, applicationId: string): Promise<JobApplicationInterview[]> {
    const interviews = await this.drizzleService.db
      .select({
        id: jobApplicationInterviews.id,
        applicationId: jobApplicationInterviews.applicationId,
        type: jobApplicationInterviews.type,
        scheduledAt: jobApplicationInterviews.scheduledAt,
        timezone: jobApplicationInterviews.timezone,
        location: jobApplicationInterviews.location,
        notes: jobApplicationInterviews.notes,
        createdAt: jobApplicationInterviews.createdAt,
        updatedAt: jobApplicationInterviews.updatedAt,
      })
      .from(jobApplicationInterviews)
      .innerJoin(jobApplications, eq(jobApplicationInterviews.applicationId, jobApplications.id))
      .where(
        and(
          eq(jobApplicationInterviews.applicationId, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      );

    return interviews;
  }

  async createInterview(
    userId: string,
    applicationId: string,
    dto: CreateInterviewDto,
  ): Promise<JobApplicationInterview> {
    // Verify the application belongs to the user and is not soft-deleted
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

    const [interview] = await this.drizzleService.db
      .insert(jobApplicationInterviews)
      .values({
        applicationId,
        type: dto.type,
        scheduledAt: new Date(dto.scheduledAt),
        timezone: dto.timezone,
        location: dto.location ?? null,
        notes: dto.notes ?? null,
      })
      .returning();

    return {
      id: interview.id,
      applicationId: interview.applicationId,
      type: interview.type,
      scheduledAt: interview.scheduledAt,
      timezone: interview.timezone,
      location: interview.location,
      notes: interview.notes,
      createdAt: interview.createdAt,
      updatedAt: interview.updatedAt,
    };
  }

  async updateInterview(
    userId: string,
    applicationId: string,
    interviewId: string,
    dto: UpdateInterviewDto,
  ): Promise<JobApplicationInterview> {
    // Verify the interview exists and belongs to an application owned by the user
    const [existing] = await this.drizzleService.db
      .select({
        id: jobApplicationInterviews.id,
      })
      .from(jobApplicationInterviews)
      .innerJoin(jobApplications, eq(jobApplicationInterviews.applicationId, jobApplications.id))
      .where(
        and(
          eq(jobApplicationInterviews.id, interviewId),
          eq(jobApplicationInterviews.applicationId, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .limit(1);

    if (!existing) {
      throw new NotFoundException('Interview not found');
    }

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (dto.type !== undefined) updateData.type = dto.type;
    if (dto.scheduledAt !== undefined) updateData.scheduledAt = new Date(dto.scheduledAt);
    if (dto.timezone !== undefined) updateData.timezone = dto.timezone;
    if (dto.location !== undefined) updateData.location = dto.location;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    const [updated] = await this.drizzleService.db
      .update(jobApplicationInterviews)
      .set(updateData)
      .where(eq(jobApplicationInterviews.id, interviewId))
      .returning();

    return {
      id: updated.id,
      applicationId: updated.applicationId,
      type: updated.type,
      scheduledAt: updated.scheduledAt,
      timezone: updated.timezone,
      location: updated.location,
      notes: updated.notes,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  /**
   * Return all interviews owned by `userId` whose `scheduledAt` falls between
   * `dto.from` and `dto.to` (inclusive).  The `from`/`to` values are
   * interpreted in `dto.timezone` and converted to UTC for the database query.
   */
  async getUserInterviews(userId: string, dto: GetUserInterviewsDto): Promise<JobApplicationInterview[]> {
    const utcFrom = fromTimezoneToUtc(dto.from, dto.timezone);
    const utcTo = fromTimezoneToUtc(dto.to, dto.timezone);

    return this.buildInterviewsBaseQuery()
      .where(
        and(
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
          gte(jobApplicationInterviews.scheduledAt, utcFrom),
          lte(jobApplicationInterviews.scheduledAt, utcTo),
        ),
      )
      .orderBy(asc(jobApplicationInterviews.scheduledAt));
  }

  /**
   * Return the nearest `dto.top` interviews on or after `dto.from`,
   * ordered by scheduledAt ascending.
   */
  async getUpcomingInterviews(userId: string, dto: GetUpcomingInterviewsDto): Promise<JobApplicationInterview[]> {
    const utcFrom = fromTimezoneToUtc(dto.from, dto.timezone);

    return this.buildInterviewsBaseQuery()
      .where(
        and(
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
          gte(jobApplicationInterviews.scheduledAt, utcFrom),
        ),
      )
      .orderBy(asc(jobApplicationInterviews.scheduledAt))
      .limit(dto.top);
  }

  async deleteInterview(userId: string, applicationId: string, interviewId: string): Promise<void> {
    // Verify the interview exists and belongs to an application owned by the user
    const [existing] = await this.drizzleService.db
      .select({
        id: jobApplicationInterviews.id,
      })
      .from(jobApplicationInterviews)
      .innerJoin(jobApplications, eq(jobApplicationInterviews.applicationId, jobApplications.id))
      .where(
        and(
          eq(jobApplicationInterviews.id, interviewId),
          eq(jobApplicationInterviews.applicationId, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .limit(1);

    if (!existing) {
      throw new NotFoundException('Interview not found');
    }

    await this.drizzleService.db.delete(jobApplicationInterviews).where(eq(jobApplicationInterviews.id, interviewId));
  }
}
