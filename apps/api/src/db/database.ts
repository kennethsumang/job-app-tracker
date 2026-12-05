import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { PoolConfig } from 'pg';
import { Pool } from 'pg';
import * as schema from './schema';

const LOCAL_DB_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '']);

/**
 * Determine the TLS (`ssl`) option for `pg.Pool` from a PostgreSQL connection URL.
 *
 * - Honors explicit `sslmode` query parameters (`disable`, `no-verify`, `require`, etc.).
 * - Leaves `ssl` unset for local hosts (`localhost`, `127.0.0.1`, `::1`, Unix sockets)
 *   so local development and E2E tests work without TLS.
 * - Enables verified TLS (`{ rejectUnauthorized: true }`) by default for remote hosts.
 */
export function resolveDatabaseSsl(connectionString: string): PoolConfig['ssl'] {
  let parsed: URL;
  try {
    parsed = new URL(connectionString);
  } catch {
    return undefined;
  }

  const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase();
  if (sslMode === 'disable') {
    return false;
  }
  if (sslMode === 'no-verify') {
    return { rejectUnauthorized: false };
  }
  if (sslMode === 'require' || sslMode === 'prefer' || sslMode === 'verify-ca' || sslMode === 'verify-full') {
    return { rejectUnauthorized: true };
  }

  const host = parsed.hostname.toLowerCase();
  if (LOCAL_DB_HOSTS.has(host)) {
    return undefined;
  }

  return { rejectUnauthorized: true };
}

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

    const ssl = resolveDatabaseSsl(connectionString);
    const pool = new Pool({
      connectionString,
      ...(ssl !== undefined ? { ssl } : {}),
    });
    dbInstance = drizzle(pool, { schema });
  }

  return dbInstance;
}
