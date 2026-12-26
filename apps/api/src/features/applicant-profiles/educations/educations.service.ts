import { BadRequestException, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, notInArray } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicantEducations } from '../../../db/schema';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import { sanitizeMetadata } from '../work-experiences/validators/work-experience-validators';
import type { SyncEducationItemDto, SyncEducationsDto } from './dto/sync-educations.dto';

export interface ApplicantEducation {
  id: string;
  institution: string;
  program: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  achievements: string | null;
  highlights: string[];
  sortOrder: number;
  metadata: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const EDUCATION_SELECT = {
  id: applicantEducations.id,
  institution: applicantEducations.institution,
  program: applicantEducations.program,
  location: applicantEducations.location,
  startDate: applicantEducations.startDate,
  endDate: applicantEducations.endDate,
  isCurrent: applicantEducations.isCurrent,
  achievements: applicantEducations.achievements,
  highlights: applicantEducations.highlights,
  sortOrder: applicantEducations.sortOrder,
  metadata: applicantEducations.metadata,
  createdAt: applicantEducations.createdAt,
  updatedAt: applicantEducations.updatedAt,
} as const;

function assertValidItems(items: SyncEducationItemDto[]): Set<string> {
  const seenIds = new Set<string>();

  for (const item of items) {
    if (item.id !== undefined) {
      if (seenIds.has(item.id)) {
        throw new BadRequestException('Duplicate education id in request');
      }
      seenIds.add(item.id);
    }

    const isCurrent = item.isCurrent ?? false;
    const startDate = item.startDate ?? null;
    const endDate = item.endDate ?? null;

    if (isCurrent && endDate !== null) {
      throw new BadRequestException('End date must be empty when marking education as current');
    }
    if (startDate !== null && endDate !== null && endDate < startDate) {
      throw new BadRequestException('End date must be on or after start date');
    }
  }

  return seenIds;
}

function toNormalizedValues(item: SyncEducationItemDto, index: number) {
  return {
    institution: item.institution,
    program: item.program ?? null,
    location: item.location ?? null,
    startDate: item.startDate ?? null,
    endDate: item.endDate ?? null,
    isCurrent: item.isCurrent ?? false,
    achievements: item.achievements ?? null,
    highlights: item.highlights ?? [],
    sortOrder: item.sortOrder ?? index,
    metadata: item.metadata ? sanitizeMetadata(item.metadata) : {},
  };
}

@Injectable()
export class EducationsService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly applicantProfilesService: ApplicantProfilesService,
  ) {}

  async list(userId: string): Promise<ApplicantEducation[]> {
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db
      .select(EDUCATION_SELECT)
      .from(applicantEducations)
      .where(eq(applicantEducations.profileId, profile.id))
      .orderBy(
        asc(applicantEducations.sortOrder),
        desc(applicantEducations.startDate),
        desc(applicantEducations.createdAt),
      );
  }

  async sync(userId: string, dto: SyncEducationsDto): Promise<ApplicantEducation[]> {
    const submittedIds = assertValidItems(dto.items);
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ id: applicantEducations.id })
        .from(applicantEducations)
        .where(eq(applicantEducations.profileId, profile.id));

      const ownedIds = new Set(existingRows.map((row) => row.id));
      for (const id of submittedIds) {
        if (!ownedIds.has(id)) {
          throw new BadRequestException('Invalid education id');
        }
      }

      // 1. Delete existing rows omitted from the submitted list.
      if (submittedIds.size === 0) {
        await tx.delete(applicantEducations).where(eq(applicantEducations.profileId, profile.id));
      } else {
        await tx
          .delete(applicantEducations)
          .where(
            and(
              eq(applicantEducations.profileId, profile.id),
              notInArray(applicantEducations.id, Array.from(submittedIds)),
            ),
          );
      }

      // 2. Update existing rows (preserving their immutable IDs) and insert new rows.
      const now = new Date();
      for (const [index, item] of dto.items.entries()) {
        const values = toNormalizedValues(item, index);
        if (item.id !== undefined) {
          await tx
            .update(applicantEducations)
            .set({ ...values, updatedAt: now })
            .where(and(eq(applicantEducations.id, item.id), eq(applicantEducations.profileId, profile.id)));
        } else {
          await tx.insert(applicantEducations).values({
            profileId: profile.id,
            ...values,
          });
        }
      }

      // 3. Return the synchronized ordered list.
      return tx
        .select(EDUCATION_SELECT)
        .from(applicantEducations)
        .where(eq(applicantEducations.profileId, profile.id))
        .orderBy(
          asc(applicantEducations.sortOrder),
          desc(applicantEducations.startDate),
          desc(applicantEducations.createdAt),
        );
    });
  }
}
