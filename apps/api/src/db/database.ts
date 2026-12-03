import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

/**
 * Shared plain Drizzle instance (not tied to Nest DI) so it can be used both
 * by Nest providers (via `DrizzleService`) and by the better-auth configuration
 * factory, which is built outside the Nest module graph.
 *
 * The connection is initialized lazily so importing this module (e.g. from a
 * mocked unit test) never requires DATABASE_URL.
 */
let dbInstance: NodePgDatabase<typeof schema> | undefined;

export function getDb(): NodePgDatabase<typeof schema> {
  if (!dbInstance) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    const pool = new Pool({ connectionString });
    dbInstance = drizzle(pool, { schema });
  }

  return dbInstance;
}
