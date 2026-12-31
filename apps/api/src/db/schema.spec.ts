import { getTableConfig } from 'drizzle-orm/pg-core';
import {
  account,
  aiUsageLogs,
  applicantCredentials,
  applicantEducations,
  applicantProfiles,
  applicantSkills,
  applicantWorkExperiences,
  jobApplications,
  resumeTemplates,
} from './schema';

describe('db schema: account', () => {
  const config = getTableConfig(account);

  // Better Auth 1.7.0-1.7.2 required `account.issuer`; from 1.7.3 it is no longer
  // written. A NOT NULL `issuer` makes every account insert (sign-up) fail, and
  // Better Auth rejects the schema at runtime (SchemaMismatchError).
  it('keeps issuer nullable so Better Auth can insert accounts without it', () => {
    const issuer = config.columns.find((column) => column.name === 'issuer');

    expect(issuer).toBeDefined();
    expect(issuer?.notNull).toBe(false);
  });

  it('does not enforce a unique index on (issuer, account_id)', () => {
    const names = config.indexes.map((index) => index.config.name);

    expect(names).not.toContain('account_issuer_account_id_unique');
  });
});

describe('db schema: job_applications', () => {
  const config = getTableConfig(jobApplications);

  it('defines nullable job_description column', () => {
    const jobDescription = config.columns.find((column) => column.name === 'job_description');

    expect(jobDescription).toBeDefined();
    expect(jobDescription?.notNull).toBe(false);
  });
});

describe('db schema: applicant_profiles', () => {
  const config = getTableConfig(applicantProfiles);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    expect(byName.get('id')?.notNull).toBe(true);
    expect(byName.get('user_id')?.notNull).toBe(true);
    expect(byName.get('user_id')?.isUnique).toBe(true);

    for (const nullableCol of ['full_name', 'headline', 'summary', 'email', 'phone', 'location']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('links')?.notNull).toBe(true);
    expect(byName.get('links')?.default).toEqual([]);
    expect(byName.get('custom_fields')?.notNull).toBe(true);
    expect(byName.get('custom_fields')?.default).toEqual([]);
    expect(byName.get('created_at')?.notNull).toBe(true);
    expect(byName.get('updated_at')?.notNull).toBe(true);
  });

  it('cascades deletion when the owning user is deleted', () => {
    const userFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'user_id'));

    expect(userFk).toBeDefined();
    expect(userFk?.onDelete).toBe('cascade');
    expect(userFk?.reference().foreignTable).toBeDefined();
    expect(userFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });
});

describe('db schema: applicant_work_experiences', () => {
  const config = getTableConfig(applicantWorkExperiences);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of [
      'id',
      'profile_id',
      'company_name',
      'job_title',
      'start_date',
      'created_at',
      'updated_at',
    ]) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    for (const nullableCol of ['employment_type', 'workplace_type', 'location', 'end_date', 'summary']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('is_current')?.notNull).toBe(true);
    expect(byName.get('is_current')?.default).toBe(false);
    expect(byName.get('highlights')?.notNull).toBe(true);
    expect(byName.get('highlights')?.default).toEqual([]);
    expect(byName.get('sort_order')?.notNull).toBe(true);
    expect(byName.get('sort_order')?.default).toBe(0);
    expect(byName.get('metadata')?.notNull).toBe(true);
    expect(byName.get('metadata')?.default).toEqual({});
  });

  it('cascades deletion when the owning applicant_profiles row is deleted', () => {
    const profileFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'profile_id'));

    expect(profileFk).toBeDefined();
    expect(profileFk?.onDelete).toBe('cascade');
    expect(profileFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates the composite index on (profile_id, sort_order, start_date)', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('applicant_work_exp_profile_sort_idx');
  });
});

describe('db schema: applicant_educations', () => {
  const config = getTableConfig(applicantEducations);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of ['id', 'profile_id', 'institution', 'created_at', 'updated_at']) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    for (const nullableCol of ['program', 'location', 'start_date', 'end_date', 'achievements']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('is_current')?.notNull).toBe(true);
    expect(byName.get('is_current')?.default).toBe(false);
    expect(byName.get('highlights')?.notNull).toBe(true);
    expect(byName.get('highlights')?.default).toEqual([]);
    expect(byName.get('sort_order')?.notNull).toBe(true);
    expect(byName.get('sort_order')?.default).toBe(0);
    expect(byName.get('metadata')?.notNull).toBe(true);
    expect(byName.get('metadata')?.default).toEqual({});
  });

  it('cascades deletion when the owning applicant_profiles row is deleted', () => {
    const profileFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'profile_id'));

    expect(profileFk).toBeDefined();
    expect(profileFk?.onDelete).toBe('cascade');
    expect(profileFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates the composite index on (profile_id, sort_order, start_date)', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('applicant_edu_profile_sort_idx');
  });
});

describe('db schema: applicant_credentials', () => {
  const config = getTableConfig(applicantCredentials);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of [
      'id',
      'profile_id',
      'type',
      'name',
      'issuing_organization',
      'created_at',
      'updated_at',
    ]) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    for (const nullableCol of ['credential_id', 'credential_url', 'issued_at', 'expires_at']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('does_not_expire')?.notNull).toBe(true);
    expect(byName.get('does_not_expire')?.default).toBe(false);
    expect(byName.get('sort_order')?.notNull).toBe(true);
    expect(byName.get('sort_order')?.default).toBe(0);
    expect(byName.get('metadata')?.notNull).toBe(true);
    expect(byName.get('metadata')?.default).toEqual({});
  });

  it('cascades deletion when the owning applicant_profiles row is deleted', () => {
    const profileFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'profile_id'));

    expect(profileFk).toBeDefined();
    expect(profileFk?.onDelete).toBe('cascade');
    expect(profileFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates the expected indexes including partial expires_at index', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('applicant_cred_profile_type_sort_idx');
    expect(names).toContain('applicant_cred_expires_at_idx');
  });
});

describe('db schema: applicant_skills', () => {
  const config = getTableConfig(applicantSkills);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of ['id', 'profile_id', 'name', 'sort_order', 'created_at', 'updated_at']) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    for (const nullableCol of ['category', 'proficiency']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('sort_order')?.default).toBe(0);
  });

  it('cascades deletion when the owning applicant_profiles row is deleted', () => {
    const profileFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'profile_id'));

    expect(profileFk).toBeDefined();
    expect(profileFk?.onDelete).toBe('cascade');
    expect(profileFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates the expected indexes including case-insensitive unique skill name per profile', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('applicant_skills_profile_sort_idx');
    expect(names).toContain('applicant_skills_profile_category_sort_idx');
    expect(names).toContain('applicant_skills_profile_lower_name_uidx');

    const uniqueIdx = config.indexes.find((idx) => idx.config.name === 'applicant_skills_profile_lower_name_uidx');
    expect(uniqueIdx?.config.unique).toBe(true);
  });
});

describe('db schema: resume_templates', () => {
  const config = getTableConfig(resumeTemplates);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of ['id', 'user_id', 'name', 'page_size', 'content', 'created_at', 'updated_at']) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    expect(byName.get('page_size')?.default).toBe('A4');
  });

  it('cascades deletion when the owning user is deleted', () => {
    const userFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'user_id'));

    expect(userFk).toBeDefined();
    expect(userFk?.onDelete).toBe('cascade');
    expect(userFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates the composite index on (user_id, updated_at)', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('resume_templates_user_updated_idx');
  });
});

describe('db schema: ai_usage_logs', () => {
  const config = getTableConfig(aiUsageLogs);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    for (const requiredCol of [
      'id',
      'user_id',
      'feature',
      'provider',
      'model',
      'status',
      'input_tokens',
      'output_tokens',
      'total_tokens',
      'duration_ms',
      'created_at',
    ]) {
      expect(byName.get(requiredCol)?.notNull).toBe(true);
    }

    for (const nullableCol of [
      'response_id',
      'finish_reason',
      'cache_hit_tokens',
      'cache_miss_tokens',
      'reasoning_tokens',
    ]) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('status')?.default).toBe('SUCCESS');
    expect(byName.get('input_tokens')?.default).toBe(0);
    expect(byName.get('output_tokens')?.default).toBe(0);
    expect(byName.get('total_tokens')?.default).toBe(0);
    expect(byName.get('duration_ms')?.default).toBe(0);
  });

  it('cascades deletion when the owning user is deleted', () => {
    const userFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'user_id'));

    expect(userFk).toBeDefined();
    expect(userFk?.onDelete).toBe('cascade');
    expect(userFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });

  it('creates indexes on (user_id, created_at) and (provider, model)', () => {
    const names = config.indexes.map((idx) => idx.config.name);
    expect(names).toContain('ai_usage_logs_user_created_idx');
    expect(names).toContain('ai_usage_logs_provider_model_idx');
  });
});
