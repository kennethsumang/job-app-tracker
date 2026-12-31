import { createId } from '@paralleldrive/cuid2';
import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ---------------------------------------------------------------------------
// Users (better-auth core `user` model, mapped to the existing `users` table)
// ---------------------------------------------------------------------------

export const users = pgTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  defaultCurrency: text('default_currency').notNull().default('PHP'),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------------------------------------------------------------------------
// Better Auth core tables
// ---------------------------------------------------------------------------

export const session = pgTable('session', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  // Better Auth 1.7.0-1.7.2 required this column. From 1.7.3 it is no longer
  // written, so it must stay nullable (see the Better Auth 1.7 upgrade guide).
  issuer: text('issuer'),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

export const verification = pgTable('verification', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------------------------------------------------------------------------
// Job applications
// ---------------------------------------------------------------------------

export const applicationStatusEnum = pgEnum('application_status', [
  'DRAFT',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'TECHNICAL_INTERVIEW',
  'FINAL_INTERVIEW',
  'OFFER',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
]);

export const employmentTypeEnum = pgEnum('employment_type', [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'TEMPORARY',
  'FREELANCE',
]);

export const workplaceTypeEnum = pgEnum('workplace_type', ['REMOTE', 'HYBRID', 'ONSITE']);

export const salaryPeriodEnum = pgEnum('salary_period', ['HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL']);

export const jobApplications = pgTable('job_applications', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  companyName: text('company_name').notNull(),
  companyWebsite: text('company_website'),
  positionTitle: text('position_title').notNull(),
  status: applicationStatusEnum('status').notNull().default('DRAFT'),
  jobLocation: text('job_location'),
  employmentType: employmentTypeEnum('employment_type'),
  workplaceType: workplaceTypeEnum('workplace_type'),
  salaryMin: numeric('salary_min', { precision: 12, scale: 2, mode: 'number' }),
  salaryMax: numeric('salary_max', { precision: 12, scale: 2, mode: 'number' }),
  salaryCurrency: text('salary_currency'),
  salaryPeriod: salaryPeriodEnum('salary_period'),
  lastContactedAt: timestamp('last_contacted_at'),
  offerDeadline: timestamp('offer_deadline'),
  recruiterName: text('recruiter_name'),
  recruiterEmail: text('recruiter_email'),
  recruiterPhone: text('recruiter_phone'),
  jobPostingUrl: text('job_posting_url'),
  jobDescription: text('job_description'),
  coverLetterUrl: text('cover_letter'),
  source: text('source'),
  notes: text('notes'),
  rejectedAt: timestamp('rejected_at'),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
  deletedAt: timestamp('deleted_at'),
});

export const statusChangelogs = pgTable('status_changelogs', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  applicationId: text('application_id')
    .notNull()
    .references(() => jobApplications.id, { onDelete: 'cascade' }),
  oldStatus: applicationStatusEnum('old_status').notNull(),
  newStatus: applicationStatusEnum('new_status').notNull(),
  changedAt: timestamp('changed_at')
    .notNull()
    .$defaultFn(() => new Date()),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

export const interviewTypeEnum = pgEnum('interview_type', ['SCREENING', 'PHONE', 'TECHNICAL', 'FINAL', 'HR', 'OTHER']);

export const jobApplicationInterviews = pgTable('job_application_interviews', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  applicationId: text('application_id')
    .notNull()
    .references(() => jobApplications.id, { onDelete: 'cascade' }),
  type: interviewTypeEnum('type').notNull(),
  scheduledAt: timestamp('scheduled_at').notNull(),
  timezone: text('timezone').notNull(),
  location: text('location'),
  notes: text('notes'),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
  deletedAt: timestamp('deleted_at'),
});

export const settings = pgTable('settings', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  userId: text('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  language: text('language').notNull().default('en'),
  defaultCurrency: text('default_currency').notNull().default('PHP'),
  defaultSalaryPeriod: salaryPeriodEnum('default_salary_period').notNull().default('MONTHLY'),
  emailNotifications: boolean('email_notifications').notNull().default(true),
});

export const applicationNotes = pgTable('application_notes', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  applicationId: text('application_id')
    .notNull()
    .references(() => jobApplications.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------------------------------------------------------------------------
// Applicant profiles
// ---------------------------------------------------------------------------

export interface ApplicantProfileLink {
  label: string;
  url: string;
  type?: string;
}

export interface ApplicantProfileCustomField {
  label: string;
  value: string;
}

export const applicantProfiles = pgTable('applicant_profiles', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  userId: text('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  fullName: text('full_name'),
  headline: text('headline'),
  summary: text('summary'),
  email: text('email'),
  phone: text('phone'),
  location: text('location'),
  links: jsonb('links').$type<ApplicantProfileLink[]>().notNull().default([]),
  customFields: jsonb('custom_fields').$type<ApplicantProfileCustomField[]>().notNull().default([]),
  createdAt: timestamp('created_at')
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$defaultFn(() => new Date()),
});

export const applicantWorkExperiences = pgTable(
  'applicant_work_experiences',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    profileId: text('profile_id')
      .notNull()
      .references(() => applicantProfiles.id, { onDelete: 'cascade' }),
    companyName: text('company_name').notNull(),
    jobTitle: text('job_title').notNull(),
    employmentType: employmentTypeEnum('employment_type'),
    workplaceType: workplaceTypeEnum('workplace_type'),
    location: text('location'),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    isCurrent: boolean('is_current').notNull().default(false),
    summary: text('summary'),
    highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
    sortOrder: integer('sort_order').notNull().default(0),
    metadata: jsonb('metadata').$type<Record<string, string>>().notNull().default({}),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [index('applicant_work_exp_profile_sort_idx').on(table.profileId, table.sortOrder, table.startDate)],
);

export const applicantEducations = pgTable(
  'applicant_educations',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    profileId: text('profile_id')
      .notNull()
      .references(() => applicantProfiles.id, { onDelete: 'cascade' }),
    institution: text('institution').notNull(),
    program: text('program'),
    location: text('location'),
    startDate: date('start_date'),
    endDate: date('end_date'),
    isCurrent: boolean('is_current').notNull().default(false),
    achievements: text('achievements'),
    highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
    sortOrder: integer('sort_order').notNull().default(0),
    metadata: jsonb('metadata').$type<Record<string, string>>().notNull().default({}),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [index('applicant_edu_profile_sort_idx').on(table.profileId, table.sortOrder, table.startDate)],
);

export const credentialTypeEnum = pgEnum('credential_type', ['CERTIFICATION', 'LICENSE']);

export const applicantCredentials = pgTable(
  'applicant_credentials',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    profileId: text('profile_id')
      .notNull()
      .references(() => applicantProfiles.id, { onDelete: 'cascade' }),
    type: credentialTypeEnum('type').notNull(),
    name: text('name').notNull(),
    issuingOrganization: text('issuing_organization').notNull(),
    credentialId: text('credential_id'),
    credentialUrl: text('credential_url'),
    issuedAt: date('issued_at'),
    expiresAt: date('expires_at'),
    doesNotExpire: boolean('does_not_expire').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    metadata: jsonb('metadata').$type<Record<string, string>>().notNull().default({}),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index('applicant_cred_profile_type_sort_idx').on(table.profileId, table.type, table.sortOrder),
    index('applicant_cred_expires_at_idx').on(table.expiresAt).where(sql`${table.expiresAt} is not null`),
  ],
);

export const skillProficiencyEnum = pgEnum('skill_proficiency', ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']);

export const applicantSkills = pgTable(
  'applicant_skills',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    profileId: text('profile_id')
      .notNull()
      .references(() => applicantProfiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: text('category'),
    proficiency: skillProficiencyEnum('proficiency'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index('applicant_skills_profile_sort_idx').on(table.profileId, table.sortOrder),
    index('applicant_skills_profile_category_sort_idx').on(table.profileId, table.category, table.sortOrder),
    uniqueIndex('applicant_skills_profile_lower_name_uidx').on(table.profileId, sql`lower(${table.name})`),
  ],
);

export const resumePageSizeEnum = pgEnum('resume_page_size', ['A4', 'LETTER', 'LEGAL']);

export type SerializedResumeTemplateContent = Record<string, unknown>;

export const resumeTemplates = pgTable(
  'resume_templates',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    pageSize: resumePageSizeEnum('page_size').notNull().default('A4'),
    content: jsonb('content').$type<SerializedResumeTemplateContent>().notNull(),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [index('resume_templates_user_updated_idx').on(table.userId, table.updatedAt)],
);

// ---------------------------------------------------------------------------
// AI API usage logs
// ---------------------------------------------------------------------------

export const aiUsageStatusEnum = pgEnum('ai_usage_status', ['SUCCESS', 'ERROR']);

export const aiUsageLogs = pgTable(
  'ai_usage_logs',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    feature: text('feature').notNull(),
    provider: text('provider').notNull(),
    model: text('model').notNull(),
    responseId: text('response_id'),
    status: aiUsageStatusEnum('status').notNull().default('SUCCESS'),
    finishReason: text('finish_reason'),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    totalTokens: integer('total_tokens').notNull().default(0),
    cacheHitTokens: integer('cache_hit_tokens'),
    cacheMissTokens: integer('cache_miss_tokens'),
    reasoningTokens: integer('reasoning_tokens'),
    durationMs: integer('duration_ms').notNull().default(0),
    createdAt: timestamp('created_at')
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index('ai_usage_logs_user_created_idx').on(table.userId, table.createdAt),
    index('ai_usage_logs_provider_model_idx').on(table.provider, table.model),
  ],
);
