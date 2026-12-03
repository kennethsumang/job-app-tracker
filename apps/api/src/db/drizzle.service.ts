import { Injectable } from '@nestjs/common';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getDb } from './database';
import * as schema from './schema';

@Injectable()
export class DrizzleService {
  readonly db: NodePgDatabase<typeof schema> = getDb();
}
