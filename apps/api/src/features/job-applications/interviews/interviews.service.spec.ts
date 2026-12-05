import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { DrizzleService } from '../../../db/drizzle.service';
import { jobApplicationInterviews, jobApplications } from '../../../db/schema';
import type { CreateInterviewDto } from '../dto/create-interview.dto';
import type { GetUpcomingInterviewsDto } from '../dto/get-upcoming-interviews.dto';
import type { GetUserInterviewsDto } from '../dto/get-user-interviews.dto';
import type { UpdateInterviewDto } from '../dto/update-interview.dto';
import type { JobApplicationInterview } from '../types';
import { InterviewsService } from './interviews.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockApplicationId = 'app-cuid-01';

function makeMockInterview(overrides: Partial<JobApplicationInterview> = {}): JobApplicationInterview {
  return {
    id: 'interview-cuid-01',
    applicationId: mockApplicationId,
    type: 'TECHNICAL',
    scheduledAt: new Date('2026-07-20T14:00:00.000Z'),
    timezone: 'America/New_York',
    location: '123 Main St',
    notes: 'Bring portfolio',
    createdAt: new Date('2026-07-13T00:00:00.000Z'),
    updatedAt: new Date('2026-07-13T00:00:00.000Z'),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('InterviewsService', () => {
  let service: InterviewsService;

  // -------------------------------------------------------------------------
  // getApplicationInterviews
  // -------------------------------------------------------------------------
  describe('getApplicationInterviews', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      mockSelect.mockReturnValue({ from: mockFrom });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockInnerJoin.mockReturnValue({ where: mockWhere });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: { db: { select: mockSelect } },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should return interviews for a given application', async () => {
      const mockInterviews = [makeMockInterview(), makeMockInterview({ id: 'interview-cuid-02', type: 'HR' })];
      mockWhere.mockResolvedValue(mockInterviews);

      const result = await service.getApplicationInterviews(mockUserId, mockApplicationId);

      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockInnerJoin).toHaveBeenCalledWith(jobApplications, expect.any(Object));
      expect(mockWhere).toHaveBeenCalled();
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no interviews exist', async () => {
      mockWhere.mockResolvedValue([]);

      const result = await service.getApplicationInterviews(mockUserId, mockApplicationId);

      expect(result).toEqual([]);
    });

    it('should filter by userId via the join condition', async () => {
      mockWhere.mockResolvedValue([]);

      await service.getApplicationInterviews('other-user', mockApplicationId);

      expect(mockWhere).toHaveBeenCalled();
    });

    it('should exclude soft-deleted applications', async () => {
      mockWhere.mockResolvedValue([]);

      await service.getApplicationInterviews(mockUserId, mockApplicationId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // createInterview
  // -------------------------------------------------------------------------
  describe('createInterview', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();
    const mockInsert = jest.fn();
    const mockValues = jest.fn();
    const mockReturning = jest.fn();

    const validDto: CreateInterviewDto = {
      type: 'TECHNICAL',
      scheduledAt: '2026-07-20T14:00:00.000Z',
      timezone: 'America/New_York',
      location: '123 Main St',
      notes: 'Bring portfolio',
    };

    beforeEach(async () => {
      jest.clearAllMocks();

      // Default: application exists (ownership verification passes)
      mockLimit.mockResolvedValue([{ id: mockApplicationId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockFrom.mockReturnValue({ where: mockWhere });
      mockSelect.mockReturnValue({ from: mockFrom });
      mockReturning.mockResolvedValue([makeMockInterview()]);
      mockValues.mockReturnValue({ returning: mockReturning });
      mockInsert.mockReturnValue({ values: mockValues });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: {
              db: {
                select: mockSelect,
                insert: mockInsert,
              },
            },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should create an interview and return it', async () => {
      const result = await service.createInterview(mockUserId, mockApplicationId, validDto);

      // Should verify application ownership first
      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplications);

      // Should insert the interview
      expect(mockInsert).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId: mockApplicationId,
          type: 'TECHNICAL',
          timezone: 'America/New_York',
        }),
      );

      expect(result).toEqual(makeMockInterview());
    });

    it('should throw NotFoundException when application does not belong to user', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(service.createInterview(mockUserId, 'non-existent-app', validDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should create an interview with optional fields omitted', async () => {
      const minimalDto: CreateInterviewDto = {
        type: 'PHONE',
        scheduledAt: '2026-07-21T10:00:00.000Z',
        timezone: 'UTC',
      };

      const minimalInterview = makeMockInterview({
        id: 'interview-cuid-03',
        type: 'PHONE',
        scheduledAt: new Date('2026-07-21T10:00:00.000Z'),
        timezone: 'UTC',
        location: null,
        notes: null,
      });

      mockReturning.mockResolvedValue([minimalInterview]);

      const result = await service.createInterview(mockUserId, mockApplicationId, minimalDto);

      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          location: null,
          notes: null,
        }),
      );
      expect(result).toEqual(minimalInterview);
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.createInterview(mockUserId, mockApplicationId, validDto);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // updateInterview
  // -------------------------------------------------------------------------
  describe('updateInterview', () => {
    const mockInterviewId = 'interview-cuid-01';

    // For ownership verification (select)
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();

    // For the update query
    const mockUpdate = jest.fn();
    const mockSet = jest.fn();
    const mockUpdateWhere = jest.fn();
    const mockReturning = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      // Ownership verification chain
      mockLimit.mockResolvedValue([{ id: mockInterviewId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockSelect.mockReturnValue({ from: mockFrom });

      // Update chain
      mockReturning.mockResolvedValue([makeMockInterview()]);
      mockUpdateWhere.mockReturnValue({ returning: mockReturning });
      mockSet.mockReturnValue({ where: mockUpdateWhere });
      mockUpdate.mockReturnValue({ set: mockSet });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: {
              db: {
                select: mockSelect,
                update: mockUpdate,
              },
            },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should update an interview and return it', async () => {
      const updatedInterview = makeMockInterview({
        type: 'FINAL',
        location: '456 New Address',
      });
      mockReturning.mockResolvedValue([updatedInterview]);

      const dto: UpdateInterviewDto = {
        type: 'FINAL',
        location: '456 New Address',
      };

      const result = await service.updateInterview(mockUserId, mockApplicationId, mockInterviewId, dto);

      // Should verify ownership
      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplicationInterviews);

      // Should update with provided fields
      expect(mockUpdate).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'FINAL',
          location: '456 New Address',
          updatedAt: expect.any(Date),
        }),
      );

      expect(result).toEqual(updatedInterview);
    });

    it('should throw NotFoundException when interview does not exist', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(
        service.updateInterview(mockUserId, mockApplicationId, 'non-existent-interview', { type: 'PHONE' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update only the provided fields', async () => {
      const dto: UpdateInterviewDto = { notes: 'Updated notes only' };

      await service.updateInterview(mockUserId, mockApplicationId, mockInterviewId, dto);

      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          notes: 'Updated notes only',
        }),
      );

      // Should not set undefined fields
      const setArg = mockSet.mock.calls[0][0];
      expect(setArg.type).toBeUndefined();
      expect(setArg.scheduledAt).toBeUndefined();
      expect(setArg.location).toBeUndefined();
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.updateInterview(mockUserId, mockApplicationId, mockInterviewId, { notes: 'x' });

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // getUserInterviews
  // -------------------------------------------------------------------------
  describe('getUserInterviews', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockOrderBy = jest.fn();

    const rangeQuery: GetUserInterviewsDto = {
      from: '2026-07-01T00:00:00',
      to: '2026-07-31T23:59:59',
      timezone: 'America/New_York',
    };

    beforeEach(async () => {
      jest.clearAllMocks();

      mockSelect.mockReturnValue({ from: mockFrom });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockWhere.mockReturnValue({ orderBy: mockOrderBy });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: { db: { select: mockSelect } },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should use gte + lte range query', async () => {
      const mockInterviews = [makeMockInterview()];
      mockOrderBy.mockResolvedValue(mockInterviews);

      const result = await service.getUserInterviews(mockUserId, rangeQuery);

      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockInnerJoin).toHaveBeenCalledWith(jobApplications, expect.any(Object));
      expect(mockWhere).toHaveBeenCalled();
      expect(mockOrderBy).toHaveBeenCalled();
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when no interviews match the range', async () => {
      mockOrderBy.mockResolvedValue([]);

      const result = await service.getUserInterviews(mockUserId, rangeQuery);

      expect(result).toEqual([]);
    });

    it('should filter by userId via the join condition', async () => {
      mockOrderBy.mockResolvedValue([]);

      await service.getUserInterviews('other-user', rangeQuery);

      expect(mockWhere).toHaveBeenCalled();
    });

    it('should handle UTC values that already include timezone info', async () => {
      mockOrderBy.mockResolvedValue([]);

      const utcQuery: GetUserInterviewsDto = {
        from: '2026-07-01T00:00:00.000Z',
        to: '2026-07-31T23:59:59.000Z',
        timezone: 'America/New_York',
      };

      await service.getUserInterviews(mockUserId, utcQuery);

      expect(mockWhere).toHaveBeenCalled();
    });

    it('should exclude interviews belonging to soft-deleted applications', async () => {
      mockOrderBy.mockResolvedValue([]);

      await service.getUserInterviews(mockUserId, rangeQuery);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // getUpcomingInterviews
  // -------------------------------------------------------------------------
  describe('getUpcomingInterviews', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockOrderBy = jest.fn();
    const mockLimit = jest.fn();

    const defaultQuery: GetUpcomingInterviewsDto = {
      from: '2026-07-01T00:00:00',
      timezone: 'America/New_York',
      top: 10,
    };

    beforeEach(async () => {
      jest.clearAllMocks();

      mockSelect.mockReturnValue({ from: mockFrom });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockWhere.mockReturnValue({ orderBy: mockOrderBy });
      mockOrderBy.mockReturnValue({ limit: mockLimit });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: { db: { select: mockSelect } },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should return nearest interviews on or after from date', async () => {
      const scheduledDate = new Date('2026-07-20T18:00:00.000Z');
      const mockInterviews = [makeMockInterview({ scheduledAt: scheduledDate })];
      mockLimit.mockResolvedValue(mockInterviews);

      const result = await service.getUpcomingInterviews(mockUserId, defaultQuery);

      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockInnerJoin).toHaveBeenCalledWith(jobApplications, expect.any(Object));
      expect(mockWhere).toHaveBeenCalled();
      expect(mockOrderBy).toHaveBeenCalled();
      expect(mockLimit).toHaveBeenCalledWith(10);
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when no interviews match', async () => {
      mockLimit.mockResolvedValue([]);

      const result = await service.getUpcomingInterviews(mockUserId, defaultQuery);

      expect(result).toEqual([]);
    });

    it('should use the provided top limit', async () => {
      mockLimit.mockResolvedValue([]);

      const queryWithTop: GetUpcomingInterviewsDto = {
        from: '2026-07-01T00:00:00',
        timezone: 'America/New_York',
        top: 5,
      };

      await service.getUpcomingInterviews(mockUserId, queryWithTop);

      expect(mockLimit).toHaveBeenCalledWith(5);
    });

    it('should filter by userId via the join condition', async () => {
      mockLimit.mockResolvedValue([]);

      await service.getUpcomingInterviews('other-user', defaultQuery);

      expect(mockWhere).toHaveBeenCalled();
    });

    it('should exclude interviews belonging to soft-deleted applications', async () => {
      mockLimit.mockResolvedValue([]);

      await service.getUpcomingInterviews(mockUserId, defaultQuery);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // deleteInterview
  // -------------------------------------------------------------------------
  describe('deleteInterview', () => {
    const mockInterviewId = 'interview-cuid-01';

    // For ownership verification (select)
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();

    // For the delete query
    const mockDelete = jest.fn();
    const mockDeleteWhere = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      // Ownership verification chain (default: interview exists)
      mockLimit.mockResolvedValue([{ id: mockInterviewId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockSelect.mockReturnValue({ from: mockFrom });

      // Delete chain
      mockDeleteWhere.mockResolvedValue(undefined);
      mockDelete.mockReturnValue({ where: mockDeleteWhere });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewsService,
          {
            provide: DrizzleService,
            useValue: {
              db: {
                select: mockSelect,
                delete: mockDelete,
              },
            },
          },
        ],
      }).compile();

      service = module.get<InterviewsService>(InterviewsService);
    });

    it('should delete the interview and return void', async () => {
      const result = await service.deleteInterview(mockUserId, mockApplicationId, mockInterviewId);

      // Should verify ownership
      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(jobApplicationInterviews);

      // Should delete the interview
      expect(mockDelete).toHaveBeenCalledWith(jobApplicationInterviews);
      expect(mockDeleteWhere).toHaveBeenCalled();

      expect(result).toBeUndefined();
    });

    it('should throw NotFoundException when interview does not exist', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(service.deleteInterview(mockUserId, mockApplicationId, 'non-existent-interview')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when interview belongs to another user', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(service.deleteInterview('other-user', mockApplicationId, mockInterviewId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.deleteInterview(mockUserId, mockApplicationId, mockInterviewId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });
});
