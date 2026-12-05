import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { DrizzleService } from '../../../db/drizzle.service';
import { jobApplications, statusChangelogs } from '../../../db/schema';
import type { JobApplicationStatusChangelog } from '../types';
import { StatusChangelogsService } from './status-changelogs.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockApplicationId = 'app-cuid-01';

function makeMockChangelog(overrides: Partial<JobApplicationStatusChangelog> = {}): JobApplicationStatusChangelog {
  return {
    id: 'changelog-cuid-01',
    jobApplicationId: mockApplicationId,
    oldStatus: 'APPLIED',
    newStatus: 'INTERVIEW',
    createdAt: new Date('2026-07-13T10:00:00.000Z'),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('StatusChangelogsService', () => {
  let service: StatusChangelogsService;

  // Mocks for the two db.select() chains
  const mockAppFrom = jest.fn();
  const mockAppWhere = jest.fn();
  const mockAppLimit = jest.fn();

  const mockChangelogFrom = jest.fn();
  const mockChangelogWhere = jest.fn();
  const mockOrderBy = jest.fn();

  let callIndex = 0;

  function mockSelect() {
    const idx = callIndex++;
    // First call: application ownership check
    if (idx % 2 === 0) {
      return { from: mockAppFrom };
    }
    // Second call: fetch changelogs
    return { from: mockChangelogFrom };
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    callIndex = 0;

    // Application ownership chain (default: application exists)
    mockAppLimit.mockResolvedValue([{ id: mockApplicationId }]);
    mockAppWhere.mockReturnValue({ limit: mockAppLimit });
    mockAppFrom.mockReturnValue({ where: mockAppWhere });

    // Changelogs fetch chain
    mockOrderBy.mockResolvedValue([]);
    mockChangelogWhere.mockReturnValue({ orderBy: mockOrderBy });
    mockChangelogFrom.mockReturnValue({ where: mockChangelogWhere });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatusChangelogsService,
        {
          provide: DrizzleService,
          useValue: { db: { select: mockSelect } },
        },
      ],
    }).compile();

    service = module.get<StatusChangelogsService>(StatusChangelogsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // getApplicationStatusChangelogs
  // -------------------------------------------------------------------------
  describe('getApplicationStatusChangelogs', () => {
    it('should return changelogs for a given application', async () => {
      const mockChangelogs = [
        makeMockChangelog({ newStatus: 'INTERVIEW' }),
        makeMockChangelog({
          id: 'changelog-cuid-02',
          oldStatus: 'DRAFT',
          newStatus: 'APPLIED',
          createdAt: new Date('2026-07-12T09:00:00.000Z'),
        }),
      ];
      mockOrderBy.mockResolvedValue(mockChangelogs);

      const result = await service.getApplicationStatusChangelogs(mockUserId, mockApplicationId);

      // Should verify application ownership first
      expect(mockAppFrom).toHaveBeenCalledWith(jobApplications);

      // Should fetch changelogs from the correct table
      expect(mockChangelogFrom).toHaveBeenCalledWith(statusChangelogs);

      expect(result).toEqual(mockChangelogs);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no changelogs exist', async () => {
      const result = await service.getApplicationStatusChangelogs(mockUserId, mockApplicationId);

      expect(result).toEqual([]);
    });

    it('should throw NotFoundException when application does not belong to user', async () => {
      mockAppLimit.mockResolvedValue([]);

      await expect(service.getApplicationStatusChangelogs(mockUserId, 'non-existent-app')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should exclude soft-deleted applications in the ownership check', async () => {
      await service.getApplicationStatusChangelogs(mockUserId, mockApplicationId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockAppWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });

    it('should return changelogs in descending order by createdAt', async () => {
      const newer = makeMockChangelog({
        id: 'newer',
        createdAt: new Date('2026-07-14T00:00:00.000Z'),
      });
      const older = makeMockChangelog({
        id: 'older',
        createdAt: new Date('2026-07-10T00:00:00.000Z'),
      });
      mockOrderBy.mockResolvedValue([newer, older]);

      const result = await service.getApplicationStatusChangelogs(mockUserId, mockApplicationId);

      expect(result[0].id).toBe('newer');
      expect(result[1].id).toBe('older');
    });
  });
});
