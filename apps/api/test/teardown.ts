import { Pool } from 'pg';

const teardown = async (): Promise<void> => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return;
  }

  const pool = new Pool({ connectionString });

  try {
    await pool.query(`
      DROP TABLE IF EXISTS applicant_credentials CASCADE;
      DROP TABLE IF EXISTS applicant_educations CASCADE;
      DROP TABLE IF EXISTS applicant_work_experiences CASCADE;
      DROP TABLE IF EXISTS applicant_profiles CASCADE;
      DROP TABLE IF EXISTS verification CASCADE;
      DROP TABLE IF EXISTS session CASCADE;
      DROP TABLE IF EXISTS account CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);
  } catch {
    // Ignore cleanup errors
  } finally {
    await pool.end();
  }
};

export default teardown;
