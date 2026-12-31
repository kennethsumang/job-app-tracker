import { Injectable } from '@nestjs/common';
import { asc, desc, eq } from 'drizzle-orm';
import { DrizzleService } from '../../db/drizzle.service';
import {
  type ApplicantProfileCustomField,
  type ApplicantProfileLink,
  applicantCredentials,
  applicantEducations,
  applicantProfiles,
  applicantSkills,
  applicantWorkExperiences,
} from '../../db/schema';
import { CREDENTIAL_SELECT, EDUCATION_SELECT, SKILL_SELECT, WORK_EXPERIENCE_SELECT } from './applicant-profile.selects';
import type { ApplicantCredential } from './credentials/credentials.service';
import type { UpdateApplicantProfileDto } from './dto/update-applicant-profile.dto';
import type { ApplicantEducation } from './educations/educations.service';
import type { ApplicantSkill } from './skills/skills.service';
import type { ApplicantWorkExperience } from './work-experiences/work-experiences.service';

export interface ApplicantProfile {
  id: string;
  fullName: string | null;
  headline: string | null;
  summary: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  links: ApplicantProfileLink[];
  customFields: ApplicantProfileCustomField[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FullApplicantProfile extends ApplicantProfile {
  workExperiences: ApplicantWorkExperience[];
  educations: ApplicantEducation[];
  credentials: ApplicantCredential[];
  skills: ApplicantSkill[];
}

const PROFILE_SELECT = {
  id: applicantProfiles.id,
  fullName: applicantProfiles.fullName,
  headline: applicantProfiles.headline,
  summary: applicantProfiles.summary,
  email: applicantProfiles.email,
  phone: applicantProfiles.phone,
  location: applicantProfiles.location,
  links: applicantProfiles.links,
  customFields: applicantProfiles.customFields,
  createdAt: applicantProfiles.createdAt,
  updatedAt: applicantProfiles.updatedAt,
} as const;

const DEFAULT_PROFILE_VALUES = {
  fullName: null,
  headline: null,
  summary: null,
  email: null,
  phone: null,
  location: null,
  links: [] as ApplicantProfileLink[],
  customFields: [] as ApplicantProfileCustomField[],
};

@Injectable()
export class ApplicantProfilesService {
  constructor(private readonly drizzle: DrizzleService) {}

  async getProfile(userId: string): Promise<ApplicantProfile> {
    const existing = await this.findRow(userId);
    if (existing) {
      return existing;
    }

    // Fallback for users who signed up before applicant_profiles existed.
    await this.drizzle.db.insert(applicantProfiles).values({ userId }).onConflictDoNothing();

    const [created] = await this.drizzle.db
      .select(PROFILE_SELECT)
      .from(applicantProfiles)
      .where(eq(applicantProfiles.userId, userId));

    return created;
  }

  async getFullProfile(userId: string): Promise<FullApplicantProfile> {
    const profile = await this.getProfile(userId);

    const [workExperiences, educations, credentials, skills] = await Promise.all([
      this.drizzle.db
        .select(WORK_EXPERIENCE_SELECT)
        .from(applicantWorkExperiences)
        .where(eq(applicantWorkExperiences.profileId, profile.id))
        .orderBy(
          asc(applicantWorkExperiences.sortOrder),
          desc(applicantWorkExperiences.startDate),
          desc(applicantWorkExperiences.createdAt),
        ),
      this.drizzle.db
        .select(EDUCATION_SELECT)
        .from(applicantEducations)
        .where(eq(applicantEducations.profileId, profile.id))
        .orderBy(
          asc(applicantEducations.sortOrder),
          desc(applicantEducations.startDate),
          desc(applicantEducations.createdAt),
        ),
      this.drizzle.db
        .select(CREDENTIAL_SELECT)
        .from(applicantCredentials)
        .where(eq(applicantCredentials.profileId, profile.id))
        .orderBy(
          asc(applicantCredentials.sortOrder),
          desc(applicantCredentials.issuedAt),
          desc(applicantCredentials.createdAt),
        ),
      this.drizzle.db
        .select(SKILL_SELECT)
        .from(applicantSkills)
        .where(eq(applicantSkills.profileId, profile.id))
        .orderBy(asc(applicantSkills.sortOrder), asc(applicantSkills.createdAt)),
    ]);

    return {
      ...profile,
      workExperiences,
      educations,
      credentials,
      skills,
    };
  }

  async updateProfile(userId: string, dto: UpdateApplicantProfileDto): Promise<ApplicantProfile> {
    const updateValues: Partial<{
      fullName: string | null;
      headline: string | null;
      summary: string | null;
      email: string | null;
      phone: string | null;
      location: string | null;
      links: ApplicantProfileLink[];
      customFields: ApplicantProfileCustomField[];
    }> = {};

    if (dto.fullName !== undefined) updateValues.fullName = dto.fullName;
    if (dto.headline !== undefined) updateValues.headline = dto.headline;
    if (dto.summary !== undefined) updateValues.summary = dto.summary;
    if (dto.email !== undefined) updateValues.email = dto.email;
    if (dto.phone !== undefined) updateValues.phone = dto.phone;
    if (dto.location !== undefined) updateValues.location = dto.location;
    if (dto.links !== undefined) {
      updateValues.links = dto.links.map((link) => ({
        label: link.label,
        url: link.url,
        ...(link.type !== undefined ? { type: link.type } : {}),
      }));
    }
    if (dto.customFields !== undefined) {
      updateValues.customFields = dto.customFields.map((field) => ({
        label: field.label,
        value: field.value,
      }));
    }

    // No-op when the body has no defined fields – return the current profile unchanged.
    if (Object.keys(updateValues).length === 0) {
      return this.getProfile(userId);
    }

    // Ensure a row exists for pre-existing users before updating.
    await this.getProfile(userId);

    const [updated] = await this.drizzle.db
      .update(applicantProfiles)
      .set({
        ...updateValues,
        updatedAt: new Date(),
      })
      .where(eq(applicantProfiles.userId, userId))
      .returning(PROFILE_SELECT);

    return updated;
  }

  async resetProfile(userId: string): Promise<ApplicantProfile> {
    // Ensure a row exists for pre-existing users before resetting.
    await this.getProfile(userId);

    const [reset] = await this.drizzle.db
      .update(applicantProfiles)
      .set({
        ...DEFAULT_PROFILE_VALUES,
        updatedAt: new Date(),
      })
      .where(eq(applicantProfiles.userId, userId))
      .returning(PROFILE_SELECT);

    return reset;
  }

  private async findRow(userId: string): Promise<ApplicantProfile | undefined> {
    const [row] = await this.drizzle.db
      .select(PROFILE_SELECT)
      .from(applicantProfiles)
      .where(eq(applicantProfiles.userId, userId));

    return row;
  }
}
