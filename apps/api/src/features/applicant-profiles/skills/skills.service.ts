import { BadRequestException, Injectable } from '@nestjs/common';
import { and, asc, eq, notInArray } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicantSkills } from '../../../db/schema';
import { SKILL_SELECT } from '../applicant-profile.selects';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { SkillProficiency, SyncSkillItemDto, SyncSkillsDto } from './dto/sync-skills.dto';

export interface ApplicantSkill {
  id: string;
  name: string;
  category: string | null;
  proficiency: SkillProficiency | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

function assertValidItems(items: SyncSkillItemDto[]): Set<string> {
  const seenIds = new Set<string>();
  const seenLowerNames = new Set<string>();

  for (const item of items) {
    if (item.id !== undefined) {
      if (seenIds.has(item.id)) {
        throw new BadRequestException('Duplicate skill id in request');
      }
      seenIds.add(item.id);
    }

    const normalizedName = item.name.toLowerCase();
    if (seenLowerNames.has(normalizedName)) {
      throw new BadRequestException(`Duplicate skill name in request: ${item.name}`);
    }
    seenLowerNames.add(normalizedName);
  }

  return seenIds;
}

function toNormalizedValues(item: SyncSkillItemDto, index: number) {
  return {
    name: item.name,
    category: item.category ?? null,
    proficiency: item.proficiency ?? null,
    sortOrder: item.sortOrder ?? index,
  };
}

function findCollidingSkillIds(
  items: SyncSkillItemDto[],
  ownedById: Map<string, string>,
  submittedIds: Set<string>,
): string[] {
  const survivingLowerNames = new Set<string>();
  for (const id of submittedIds) {
    const existingName = ownedById.get(id);
    if (existingName !== undefined) {
      survivingLowerNames.add(existingName.toLowerCase());
    }
  }

  const collidingIds: string[] = [];
  for (const item of items) {
    if (item.id === undefined) continue;
    const oldName = ownedById.get(item.id);
    if (
      oldName !== undefined &&
      oldName.toLowerCase() !== item.name.toLowerCase() &&
      survivingLowerNames.has(item.name.toLowerCase())
    ) {
      collidingIds.push(item.id);
    }
  }

  return collidingIds;
}

@Injectable()
export class SkillsService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly applicantProfilesService: ApplicantProfilesService,
  ) {}

  async list(userId: string): Promise<ApplicantSkill[]> {
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db
      .select(SKILL_SELECT)
      .from(applicantSkills)
      .where(eq(applicantSkills.profileId, profile.id))
      .orderBy(asc(applicantSkills.sortOrder), asc(applicantSkills.createdAt));
  }

  async sync(userId: string, dto: SyncSkillsDto): Promise<ApplicantSkill[]> {
    const submittedIds = assertValidItems(dto.items);
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ id: applicantSkills.id, name: applicantSkills.name })
        .from(applicantSkills)
        .where(eq(applicantSkills.profileId, profile.id));

      const ownedById = new Map(existingRows.map((row) => [row.id, row.name]));
      for (const id of submittedIds) {
        if (!ownedById.has(id)) {
          throw new BadRequestException('Invalid skill id');
        }
      }

      // 1. Delete existing rows omitted from the submitted list.
      if (submittedIds.size === 0) {
        await tx.delete(applicantSkills).where(eq(applicantSkills.profileId, profile.id));
      } else {
        await tx
          .delete(applicantSkills)
          .where(
            and(
              eq(applicantSkills.profileId, profile.id),
              notInArray(applicantSkills.id, Array.from(submittedIds)),
            ),
          );
      }

      // 2. Temporarily rename surviving rows whose new name collides with another
      //    surviving row's old name so `(profile_id, lower(name))` stays unique mid-sync.
      const now = new Date();
      for (const id of findCollidingSkillIds(dto.items, ownedById, submittedIds)) {
        await tx
          .update(applicantSkills)
          .set({ name: `__tmp_skill_${id}`, updatedAt: now })
          .where(and(eq(applicantSkills.id, id), eq(applicantSkills.profileId, profile.id)));
      }

      // 3. Update existing rows (preserving their immutable IDs) and insert new rows.
      for (const [index, item] of dto.items.entries()) {
        const values = toNormalizedValues(item, index);
        if (item.id !== undefined) {
          await tx
            .update(applicantSkills)
            .set({ ...values, updatedAt: now })
            .where(and(eq(applicantSkills.id, item.id), eq(applicantSkills.profileId, profile.id)));
        } else {
          await tx.insert(applicantSkills).values({
            profileId: profile.id,
            ...values,
          });
        }
      }

      // 4. Return the synchronized ordered list.
      return tx
        .select(SKILL_SELECT)
        .from(applicantSkills)
        .where(eq(applicantSkills.profileId, profile.id))
        .orderBy(asc(applicantSkills.sortOrder), asc(applicantSkills.createdAt));
    });
  }
}
