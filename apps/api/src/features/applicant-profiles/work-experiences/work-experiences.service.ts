import { BadRequestException, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, notInArray } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicantWorkExperiences } from '../../../db/schema';
import type { EmploymentType, WorkplaceType } from '../../job-applications/types';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { SyncWorkExperienceItemDto, SyncWorkExperiencesDto } from './dto/sync-work-experiences.dto';
import { sanitizeMetadata } from './validators/work-experience-validators';

export interface ApplicantWorkExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: EmploymentType | null;
  workplaceType: WorkplaceType | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string | null;
  highlights: string[];
  sortOrder: number;
  metadata: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const WORK_EXPERIENCE_SELECT = {
  id: applicantWorkExperiences.id,
  companyName: applicantWorkExperiences.companyName,
  jobTitle: applicantWorkExperiences.jobTitle,
  employmentType: applicantWorkExperiences.employmentType,
  workplaceType: applicantWorkExperiences.workplaceType,
  location: applicantWorkExperiences.location,
  startDate: applicantWorkExperiences.startDate,
  endDate: applicantWorkExperiences.endDate,
  isCurrent: applicantWorkExperiences.isCurrent,
  summary: applicantWorkExperiences.summary,
  highlights: applicantWorkExperiences.highlights,
  sortOrder: applicantWorkExperiences.sortOrder,
  metadata: applicantWorkExperiences.metadata,
  createdAt: applicantWorkExperiences.createdAt,
  updatedAt: applicantWorkExperiences.updatedAt,
} as const;

function assertValidItems(items: SyncWorkExperienceItemDto[]): Set<string> {
  const seenIds = new Set<string>();

  for (const item of items) {
    if (item.id !== undefined) {
      if (seenIds.has(item.id)) {
        throw new BadRequestException('Duplicate work experience id in request');
      }
      seenIds.add(item.id);
    }

    const isCurrent = item.isCurrent ?? false;
    const endDate = item.endDate ?? null;
    if (isCurrent && endDate !== null) {
      throw new BadRequestException('End date must be empty when marking a role as current');
    }
    if (endDate !== null && endDate < item.startDate) {
      throw new BadRequestException('End date must be on or after start date');
    }
  }

  return seenIds;
}

function toNormalizedValues(item: SyncWorkExperienceItemDto, index: number) {
  return {
    companyName: item.companyName,
    jobTitle: item.jobTitle,
    employmentType: item.employmentType ?? null,
    workplaceType: item.workplaceType ?? null,
    location: item.location ?? null,
    startDate: item.startDate,
    endDate: item.endDate ?? null,
    isCurrent: item.isCurrent ?? false,
    summary: item.summary ?? null,
    highlights: item.highlights ?? [],
    sortOrder: item.sortOrder ?? index,
    metadata: item.metadata ? sanitizeMetadata(item.metadata) : {},
  };
}

@Injectable()
export class WorkExperiencesService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly applicantProfilesService: ApplicantProfilesService,
  ) {}

  async list(userId: string): Promise<ApplicantWorkExperience[]> {
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db
      .select(WORK_EXPERIENCE_SELECT)
      .from(applicantWorkExperiences)
      .where(eq(applicantWorkExperiences.profileId, profile.id))
      .orderBy(
        asc(applicantWorkExperiences.sortOrder),
        desc(applicantWorkExperiences.startDate),
        desc(applicantWorkExperiences.createdAt),
      );
  }

  async sync(userId: string, dto: SyncWorkExperiencesDto): Promise<ApplicantWorkExperience[]> {
    const submittedIds = assertValidItems(dto.items);
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ id: applicantWorkExperiences.id })
        .from(applicantWorkExperiences)
        .where(eq(applicantWorkExperiences.profileId, profile.id));

      const ownedIds = new Set(existingRows.map((row) => row.id));
      for (const id of submittedIds) {
        if (!ownedIds.has(id)) {
          throw new BadRequestException('Invalid work experience id');
        }
      }

      // 1. Delete existing rows omitted from the submitted list.
      if (submittedIds.size === 0) {
        await tx.delete(applicantWorkExperiences).where(eq(applicantWorkExperiences.profileId, profile.id));
      } else {
        await tx
          .delete(applicantWorkExperiences)
          .where(
            and(
              eq(applicantWorkExperiences.profileId, profile.id),
              notInArray(applicantWorkExperiences.id, Array.from(submittedIds)),
            ),
          );
      }

      // 2. Update existing rows (preserving their immutable IDs) and insert new rows.
      const now = new Date();
      for (const [index, item] of dto.items.entries()) {
        const values = toNormalizedValues(item, index);
        if (item.id !== undefined) {
          await tx
            .update(applicantWorkExperiences)
            .set({ ...values, updatedAt: now })
            .where(and(eq(applicantWorkExperiences.id, item.id), eq(applicantWorkExperiences.profileId, profile.id)));
        } else {
          await tx.insert(applicantWorkExperiences).values({
            profileId: profile.id,
            ...values,
          });
        }
      }

      // 3. Return the synchronized ordered list.
      return tx
        .select(WORK_EXPERIENCE_SELECT)
        .from(applicantWorkExperiences)
        .where(eq(applicantWorkExperiences.profileId, profile.id))
        .orderBy(
          asc(applicantWorkExperiences.sortOrder),
          desc(applicantWorkExperiences.startDate),
          desc(applicantWorkExperiences.createdAt),
        );
    });
  }
}
