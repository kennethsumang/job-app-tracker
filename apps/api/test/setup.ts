import path from 'node:path';
import { config } from 'dotenv';
import { Pool } from 'pg';

config({ path: path.resolve(__dirname, '../.env.test') });

const setup = async (): Promise<void> => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  console.log(`Setting up test database using connection string: ${connectionString}`);
  const pool = new Pool({ connectionString });

  // Drop tables in reverse dependency order
  await pool.query(`
    DROP TABLE IF EXISTS ai_usage_logs CASCADE;
    DROP TABLE IF EXISTS resume_templates CASCADE;
    DROP TABLE IF EXISTS application_notes CASCADE;
    DROP TABLE IF EXISTS job_application_interviews CASCADE;
    DROP TABLE IF EXISTS status_changelogs CASCADE;
    DROP TABLE IF EXISTS job_applications CASCADE;
    DROP TABLE IF EXISTS applicant_skills CASCADE;
    DROP TABLE IF EXISTS applicant_credentials CASCADE;
    DROP TABLE IF EXISTS applicant_educations CASCADE;
    DROP TABLE IF EXISTS applicant_work_experiences CASCADE;
    DROP TABLE IF EXISTS applicant_profiles CASCADE;
    DROP TABLE IF EXISTS settings CASCADE;
    DROP TABLE IF EXISTS verification CASCADE;
    DROP TABLE IF EXISTS session CASCADE;
    DROP TABLE IF EXISTS account CASCADE;
    DROP TABLE IF EXISTS users CASCADE;

    DROP TYPE IF EXISTS ai_usage_status CASCADE;
    DROP TYPE IF EXISTS resume_page_size CASCADE;
    DROP TYPE IF EXISTS skill_proficiency CASCADE;
    DROP TYPE IF EXISTS application_status CASCADE;
    DROP TYPE IF EXISTS employment_type CASCADE;
    DROP TYPE IF EXISTS workplace_type CASCADE;
    DROP TYPE IF EXISTS interview_type CASCADE;
    DROP TYPE IF EXISTS credential_type CASCADE;
    DROP TYPE IF EXISTS salary_period CASCADE;

    CREATE TYPE application_status AS ENUM (
      'DRAFT', 'APPLIED', 'SCREENING', 'INTERVIEW', 'TECHNICAL_INTERVIEW',
      'FINAL_INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'
    );

    CREATE TYPE employment_type AS ENUM (
      'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY', 'FREELANCE'
    );

    CREATE TYPE workplace_type AS ENUM (
      'REMOTE', 'HYBRID', 'ONSITE'
    );

    CREATE TYPE interview_type AS ENUM (
      'SCREENING', 'PHONE', 'TECHNICAL', 'FINAL', 'HR', 'OTHER'
    );

    CREATE TYPE credential_type AS ENUM (
      'CERTIFICATION', 'LICENSE'
    );

    CREATE TYPE salary_period AS ENUM (
      'HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL'
    );

    CREATE TYPE skill_proficiency AS ENUM (
      'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'
    );

    CREATE TYPE resume_page_size AS ENUM (
      'A4', 'LETTER', 'LEGAL'
    );

    CREATE TYPE ai_usage_status AS ENUM (
      'SUCCESS', 'ERROR'
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      email_verified BOOLEAN NOT NULL DEFAULT false,
      image TEXT,
      default_currency TEXT NOT NULL DEFAULT 'PHP',
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS account (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      provider_id TEXT NOT NULL,
      issuer TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      access_token TEXT,
      refresh_token TEXT,
      id_token TEXT,
      access_token_expires_at TIMESTAMP,
      refresh_token_expires_at TIMESTAMP,
      scope TEXT,
      password TEXT,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS session (
      id TEXT PRIMARY KEY,
      expires_at TIMESTAMP NOT NULL,
      token TEXT UNIQUE NOT NULL,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS verification (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      language TEXT NOT NULL DEFAULT 'en',
      default_currency TEXT NOT NULL DEFAULT 'PHP',
      default_salary_period salary_period NOT NULL DEFAULT 'MONTHLY',
      email_notifications BOOLEAN NOT NULL DEFAULT true
    );

    CREATE TABLE IF NOT EXISTS applicant_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      full_name TEXT,
      headline TEXT,
      summary TEXT,
      email TEXT,
      phone TEXT,
      location TEXT,
      links JSONB NOT NULL DEFAULT '[]'::jsonb,
      custom_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applicant_work_experiences (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES applicant_profiles(id) ON DELETE CASCADE,
      company_name TEXT NOT NULL,
      job_title TEXT NOT NULL,
      employment_type employment_type,
      workplace_type workplace_type,
      location TEXT,
      start_date DATE NOT NULL,
      end_date DATE,
      is_current BOOLEAN NOT NULL DEFAULT false,
      summary TEXT,
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 0,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS applicant_work_exp_profile_sort_idx
      ON applicant_work_experiences (profile_id, sort_order, start_date);

    CREATE TABLE IF NOT EXISTS applicant_educations (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES applicant_profiles(id) ON DELETE CASCADE,
      institution TEXT NOT NULL,
      program TEXT,
      location TEXT,
      start_date DATE,
      end_date DATE,
      is_current BOOLEAN NOT NULL DEFAULT false,
      achievements TEXT,
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 0,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS applicant_edu_profile_sort_idx
      ON applicant_educations (profile_id, sort_order, start_date);

    CREATE TABLE IF NOT EXISTS applicant_credentials (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES applicant_profiles(id) ON DELETE CASCADE,
      type credential_type NOT NULL,
      name TEXT NOT NULL,
      issuing_organization TEXT NOT NULL,
      credential_id TEXT,
      credential_url TEXT,
      issued_at DATE,
      expires_at DATE,
      does_not_expire BOOLEAN NOT NULL DEFAULT false,
      sort_order INTEGER NOT NULL DEFAULT 0,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS applicant_cred_profile_type_sort_idx
      ON applicant_credentials (profile_id, type, sort_order);

    CREATE INDEX IF NOT EXISTS applicant_cred_expires_at_idx
      ON applicant_credentials (expires_at)
      WHERE expires_at IS NOT NULL;

    CREATE TABLE IF NOT EXISTS applicant_skills (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES applicant_profiles(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT,
      proficiency skill_proficiency,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS applicant_skills_profile_sort_idx
      ON applicant_skills (profile_id, sort_order);

    CREATE INDEX IF NOT EXISTS applicant_skills_profile_category_sort_idx
      ON applicant_skills (profile_id, category, sort_order);

    CREATE UNIQUE INDEX IF NOT EXISTS applicant_skills_profile_lower_name_uidx
      ON applicant_skills (profile_id, lower(name));

    CREATE TABLE IF NOT EXISTS resume_templates (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      page_size resume_page_size NOT NULL DEFAULT 'A4',
      content JSONB NOT NULL,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS resume_templates_user_updated_idx
      ON resume_templates (user_id, updated_at);

    CREATE TABLE IF NOT EXISTS ai_usage_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      feature TEXT NOT NULL,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      response_id TEXT,
      status ai_usage_status NOT NULL DEFAULT 'SUCCESS',
      finish_reason TEXT,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      cache_hit_tokens INTEGER,
      cache_miss_tokens INTEGER,
      reasoning_tokens INTEGER,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS ai_usage_logs_user_created_idx
      ON ai_usage_logs (user_id, created_at);

    CREATE INDEX IF NOT EXISTS ai_usage_logs_provider_model_idx
      ON ai_usage_logs (provider, model);

    CREATE TABLE IF NOT EXISTS job_applications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      company_name TEXT NOT NULL,
      company_website TEXT,
      position_title TEXT NOT NULL,
      status application_status NOT NULL DEFAULT 'DRAFT',
      job_location TEXT,
      employment_type employment_type,
      workplace_type workplace_type,
      salary_min NUMERIC(12, 2),
      salary_max NUMERIC(12, 2),
      salary_currency TEXT,
      salary_period salary_period,
      last_contacted_at TIMESTAMP,
      offer_deadline TIMESTAMP,
      rejected_at TIMESTAMP,
      recruiter_name TEXT,
      recruiter_email TEXT,
      recruiter_phone TEXT,
      job_posting_url TEXT,
      job_description TEXT,
      cover_letter TEXT,
      source TEXT,
      notes TEXT,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL,
      deleted_at TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS status_changelogs (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
      old_status application_status NOT NULL,
      new_status application_status NOT NULL,
      changed_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS application_notes (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS job_application_interviews (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
      type interview_type NOT NULL,
      scheduled_at TIMESTAMP NOT NULL,
      timezone TEXT NOT NULL,
      location TEXT,
      notes TEXT,
      created_at TIMESTAMP NOT NULL,
      updated_at TIMESTAMP NOT NULL,
      deleted_at TIMESTAMP
    );
  `);

  await pool.end();
};

export default setup;
