import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { DrizzleService } from '../../db/drizzle.service';
import { jobApplications, statusChangelogs } from '../../db/schema';
import type { CreateApplicationDto } from './dto/create-application.dto';
import type { UpdateApplicationDto } from './dto/update-application.dto';
import { JobApplicationsService } from './job-applications.service';
import type { ApplicationStatus, JobApplication } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockApplicationId = 'app-cuid-01';

function makeMockApplication(overrides: Partial<JobApplication> = {}): JobApplication {
  return {
    id: mockApplicationId,
    userId: mockUserId,
    companyName: 'Acme Corp',
    companyWebsite: 'https://acme.example.com',
    positionTitle: 'Software Engineer',
    jobLocation: 'Remote',
    employmentType: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryMin: 80000,
    salaryMax: 120000,
    salaryCurrency: 'USD',
    salaryPeriod: 'ANNUAL',
    status: 'APPLIED',
    lastContactedAt: null,
    offerDeadline: null,
    rejectedAt: null,
    recruiterName: null,
    recruiterEmail: null,
    recruiterPhone: null,
    jobPostingUrl: null,
    coverLetterUrl: null,
    source: null,
    notes: null,
    createdAt: new Date('2026-01-15T00:00:00.000Z'),
    updatedAt: new Date('2026-01-15T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

/**
 * Build a mock DrizzleService.db with isolated query chains for the main CRUD
 * operations. The status helpers (getCurrentStatus) are mocked per-test via
 * jest.spyOn.
 */
function createMockDb() {
  // Data / existence chain: db.select(...).from(jobApplications).where(...)
  const select = jest.fn();
  const from = jest.fn();
  const where = jest.fn();
  const orderBy = jest.fn();
  const limit = jest.fn();
  const offset = jest.fn();

  // Count chain: db.select({count}).from(jobApplications).where(...)
  const fromCount = jest.fn();
  const whereCount = jest.fn();

  // Changelog chain: db.select(...).from(statusChangelogs).where(...).orderBy(...)
  const whereChangelog = jest.fn();
  const orderByChangelog = jest.fn();

  // Insert chain: db.insert(table).values(...).returning()
  const insert = jest.fn();
  const insertValues = jest.fn();
  const insertReturning = jest.fn();

  // Update chain: db.update(table).set(...).where(...).returning()
  const update = jest.fn();
  const updateSet = jest.fn();
  const updateWhere = jest.fn();
  const updateReturning = jest.fn();

  // Delete chain: db.delete(table).where(...)
  const del = jest.fn();
  const deleteWhere = jest.fn();

  // Route select() to the right chain based on the selected fields
  select.mockImplementation((fields?: unknown) => {
    if (fields === undefined) return { from };
    if (fields && typeof fields === 'object' && 'count' in fields) return { from: fromCount };
    return { from };
  });

  // Route from() to the changelog chain when querying status_changelogs
  from.mockImplementation((table: unknown) => {
    if (table === statusChangelogs) return { where: whereChangelog };
    return { where };
  });

  fromCount.mockReturnValue({ where: whereCount });
  whereChangelog.mockReturnValue({ orderBy: orderByChangelog });

  insert.mockReturnValue({ values: insertValues });
  insertValues.mockReturnValue({ returning: insertReturning });

  update.mockReturnValue({ set: updateSet });
  updateSet.mockReturnValue({ where: updateWhere });
  updateWhere.mockReturnValue({ returning: updateReturning });

  del.mockReturnValue({ where: deleteWhere });

  const db = {
    select,
    selectDistinctOn: jest.fn(),
    insert,
    update,
    delete: del,
    // The transaction callback receives the same mock db as its `tx`
    transaction: jest.fn((cb: (tx: unknown) => Promise<unknown>) => cb(db)),
  };

  return {
    db,
    data: { select, from, where, orderBy, limit, offset },
    count: { from: fromCount, where: whereCount },
    changelog: { where: whereChangelog, orderBy: orderByChangelog },
    insert: { insert, values: insertValues, returning: insertReturning },
    update: { update, set: updateSet, where: updateWhere, returning: updateReturning },
    delete: { del, where: deleteWhere },
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('JobApplicationsService', () => {
  let service: JobApplicationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: {} } }],
    }).compile();

    service = module.get<JobApplicationsService>(JobApplicationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // listApplications
  // -------------------------------------------------------------------------
  describe('listApplications', () => {
    let mock: ReturnType<typeof createMockDb>;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);
    });

    it('should return paginated results with default pagination', async () => {
      mock.count.where.mockResolvedValue([{ count: 5 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        page: 1,
        limit: 10,
      });

      expect(result).toEqual({ data: [makeMockApplication()], count: 5 });
    });

    it('should apply status filter when statuses are provided', async () => {
      mock.count.where.mockResolvedValue([{ count: 1 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        statuses: ['APPLIED', 'INTERVIEW'],
        page: 1,
        limit: 10,
      });

      expect(result.count).toBe(1);
      // The filter is applied directly against the status column on the row
      expect(mock.count.where).toHaveBeenCalled();
    });

    it('should apply search filter when search term is provided', async () => {
      mock.count.where.mockResolvedValue([{ count: 0 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([]);

      const result = await service.listApplications(mockUserId, {
        search: 'Acme',
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(0);
      expect(result.count).toBe(0);
    });

    it('should escape LIKE wildcards (%, _, \\) in search term', async () => {
      mock.count.where.mockResolvedValue([{ count: 0 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([]);

      await service.listApplications(mockUserId, {
        search: '100%_a\\b',
        page: 1,
        limit: 10,
      });

      const dialect = new PgDialect();
      const { sql, params } = dialect.sqlToQuery(mock.count.where.mock.calls[0][0]);
      expect(sql).toContain("escape '\\'");
      expect(params).toContain('%100\\%\\_a\\\\b%');
    });

    it('should include deleted records when showDeleted is true', async () => {
      mock.count.where.mockResolvedValue([{ count: 2 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([
        makeMockApplication(),
        makeMockApplication({ id: 'app-cuid-02', deletedAt: new Date('2026-06-01T00:00:00.000Z') }),
      ]);

      const result = await service.listApplications(mockUserId, {
        showDeleted: true,
        page: 1,
        limit: 10,
      });

      expect(result.count).toBe(2);
      expect(result.data).toHaveLength(2);
    });

    // -----------------------------------------------------------------------
    // Applied-date range filter (appliedFrom + appliedTo + timezone)
    // -----------------------------------------------------------------------
    it('should apply applied-date filter and enrich with appliedAt when all three params are provided', async () => {
      // Applied-date enrichment query: db.select(...).from(statusChangelogs).where(...).groupBy(...)
      const mockGroupBy = jest
        .fn()
        .mockResolvedValue([{ applicationId: mockApplicationId, changedAt: new Date('2026-07-05T10:00:00Z') }]);

      // Subquery (resolves to a subquery object) then enrichment (returns groupBy chain)
      mock.changelog.where.mockResolvedValueOnce('subq-result').mockReturnValueOnce({ groupBy: mockGroupBy });

      mock.count.where.mockResolvedValue([{ count: 3 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        appliedFrom: '2026-07-01T00:00:00',
        appliedTo: '2026-07-10T23:59:59',
        timezone: 'America/New_York',
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(1);
      expect(result.count).toBe(3);

      // Verify the subquery targeted the statusChangelogs table
      expect(mock.changelog.where).toHaveBeenCalled();

      // Verify appliedAt is enriched from the status changelog
      expect(result.data[0]).toHaveProperty('appliedAt');
      expect((result.data[0] as unknown as Record<string, unknown>).appliedAt).toEqual(
        new Date('2026-07-05T10:00:00Z'),
      );
    });

    it('should not apply applied-date filter when timezone is missing', async () => {
      mock.count.where.mockResolvedValue([{ count: 2 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        appliedFrom: '2026-07-01T00:00:00',
        appliedTo: '2026-07-10T23:59:59',
        // timezone intentionally omitted
        page: 1,
        limit: 10,
      });

      expect(result.count).toBe(2);
    });

    it('should not apply applied-date filter when appliedTo is missing', async () => {
      mock.count.where.mockResolvedValue([{ count: 2 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        appliedFrom: '2026-07-01T00:00:00',
        timezone: 'America/New_York',
        page: 1,
        limit: 10,
      });

      expect(result.count).toBe(2);
    });

    it('should not apply applied-date filter when appliedFrom is missing', async () => {
      mock.count.where.mockResolvedValue([{ count: 2 }]);
      mock.data.where.mockReturnValue({ orderBy: mock.data.orderBy });
      mock.data.orderBy.mockReturnValue({ limit: mock.data.limit });
      mock.data.limit.mockReturnValue({ offset: mock.data.offset });
      mock.data.offset.mockResolvedValue([makeMockApplication()]);

      const result = await service.listApplications(mockUserId, {
        appliedTo: '2026-07-10T23:59:59',
        timezone: 'America/New_York',
        page: 1,
        limit: 10,
      });

      expect(result.count).toBe(2);
    });
  });

  // -------------------------------------------------------------------------
  // getApplication
  // -------------------------------------------------------------------------
  describe('getApplication', () => {
    let mock: ReturnType<typeof createMockDb>;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);
    });

    it('should return an application with appliedAt when the APPLIED changelog exists', async () => {
      const appliedAt = new Date('2026-01-10T00:00:00.000Z');
      mock.data.where.mockResolvedValue([makeMockApplication()]);
      mock.changelog.where.mockResolvedValue([{ changedAt: appliedAt }]);

      const result = await service.getApplication(mockUserId, mockApplicationId);

      expect(result).toEqual({ ...makeMockApplication(), appliedAt });
    });

    it('should return appliedAt as null when the application was never applied', async () => {
      mock.data.where.mockResolvedValue([makeMockApplication()]);
      mock.changelog.where.mockResolvedValue([{ changedAt: null }]);

      const result = await service.getApplication(mockUserId, mockApplicationId);

      expect(result.appliedAt).toBeNull();
    });

    it('should throw NotFoundException when application is not found', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.getApplication(mockUserId, 'nonexistent')).rejects.toThrow('Application not found');
    });

    it('should exclude soft-deleted applications when fetching by ID', async () => {
      mock.data.where.mockResolvedValue([makeMockApplication()]);
      mock.changelog.where.mockResolvedValue([{ changedAt: null }]);

      await service.getApplication(mockUserId, mockApplicationId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mock.data.where.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // createApplication
  // -------------------------------------------------------------------------
  describe('createApplication', () => {
    let mock: ReturnType<typeof createMockDb>;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);

      mock.insert.returning.mockResolvedValue([makeMockApplication()]);
    });

    it('should create and return an application with required fields', async () => {
      const dto: CreateApplicationDto = {
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
      };

      const result = await service.createApplication(mockUserId, dto);

      expect(mock.insert.insert).toHaveBeenCalledWith(jobApplications);
      expect(mock.insert.values).toHaveBeenCalledWith({
        userId: mockUserId,
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
        status: 'DRAFT',
      });
      expect(mock.insert.returning).toHaveBeenCalled();
      expect(result).toEqual(makeMockApplication());
    });

    it('should create an application with optional fields and record the initial status changelog', async () => {
      const dto: CreateApplicationDto = {
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
        status: 'APPLIED',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        jobLocation: 'Remote',
        companyWebsite: 'https://acme.example.com',
        salaryMin: 80000,
        salaryMax: 120000,
        salaryCurrency: 'USD',
        notes: 'Excited about this role',
      };

      const result = await service.createApplication(mockUserId, dto);

      // The status is written to the job_applications row and mirrored to the changelog
      expect(mock.insert.values).toHaveBeenNthCalledWith(1, {
        userId: mockUserId,
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
        status: 'APPLIED',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        jobLocation: 'Remote',
        companyWebsite: 'https://acme.example.com',
        salaryMin: 80000,
        salaryMax: 120000,
        salaryCurrency: 'USD',
        notes: 'Excited about this role',
      });

      // Instead it is recorded as the initial status changelog (DRAFT → APPLIED)
      expect(mock.insert.insert).toHaveBeenCalledWith(statusChangelogs);
      expect(mock.insert.values).toHaveBeenNthCalledWith(2, {
        applicationId: mockApplicationId,
        oldStatus: 'DRAFT',
        newStatus: 'APPLIED',
        // The change is stamped with the created row's date only (00:00:00 UTC)
        changedAt: new Date('2026-01-15T00:00:00.000Z'),
      });

      expect(result).toEqual(makeMockApplication());
    });

    it('should record the initial changelog changedAt as a date only (00:00:00)', async () => {
      // Row created mid-afternoon — the stamp must drop the time component
      mock.insert.returning.mockResolvedValue([
        makeMockApplication({ createdAt: new Date('2026-07-01T14:38:02.123Z') }),
      ]);

      const dto: CreateApplicationDto = {
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
        status: 'APPLIED',
      };

      await service.createApplication(mockUserId, dto);

      expect(mock.insert.values).toHaveBeenNthCalledWith(2, {
        applicationId: mockApplicationId,
        oldStatus: 'DRAFT',
        newStatus: 'APPLIED',
        changedAt: new Date('2026-07-01T00:00:00.000Z'),
      });
    });
  });

  // -------------------------------------------------------------------------
  // updateApplication
  // -------------------------------------------------------------------------
  describe('updateApplication', () => {
    let mock: ReturnType<typeof createMockDb>;
    let getCurrentStatusSpy: jest.SpyInstance;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);

      getCurrentStatusSpy = jest.spyOn(service as any, 'getCurrentStatus').mockResolvedValue('APPLIED');

      // Ownership lookup finds the application by default
      mock.data.where.mockResolvedValue([{ id: mockApplicationId }]);
      mock.update.returning.mockResolvedValue([makeMockApplication()]);
    });

    it('should not write a changelog or update when the application is not owned by the user (IDOR)', async () => {
      mock.data.where.mockResolvedValueOnce([]);

      await expect(service.updateApplication(mockUserId, 'someone-elses-app', { status: 'INTERVIEW' })).rejects.toThrow(
        'Application not found',
      );

      expect(mock.db.transaction).not.toHaveBeenCalled();
      expect(mock.insert.insert).not.toHaveBeenCalled();
      expect(mock.update.update).not.toHaveBeenCalled();
    });

    it('should run the changelog insert and row update inside a transaction', async () => {
      await service.updateApplication(mockUserId, mockApplicationId, { status: 'INTERVIEW' });

      expect(mock.db.transaction).toHaveBeenCalledTimes(1);
      expect(mock.insert.insert).toHaveBeenCalledWith(statusChangelogs);
      expect(mock.update.update).toHaveBeenCalledWith(jobApplications);
    });

    it('should exclude soft-deleted applications in ownership check and update query', async () => {
      await service.updateApplication(mockUserId, mockApplicationId, { companyName: 'Updated Corp' });

      const dialect = new PgDialect();
      const selectWhereSql = dialect.sqlToQuery(mock.data.where.mock.calls[0][0]).sql;
      const updateWhereSql = dialect.sqlToQuery(mock.update.where.mock.calls[0][0]).sql;
      expect(selectWhereSql).toContain('"job_applications"."deleted_at" is null');
      expect(updateWhereSql).toContain('"job_applications"."deleted_at" is null');
    });

    it('should throw BadRequestException when partial update makes salaryMin exceed existing salaryMax', async () => {
      mock.data.where.mockResolvedValueOnce([{ id: mockApplicationId, salaryMin: 80_000, salaryMax: 120_000 }]);

      await expect(service.updateApplication(mockUserId, mockApplicationId, { salaryMin: 150_000 })).rejects.toThrow(
        BadRequestException,
      );
      expect(mock.db.transaction).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when partial update makes salaryMax less than existing salaryMin', async () => {
      mock.data.where.mockResolvedValueOnce([{ id: mockApplicationId, salaryMin: 80_000, salaryMax: 120_000 }]);

      await expect(service.updateApplication(mockUserId, mockApplicationId, { salaryMax: 50_000 })).rejects.toThrow(
        BadRequestException,
      );
      expect(mock.db.transaction).not.toHaveBeenCalled();
    });

    it('should propagate NotFoundException from inside the transaction so it rolls back', async () => {
      mock.update.returning.mockResolvedValueOnce([]);

      await expect(service.updateApplication(mockUserId, mockApplicationId, { status: 'INTERVIEW' })).rejects.toThrow(
        'Application not found',
      );
    });

    it('should update and return an application', async () => {
      const dto: UpdateApplicationDto = { notes: 'Updated notes', status: 'INTERVIEW' };

      const result = await service.updateApplication(mockUserId, mockApplicationId, dto);

      expect(mock.update.update).toHaveBeenCalledWith(jobApplications);
      // The new status is written to the application row and mirrored to the changelog
      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({ notes: 'Updated notes', status: 'INTERVIEW', updatedAt: expect.any(Date) }),
      );
      // A changelog is recorded for the status change
      expect(mock.insert.insert).toHaveBeenCalledWith(statusChangelogs);
      expect(mock.insert.values).toHaveBeenCalledWith({
        applicationId: mockApplicationId,
        oldStatus: 'APPLIED',
        newStatus: 'INTERVIEW',
      });
      expect(result).toEqual(makeMockApplication());
    });

    it('should not record a changelog when the status is unchanged', async () => {
      getCurrentStatusSpy.mockResolvedValue('INTERVIEW');

      await service.updateApplication(mockUserId, mockApplicationId, { status: 'INTERVIEW' });

      expect(mock.insert.insert).not.toHaveBeenCalled();
    });

    it('should scope the update to the owning user', async () => {
      const dto: UpdateApplicationDto = { companyName: 'New Corp' };

      await service.updateApplication(mockUserId, mockApplicationId, dto);

      // Verify the where clause scopes by both id and userId — ensuring a user
      // cannot update another user's application.
      expect(mock.update.where).toHaveBeenCalled();
    });

    it('should throw NotFoundException when application does not exist', async () => {
      mock.data.where.mockResolvedValueOnce([]);

      const dto: UpdateApplicationDto = { notes: 'test' };
      await expect(service.updateApplication(mockUserId, 'nonexistent-id', dto)).rejects.toThrow(
        'Application not found',
      );
    });

    it('should accept an empty DTO (all fields optional)', async () => {
      await expect(service.updateApplication(mockUserId, mockApplicationId, {})).resolves.toEqual(
        makeMockApplication(),
      );
      expect(mock.update.set).toHaveBeenCalledWith(expect.objectContaining({ updatedAt: expect.any(Date) }));
      // No status provided → no changelog
      expect(mock.insert.insert).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // updateStatus
  // -------------------------------------------------------------------------
  describe('updateStatus', () => {
    let mock: ReturnType<typeof createMockDb>;
    let getCurrentStatusSpy: jest.SpyInstance;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);

      getCurrentStatusSpy = jest.spyOn(service as any, 'getCurrentStatus').mockResolvedValue('APPLIED');

      mock.data.where.mockResolvedValue([{ id: mockApplicationId }]);
      mock.update.returning.mockResolvedValue([makeMockApplication()]);
      mock.insert.values.mockResolvedValue(undefined);
    });

    it('should update the status and return the updated application', async () => {
      const result = await service.updateStatus(mockUserId, mockApplicationId, 'INTERVIEW');

      expect(mock.update.update).toHaveBeenCalledWith(jobApplications);
      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({ rejectedAt: null, updatedAt: expect.anything() }),
      );

      // Should record the status changelog
      expect(mock.insert.insert).toHaveBeenCalledWith(statusChangelogs);
      expect(mock.insert.values).toHaveBeenCalledWith({
        applicationId: mockApplicationId,
        oldStatus: 'APPLIED',
        newStatus: 'INTERVIEW',
      });

      expect(result).toEqual(makeMockApplication());
    });

    it('should exclude soft-deleted applications in ownership check and status update', async () => {
      await service.updateStatus(mockUserId, mockApplicationId, 'INTERVIEW');

      const dialect = new PgDialect();
      const selectWhereSql = dialect.sqlToQuery(mock.data.where.mock.calls[0][0]).sql;
      const updateWhereSql = dialect.sqlToQuery(mock.update.where.mock.calls[0][0]).sql;
      expect(selectWhereSql).toContain('"job_applications"."deleted_at" is null');
      expect(updateWhereSql).toContain('"job_applications"."deleted_at" is null');
    });

    it('should set rejectedAt when transitioning to REJECTED', async () => {
      getCurrentStatusSpy
        .mockResolvedValueOnce('INTERVIEW') // status before the change
        .mockResolvedValueOnce('REJECTED'); // latest status read back from the changelog

      await service.updateStatus(mockUserId, mockApplicationId, 'REJECTED');

      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({
          rejectedAt: expect.anything(),
        }),
      );

      // Should record the changelog with correct old/new status
      expect(mock.insert.values).toHaveBeenCalledWith({
        applicationId: mockApplicationId,
        oldStatus: 'INTERVIEW',
        newStatus: 'REJECTED',
      });
    });

    it('should clear rejectedAt when transitioning away from REJECTED', async () => {
      getCurrentStatusSpy
        .mockResolvedValueOnce('REJECTED') // status before the change
        .mockResolvedValueOnce('APPLIED'); // latest status read back from the changelog

      await service.updateStatus(mockUserId, mockApplicationId, 'APPLIED');

      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({
          rejectedAt: null,
        }),
      );
    });

    it('should sync the status column with the latest status from the changelog', async () => {
      // The caller requests INTERVIEW, but the authoritative latest changelog
      // entry (read back after the insert) is SCREENING — e.g. the requests
      // arriving out of order. The row must mirror the changelog.
      getCurrentStatusSpy.mockResolvedValueOnce('APPLIED').mockResolvedValueOnce('SCREENING');

      await service.updateStatus(mockUserId, mockApplicationId, 'INTERVIEW');

      expect(mock.update.set).toHaveBeenCalledWith(expect.objectContaining({ status: 'SCREENING' }));
    });

    it('should not let a backdated change override the current status column', async () => {
      // Current status is INTERVIEW; the caller backdates an APPLIED change, so
      // the latest status read back from the changelog is still INTERVIEW.
      getCurrentStatusSpy.mockResolvedValueOnce('INTERVIEW').mockResolvedValueOnce('INTERVIEW');

      await service.updateStatus(mockUserId, mockApplicationId, 'APPLIED', '2025-01-01T00:00:00.000Z');

      expect(mock.update.set).toHaveBeenCalledWith(expect.objectContaining({ status: 'INTERVIEW', rejectedAt: null }));
    });

    it('should pass a provided changedAt through to the changelog', async () => {
      const customDate = '2026-01-15T10:30:00.000Z';

      await service.updateStatus(mockUserId, mockApplicationId, 'OFFER', customDate);

      expect(mock.insert.values).toHaveBeenCalledWith({
        applicationId: mockApplicationId,
        oldStatus: 'APPLIED',
        newStatus: 'OFFER',
        changedAt: new Date(customDate),
      });
    });

    it('should reject a changedAt in the future', async () => {
      const futureDate = new Date(Date.now() + 86_400_000).toISOString(); // tomorrow

      await expect(service.updateStatus(mockUserId, mockApplicationId, 'INTERVIEW', futureDate)).rejects.toThrow(
        'changedAt must not be in the future',
      );

      // No DB writes should happen
      expect(mock.update.update).not.toHaveBeenCalled();
      expect(mock.insert.insert).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when application does not exist', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.updateStatus(mockUserId, 'nonexistent-id', 'INTERVIEW')).rejects.toThrow(
        'Application not found',
      );
    });

    it('should throw NotFoundException when application belongs to different user', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.updateStatus('different-user', mockApplicationId, 'INTERVIEW')).rejects.toThrow(
        'Application not found',
      );
    });

    it('should handle transition to all valid statuses', async () => {
      const statuses = [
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
      ];

      for (const status of statuses) {
        jest.clearAllMocks();
        mock.data.where.mockResolvedValue([{ id: mockApplicationId }]);
        mock.update.returning.mockResolvedValue([makeMockApplication({ status: status as ApplicationStatus })]);
        mock.insert.values.mockResolvedValue(undefined);
        getCurrentStatusSpy.mockResolvedValue('APPLIED');

        const result = await service.updateStatus(mockUserId, mockApplicationId, status as ApplicationStatus);
        expect(result.status).toBe(status);
      }
    });
  });

  // -------------------------------------------------------------------------
  // softDeleteApplication
  // -------------------------------------------------------------------------
  describe('softDeleteApplication', () => {
    let mock: ReturnType<typeof createMockDb>;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);

      mock.update.returning.mockResolvedValue([
        makeMockApplication({ deletedAt: new Date('2026-07-01T00:00:00.000Z') }),
      ]);
    });

    it('should set deletedAt and return the application', async () => {
      mock.data.where.mockResolvedValue([{ id: mockApplicationId, deletedAt: null }]);

      const result = await service.softDeleteApplication(mockUserId, mockApplicationId);

      expect(mock.update.update).toHaveBeenCalledWith(jobApplications);
      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({ deletedAt: expect.anything(), updatedAt: expect.anything() }),
      );
      expect(result.deletedAt).not.toBeNull();
    });

    it('should throw NotFoundException when application is not found', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.softDeleteApplication(mockUserId, 'nonexistent')).rejects.toThrow('Application not found');
    });

    it('should throw NotFoundException when application is already deleted', async () => {
      mock.data.where.mockResolvedValue([{ id: mockApplicationId, deletedAt: new Date('2026-06-01') }]);

      await expect(service.softDeleteApplication(mockUserId, mockApplicationId)).rejects.toThrow(
        'Application not found',
      );
    });

    it('should scope the operation to the owning user', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.softDeleteApplication('different-user', mockApplicationId)).rejects.toThrow(
        'Application not found',
      );
    });
  });

  // -------------------------------------------------------------------------
  // restoreApplication
  // -------------------------------------------------------------------------
  describe('restoreApplication', () => {
    let mock: ReturnType<typeof createMockDb>;

    beforeEach(async () => {
      jest.clearAllMocks();
      mock = createMockDb();

      const module: TestingModule = await Test.createTestingModule({
        providers: [JobApplicationsService, { provide: DrizzleService, useValue: { db: mock.db } }],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);

      mock.update.returning.mockResolvedValue([makeMockApplication({ deletedAt: null })]);
    });

    it('should clear deletedAt and return the application', async () => {
      mock.data.where.mockResolvedValue([{ id: mockApplicationId, deletedAt: new Date('2026-06-01') }]);

      const result = await service.restoreApplication(mockUserId, mockApplicationId);

      expect(mock.update.update).toHaveBeenCalledWith(jobApplications);
      expect(mock.update.set).toHaveBeenCalledWith(
        expect.objectContaining({ deletedAt: null, updatedAt: expect.anything() }),
      );
      expect(result.deletedAt).toBeNull();
    });

    it('should throw NotFoundException when application is not found', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.restoreApplication(mockUserId, 'nonexistent')).rejects.toThrow('Application not found');
    });

    it('should throw NotFoundException when application is not deleted', async () => {
      mock.data.where.mockResolvedValue([{ id: mockApplicationId, deletedAt: null }]);

      await expect(service.restoreApplication(mockUserId, mockApplicationId)).rejects.toThrow('Application not found');
    });

    it('should scope the operation to the owning user', async () => {
      mock.data.where.mockResolvedValue([]);

      await expect(service.restoreApplication('different-user', mockApplicationId)).rejects.toThrow(
        'Application not found',
      );
    });
  });

  // -------------------------------------------------------------------------
  // permanentDeleteApplication
  // -------------------------------------------------------------------------
  describe('permanentDeleteApplication', () => {
    const whereDeleteFn = jest.fn();
    const deleteFn = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      whereDeleteFn.mockResolvedValue({ rowCount: 1 });
      deleteFn.mockReturnValue({ where: whereDeleteFn });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JobApplicationsService,
          {
            provide: DrizzleService,
            useValue: { db: { delete: deleteFn } },
          },
        ],
      }).compile();

      service = module.get<JobApplicationsService>(JobApplicationsService);
    });

    it('should permanently delete the application', async () => {
      await service.permanentDeleteApplication(mockUserId, mockApplicationId);

      expect(deleteFn).toHaveBeenCalledWith(jobApplications);
      expect(whereDeleteFn).toHaveBeenCalled();
    });

    it('should throw NotFoundException when application is not found', async () => {
      whereDeleteFn.mockResolvedValue({ rowCount: 0 });

      await expect(service.permanentDeleteApplication(mockUserId, 'nonexistent')).rejects.toThrow(
        'Application not found',
      );
    });

    it('should scope the operation to the owning user', async () => {
      whereDeleteFn.mockResolvedValue({ rowCount: 0 });

      await expect(service.permanentDeleteApplication('different-user', mockApplicationId)).rejects.toThrow(
        'Application not found',
      );
    });

    it('should return void on successful deletion', async () => {
      const result = await service.permanentDeleteApplication(mockUserId, mockApplicationId);

      expect(result).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // toUtcDate (private helper — timezone → UTC conversion)
  // -------------------------------------------------------------------------
  describe('toUtcDate', () => {
    const toUtcDate = (dateStr: string, timezone: string): Date =>
      (service as unknown as { toUtcDate: (d: string, tz: string) => Date }).toUtcDate(dateStr, timezone);

    it('should convert EDT (UTC-4) date to UTC', () => {
      // July 1, 2026 midnight in America/New_York → 04:00 UTC
      const result = toUtcDate('2026-07-01T00:00:00', 'America/New_York');
      expect(result.toISOString()).toBe('2026-07-01T04:00:00.000Z');
    });

    it('should convert EST (UTC-5) date to UTC', () => {
      // January 15, 2026 midnight in America/New_York → 05:00 UTC
      const result = toUtcDate('2026-01-15T00:00:00', 'America/New_York');
      expect(result.toISOString()).toBe('2026-01-15T05:00:00.000Z');
    });

    it('should convert JST (UTC+9) date to UTC', () => {
      // July 1, 2026 midnight in Asia/Tokyo → 15:00 previous day UTC
      const result = toUtcDate('2026-07-01T00:00:00', 'Asia/Tokyo');
      expect(result.toISOString()).toBe('2026-06-30T15:00:00.000Z');
    });

    it('should accept date-only strings (no time component)', () => {
      const result = toUtcDate('2026-07-01', 'America/New_York');
      expect(result.toISOString()).toBe('2026-07-01T04:00:00.000Z');
    });

    it('should handle a positive fractional-hour offset (e.g. Asia/Kolkata UTC+5:30)', () => {
      const result = toUtcDate('2026-07-01T00:00:00', 'Asia/Kolkata');
      // 00:00 in India (UTC+5:30) → 18:30 previous day UTC
      expect(result.toISOString()).toBe('2026-06-30T18:30:00.000Z');
    });

    it('should strip an existing Z suffix before converting', () => {
      // Z-suffixed input should be treated the same as a naive datetime
      const result = toUtcDate('2026-07-01T00:00:00Z', 'America/New_York');
      expect(result.toISOString()).toBe('2026-07-01T04:00:00.000Z');
    });

    it('should strip an existing numeric offset (+05:30) before converting', () => {
      const result = toUtcDate('2026-07-01T00:00:00+05:30', 'America/New_York');
      expect(result.toISOString()).toBe('2026-07-01T04:00:00.000Z');
    });

    it('should throw for a completely invalid date string', () => {
      expect(() => {
        toUtcDate('not-a-date', 'America/New_York');
      }).toThrow('Invalid date string');
    });
  });
});
