import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, gte, inArray, isNull, lte, sql } from 'drizzle-orm';
import { DrizzleService } from '../../db/drizzle.service';
import { jobApplications, statusChangelogs } from '../../db/schema';
import type { CreateApplicationDto } from './dto/create-application.dto';
import type { UpdateApplicationDto } from './dto/update-application.dto';
import type { ApplicationStatus, JobApplication, ListApplicationsInput, PaginatedResponse } from './types';

/**
 * Anything that can run a `select` query: the shared Drizzle `db` or the `tx`
 * handle passed to a `db.transaction()` callback.
 */
type SelectExecutor = Pick<DrizzleService['db'], 'select'>;

@Injectable()
export class JobApplicationsService {
  constructor(
    readonly drizzleService: DrizzleService, // Inject DrizzleService for database operations
  ) {}

  async listApplications(userId: string, query: ListApplicationsInput): Promise<PaginatedResponse<JobApplication>> {
    const { search, statuses, showDeleted, page = 1, limit = 10, appliedFrom, appliedTo, timezone } = query;
    const db = this.drizzleService.db;

    const conditions = [eq(jobApplications.userId, userId)];

    // Soft delete filter – exclude deleted rows unless explicitly requested
    if (!showDeleted) {
      conditions.push(isNull(jobApplications.deletedAt));
    }

    // Status filter – matches the denormalized `status` column on the row
    if (statuses && statuses.length > 0) {
      conditions.push(inArray(jobApplications.status, statuses));
    }

    // Case-insensitive search on company name and position title
    if (search) {
      const escaped = this.escapeLikePattern(search);
      const pattern = `%${escaped}%`;
      conditions.push(
        sql`(${jobApplications.companyName} ilike ${pattern} escape '\\' or ${jobApplications.positionTitle} ilike ${pattern} escape '\\')`,
      );
    }

    // Applied-date range filter – uses the status changelog to find when an
    // application was first transitioned to APPLIED within the given date range.
    // appliedFrom / appliedTo are interpreted in the user's timezone and
    // converted to UTC before comparing against changedAt (stored in UTC).
    if (appliedFrom && appliedTo && timezone) {
      const utcFrom = this.toUtcDate(appliedFrom, timezone);
      const utcTo = this.toUtcDate(appliedTo, timezone);

      const appliedAppIds = db
        .select({ applicationId: statusChangelogs.applicationId })
        .from(statusChangelogs)
        .where(
          and(
            eq(statusChangelogs.newStatus, 'APPLIED'),
            gte(statusChangelogs.changedAt, utcFrom),
            lte(statusChangelogs.changedAt, utcTo),
          ),
        );

      conditions.push(inArray(jobApplications.id, appliedAppIds));
    }

    const where = and(...conditions);

    // Total matching records (for pagination metadata)
    const [countRow] = await db.select({ count: sql<number>`count(*)` }).from(jobApplications).where(where);

    const count = Number(countRow.count);

    // Fetch the page
    const data = await db
      .select()
      .from(jobApplications)
      .where(where)
      .orderBy(desc(jobApplications.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    // When filtering by applied-date range, enrich each application with the
    // actual appliedAt date derived from the status changelog (the first time
    // the application was transitioned to APPLIED).
    if (appliedFrom && appliedTo && timezone && data.length > 0) {
      const appIds = data.map((app) => app.id);

      const appliedDateRows = await db
        .select({
          applicationId: statusChangelogs.applicationId,
          changedAt: sql<Date>`MIN(${statusChangelogs.changedAt})`,
        })
        .from(statusChangelogs)
        .where(and(inArray(statusChangelogs.applicationId, appIds), eq(statusChangelogs.newStatus, 'APPLIED')))
        .groupBy(statusChangelogs.applicationId);

      const appliedDateMap = new Map<string, Date>(
        appliedDateRows.map((row) => [row.applicationId, new Date(row.changedAt)]),
      );

      for (const app of data) {
        (app as Record<string, unknown>).appliedAt = appliedDateMap.get(app.id) ?? null;
      }
    }

    // The current status is read directly from the `status` column
    return { data, count };
  }

  async getApplication(userId: string, id: string): Promise<JobApplication> {
    const db = this.drizzleService.db;

    const [application] = await db
      .select()
      .from(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId), isNull(jobApplications.deletedAt)));

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // The "applied at" date is the first time the application transitioned to
    // APPLIED, derived from its status changelog (null when it never did).
    const [appliedRow] = await db
      .select({ changedAt: sql<Date>`MIN(${statusChangelogs.changedAt})` })
      .from(statusChangelogs)
      .where(and(eq(statusChangelogs.applicationId, id), eq(statusChangelogs.newStatus, 'APPLIED')));

    return {
      ...application,
      appliedAt: appliedRow?.changedAt ? new Date(appliedRow.changedAt) : null,
    };
  }

  async createApplication(userId: string, dto: CreateApplicationDto): Promise<JobApplication> {
    const db = this.drizzleService.db;

    // `status` is written to the application row and mirrored to the changelog
    const { status, ...rest } = dto;

    const [application] = await db
      .insert(jobApplications)
      .values({ ...rest, status: status ?? 'DRAFT', userId })
      .returning();

    // Record the initial status change (DRAFT → provided status) if one was given
    if (status) {
      await db.insert(statusChangelogs).values({
        applicationId: application.id,
        oldStatus: 'DRAFT',
        newStatus: status,
        // Stamp the change with the row's creation *date* only (00:00:00 UTC).
        // Same `Date` shape as updateStatus, so the changelog and the
        // application stay in sync instead of picking up an independent
        // `now()` from the DB default.
        changedAt: this.toDateOnlyUtc(application.createdAt),
      });
    }

    return application;
  }

  async updateApplication(userId: string, id: string, dto: UpdateApplicationDto): Promise<JobApplication> {
    const db = this.drizzleService.db;

    // `status` is written to the application row and mirrored to the changelog
    const { status, ...rest } = dto;

    const setValues: Record<string, unknown> = { ...rest, updatedAt: new Date() };

    // Verify ownership before any write so another user's application (or a
    // non-existent / soft-deleted ID) can never receive a changelog entry.
    const [existing] = await db
      .select({
        id: jobApplications.id,
        salaryMin: jobApplications.salaryMin,
        salaryMax: jobApplications.salaryMax,
      })
      .from(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId), isNull(jobApplications.deletedAt)));

    if (!existing) {
      throw new NotFoundException('Application not found');
    }

    // Cross-check salaryMin <= salaryMax against the stored bounds for partial updates
    const effectiveSalaryMin = dto.salaryMin !== undefined ? dto.salaryMin : existing.salaryMin;
    const effectiveSalaryMax = dto.salaryMax !== undefined ? dto.salaryMax : existing.salaryMax;
    if (
      typeof effectiveSalaryMin === 'number' &&
      typeof effectiveSalaryMax === 'number' &&
      effectiveSalaryMin > effectiveSalaryMax
    ) {
      throw new BadRequestException('salaryMin must not exceed salaryMax');
    }

    // The changelog insert and the row update succeed or fail together
    return db.transaction(async (tx) => {
      // Record a status change when the caller explicitly sets a different status
      if (status) {
        const currentStatus = await this.getCurrentStatus(id, tx);
        if (currentStatus !== status) {
          await tx.insert(statusChangelogs).values({
            applicationId: id,
            oldStatus: currentStatus,
            newStatus: status,
          });
          setValues.status = status;
        }
      }

      const [updated] = await tx
        .update(jobApplications)
        .set(setValues)
        .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId), isNull(jobApplications.deletedAt)))
        .returning();

      // Throwing rolls back the changelog insert (e.g. concurrent delete)
      if (!updated) {
        throw new NotFoundException('Application not found');
      }

      return updated;
    });
  }

  async updateStatus(
    userId: string,
    id: string,
    status: ApplicationStatus,
    changedAt?: string,
  ): Promise<JobApplication> {
    const db = this.drizzleService.db;

    // Status changes must not be backdated into the future
    let changedAtDate: Date | undefined;
    if (changedAt) {
      changedAtDate = new Date(changedAt);
      if (Number.isNaN(changedAtDate.getTime())) {
        throw new BadRequestException('changedAt must be a valid date');
      }
      if (changedAtDate.getTime() > Date.now()) {
        throw new BadRequestException('changedAt must not be in the future');
      }
    }

    // Verify the application exists, belongs to the user, and is not soft-deleted
    const [existing] = await db
      .select({ id: jobApplications.id })
      .from(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId), isNull(jobApplications.deletedAt)));

    if (!existing) {
      throw new NotFoundException('Application not found');
    }

    // Current status is derived from the latest status changelog
    const currentStatus = await this.getCurrentStatus(id);

    // Record the status change
    await db.insert(statusChangelogs).values({
      applicationId: id,
      oldStatus: currentStatus,
      newStatus: status,
      ...(changedAtDate ? { changedAt: changedAtDate } : {}),
    });

    // Read the authoritative latest status back from the changelog and sync it
    // onto the application row. The row is the source of truth for list
    // filtering, so it must always mirror the newest changelog entry — which is
    // not necessarily the row we just inserted when `changedAt` is backdated.
    const latestStatus = await this.getCurrentStatus(id);

    // Derive rejectedAt from the synced status (not the requested one) so a
    // backdated change that is not the latest cannot toggle it incorrectly.
    const rejectedAt = latestStatus === 'REJECTED' ? sql`now()` : null;

    const [updated] = await db
      .update(jobApplications)
      .set({
        status: latestStatus,
        rejectedAt,
        updatedAt: sql`now()`,
      })
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId), isNull(jobApplications.deletedAt)))
      .returning();

    return updated;
  }

  /**
   * Convert an ISO 8601 date/time string (without timezone offset) that is
   * expressed in the given IANA timezone to a UTC Date.
   *
   * @example
   *   toUtcDate('2026-07-01T00:00:00', 'America/New_York')
   *   // → Date representing 2026-07-01T04:00:00.000Z (EDT is UTC-4)
   */
  private toUtcDate(isoString: string, timezone: string): Date {
    // Strip any existing timezone suffix so we get a naive datetime.
    // Handles: "2026-07-01", "2026-07-01T00:00:00", "2026-07-01T00:00:00Z",
    // "2026-07-01T00:00:00+05:30", "2026-07-01T00:00:00.000Z", etc.
    const naive = isoString.replace(/Z$|z$|[+-]\d{2}:\d{2}$|[+-]\d{4}$/, '');

    // Interpret the input string as UTC temporarily so we can determine
    // the offset of the target timezone at that moment.
    const dateStr = naive.includes('T') ? `${naive}Z` : `${naive}T00:00:00Z`;
    const sample = new Date(dateStr);

    if (Number.isNaN(sample.getTime())) {
      throw new TypeError(`Invalid date string: "${isoString}"`);
    }

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'longOffset',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(sample);

    const offsetPart = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
    const match = /^GMT([+-]\d{1,2}):?(\d{2})?$/.exec(offsetPart);

    let offsetMinutes = 0;
    if (match) {
      const hours = Number.parseInt(match[1], 10);
      const minutes = Number.parseInt(match[2] || '0', 10);
      // If hours is negative, minutes should also be negative
      offsetMinutes = hours * 60 + (hours < 0 ? -minutes : minutes);
    }

    // UTC = local (interpreted as UTC) - offset
    // For timezone behind UTC (e.g. GMT-4, offset=-240):
    //   UTC = local - (-240) = local + 240 → correct
    // For timezone ahead of UTC (e.g. GMT+9, offset=540):
    //   UTC = local - 540 → correct
    return new Date(sample.getTime() - offsetMinutes * 60 * 1000);
  }

  /**
   * Escape PostgreSQL `LIKE` / `ILIKE` special characters (`\`, `%`, `_`) so
   * user-provided search text is matched literally.
   */
  private escapeLikePattern(term: string): string {
    return term.replace(/[\\%_]/g, '\\$&');
  }

  /**
   * Truncate a Date to its date part, keeping the time at 00:00:00.000 UTC.
   *
   * @example
   *   toDateOnlyUtc(new Date('2026-07-01T14:38:02.123Z'))
   *   // → Date representing 2026-07-01T00:00:00.000Z
   */
  private toDateOnlyUtc(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  }

  async softDeleteApplication(userId: string, id: string): Promise<JobApplication> {
    const db = this.drizzleService.db;

    // Ensure the application exists, belongs to the user, and is not already deleted
    const [existing] = await db
      .select({ id: jobApplications.id, deletedAt: jobApplications.deletedAt })
      .from(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)));

    if (!existing) {
      throw new NotFoundException('Application not found');
    }

    if (existing.deletedAt) {
      throw new NotFoundException('Application not found');
    }

    const [deleted] = await db
      .update(jobApplications)
      .set({ deletedAt: sql`now()`, updatedAt: sql`now()` })
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)))
      .returning();

    return deleted;
  }

  async restoreApplication(userId: string, id: string): Promise<JobApplication> {
    const db = this.drizzleService.db;

    // Ensure the application exists, belongs to the user, and is currently deleted
    const [existing] = await db
      .select({ id: jobApplications.id, deletedAt: jobApplications.deletedAt })
      .from(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)));

    if (!existing) {
      throw new NotFoundException('Application not found');
    }

    if (!existing.deletedAt) {
      throw new NotFoundException('Application not found');
    }

    const [restored] = await db
      .update(jobApplications)
      .set({ deletedAt: null, updatedAt: sql`now()` })
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)))
      .returning();

    return restored;
  }

  async permanentDeleteApplication(userId: string, id: string): Promise<void> {
    const db = this.drizzleService.db;

    const result = await db
      .delete(jobApplications)
      .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)));

    if (result.rowCount === 0) {
      throw new NotFoundException('Application not found');
    }
  }

  // -------------------------------------------------------------------------
  // Status helpers
  // -------------------------------------------------------------------------

  /**
   * Return the current status of a single application, derived from its latest
   * status changelog. Defaults to `DRAFT` when no changelog exists.
   *
   * "Latest" is ordered by the effective change time (`changedAt`) first, with
   * `createdAt` as the tie-breaker. Ordering by `changedAt` is required because
   * a status change may be recorded with a backdated `changedAt`; such an entry
   * is inserted later but must not be treated as the current status.
   *
   * @param applicationId - ID of the application whose status is read.
   * @param executor - Query executor to read with. Pass a transaction handle
   *   (`tx`) to read within that transaction; defaults to the shared `db`.
   */
  private async getCurrentStatus(
    applicationId: string,
    executor: SelectExecutor = this.drizzleService.db,
  ): Promise<ApplicationStatus> {
    const [latest] = await executor
      .select({ newStatus: statusChangelogs.newStatus })
      .from(statusChangelogs)
      .where(eq(statusChangelogs.applicationId, applicationId))
      .orderBy(desc(statusChangelogs.changedAt), desc(statusChangelogs.createdAt))
      .limit(1);

    return (latest?.newStatus as ApplicationStatus) ?? 'DRAFT';
  }
}
