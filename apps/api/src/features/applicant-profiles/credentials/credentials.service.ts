import { BadRequestException, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, notInArray } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicantCredentials } from '../../../db/schema';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import { sanitizeMetadata } from '../work-experiences/validators/work-experience-validators';
import type { CredentialType, SyncCredentialItemDto, SyncCredentialsDto } from './dto/sync-credentials.dto';

export interface ApplicantCredential {
  id: string;
  type: CredentialType;
  name: string;
  issuingOrganization: string;
  credentialId: string | null;
  credentialUrl: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  doesNotExpire: boolean;
  sortOrder: number;
  metadata: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const CREDENTIAL_SELECT = {
  id: applicantCredentials.id,
  type: applicantCredentials.type,
  name: applicantCredentials.name,
  issuingOrganization: applicantCredentials.issuingOrganization,
  credentialId: applicantCredentials.credentialId,
  credentialUrl: applicantCredentials.credentialUrl,
  issuedAt: applicantCredentials.issuedAt,
  expiresAt: applicantCredentials.expiresAt,
  doesNotExpire: applicantCredentials.doesNotExpire,
  sortOrder: applicantCredentials.sortOrder,
  metadata: applicantCredentials.metadata,
  createdAt: applicantCredentials.createdAt,
  updatedAt: applicantCredentials.updatedAt,
} as const;

function assertValidItems(items: SyncCredentialItemDto[]): Set<string> {
  const seenIds = new Set<string>();

  for (const item of items) {
    if (item.id !== undefined) {
      if (seenIds.has(item.id)) {
        throw new BadRequestException('Duplicate credential id in request');
      }
      seenIds.add(item.id);
    }

    const doesNotExpire = item.doesNotExpire ?? false;
    const issuedAt = item.issuedAt ?? null;
    const expiresAt = item.expiresAt ?? null;

    if (doesNotExpire && expiresAt !== null) {
      throw new BadRequestException('Expiration date must be empty when credential does not expire');
    }
    if (issuedAt !== null && expiresAt !== null && expiresAt < issuedAt) {
      throw new BadRequestException('Expiration date must be on or after issue date');
    }
  }

  return seenIds;
}

function toNormalizedValues(item: SyncCredentialItemDto, index: number) {
  return {
    type: item.type,
    name: item.name,
    issuingOrganization: item.issuingOrganization,
    credentialId: item.credentialId ?? null,
    credentialUrl: item.credentialUrl ?? null,
    issuedAt: item.issuedAt ?? null,
    expiresAt: item.expiresAt ?? null,
    doesNotExpire: item.doesNotExpire ?? false,
    sortOrder: item.sortOrder ?? index,
    metadata: item.metadata ? sanitizeMetadata(item.metadata) : {},
  };
}

@Injectable()
export class CredentialsService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly applicantProfilesService: ApplicantProfilesService,
  ) {}

  async list(userId: string): Promise<ApplicantCredential[]> {
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db
      .select(CREDENTIAL_SELECT)
      .from(applicantCredentials)
      .where(eq(applicantCredentials.profileId, profile.id))
      .orderBy(
        asc(applicantCredentials.sortOrder),
        desc(applicantCredentials.issuedAt),
        desc(applicantCredentials.createdAt),
      );
  }

  async sync(userId: string, dto: SyncCredentialsDto): Promise<ApplicantCredential[]> {
    const submittedIds = assertValidItems(dto.items);
    const profile = await this.applicantProfilesService.getProfile(userId);

    return this.drizzle.db.transaction(async (tx) => {
      const existingRows = await tx
        .select({ id: applicantCredentials.id })
        .from(applicantCredentials)
        .where(eq(applicantCredentials.profileId, profile.id));

      const ownedIds = new Set(existingRows.map((row) => row.id));
      for (const id of submittedIds) {
        if (!ownedIds.has(id)) {
          throw new BadRequestException('Invalid credential id');
        }
      }

      // 1. Delete existing rows omitted from the submitted list.
      if (submittedIds.size === 0) {
        await tx.delete(applicantCredentials).where(eq(applicantCredentials.profileId, profile.id));
      } else {
        await tx
          .delete(applicantCredentials)
          .where(
            and(
              eq(applicantCredentials.profileId, profile.id),
              notInArray(applicantCredentials.id, Array.from(submittedIds)),
            ),
          );
      }

      // 2. Update existing rows (preserving their immutable IDs) and insert new rows.
      const now = new Date();
      for (const [index, item] of dto.items.entries()) {
        const values = toNormalizedValues(item, index);
        if (item.id !== undefined) {
          await tx
            .update(applicantCredentials)
            .set({ ...values, updatedAt: now })
            .where(and(eq(applicantCredentials.id, item.id), eq(applicantCredentials.profileId, profile.id)));
        } else {
          await tx.insert(applicantCredentials).values({
            profileId: profile.id,
            ...values,
          });
        }
      }

      // 3. Return the synchronized ordered list.
      return tx
        .select(CREDENTIAL_SELECT)
        .from(applicantCredentials)
        .where(eq(applicantCredentials.profileId, profile.id))
        .orderBy(
          asc(applicantCredentials.sortOrder),
          desc(applicantCredentials.issuedAt),
          desc(applicantCredentials.createdAt),
        );
    });
  }
}
