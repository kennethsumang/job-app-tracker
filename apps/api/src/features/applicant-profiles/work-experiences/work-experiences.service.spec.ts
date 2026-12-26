import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../../db/drizzle.service';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { ApplicantWorkExperience } from './work-experiences.service';
import { WorkExperiencesService } from './work-experiences.service';

describe('WorkExperiencesService', () => {
  let service: WorkExperiencesService;

  const now = new Date('2026-12-26T00:00:00.000Z');

  const mockExperience: ApplicantWorkExperience = {
    id: 'work-1',
    companyName: 'Acme Corp',
    jobTitle: 'Senior Engineer',
    employmentType: 'FULL_TIME',
    workplaceType: 'REMOTE',
    location: 'Manila, PH',
    startDate: '2024-01-01',
    endDate: null,
    isCurrent: true,
    summary: 'Built backend services.',
    highlights: ['Reduced latency by 40%'],
    sortOrder: 0,
    metadata: { teamSize: '8' },
    createdAt: now,
    updatedAt: now,
  };

  function makeMockTx() {
    return {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockResolvedValue(undefined),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
    };
  }

  let mockTx: ReturnType<typeof makeMockTx>;
  let mockDb: ReturnType<typeof makeMockTx> & { transaction: jest.Mock };
  let mockProfilesService: { getProfile: jest.Mock };

  beforeEach(async () => {
    mockTx = makeMockTx();
    mockDb = {
      ...makeMockTx(),
      transaction: jest
        .fn()
        .mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback(mockTx)),
    };
    mockProfilesService = {
      getProfile: jest.fn().mockResolvedValue({ id: 'profile-1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkExperiencesService,
        { provide: DrizzleService, useValue: { db: mockDb } },
        { provide: ApplicantProfilesService, useValue: mockProfilesService },
      ],
    }).compile();

    service = module.get<WorkExperiencesService>(WorkExperiencesService);
  });

  describe('list', () => {
    it('returns work experiences for the authenticated user profile', async () => {
      mockDb.orderBy.mockResolvedValueOnce([mockExperience]);

      const result = await service.list('user-1');

      expect(mockProfilesService.getProfile).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockExperience]);
    });
  });

  describe('sync', () => {
    it('rejects duplicate ids in the request before opening a transaction', async () => {
      await expect(
        service.sync('user-1', {
          items: [
            { id: 'work-1', companyName: 'Acme', jobTitle: 'Dev', startDate: '2024-01-01' },
            { id: 'work-1', companyName: 'Acme', jobTitle: 'Lead', startDate: '2025-01-01' },
          ],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.transaction).not.toHaveBeenCalled();
    });

    it('rejects endDate before startDate and isCurrent=true with endDate', async () => {
      await expect(
        service.sync('user-1', {
          items: [{ companyName: 'Acme', jobTitle: 'Dev', startDate: '2025-01-01', endDate: '2024-01-01' }],
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.sync('user-1', {
          items: [
            {
              companyName: 'Acme',
              jobTitle: 'Dev',
              startDate: '2024-01-01',
              endDate: '2025-01-01',
              isCurrent: true,
            },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects an id not owned by the authenticated user profile', async () => {
      mockTx.where.mockResolvedValueOnce([{ id: 'work-owned' }]);

      await expect(
        service.sync('user-1', {
          items: [{ id: 'work-other-user', companyName: 'Acme', jobTitle: 'Dev', startDate: '2024-01-01' }],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTx.update).not.toHaveBeenCalled();
      expect(mockTx.delete).not.toHaveBeenCalled();
    });

    it('atomically deletes omitted rows, updates existing rows, inserts new rows, and returns the list', async () => {
      // 1st where: existing owned IDs; 2nd where: delete omitted; 3rd where: update existing; 4th where: final select
      mockTx.where
        .mockResolvedValueOnce([{ id: 'work-1' }, { id: 'work-deleted' }])
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockReturnValueOnce(mockTx);
      mockTx.orderBy.mockResolvedValueOnce([mockExperience]);

      const result = await service.sync('user-1', {
        items: [
          {
            id: 'work-1',
            companyName: 'Acme Corp',
            jobTitle: 'Senior Engineer',
            startDate: '2024-01-01',
            isCurrent: true,
            metadata: { ' teamSize ': ' 8 ' },
          },
          {
            companyName: 'New Co',
            jobTitle: 'Engineer',
            startDate: '2022-01-01',
            endDate: '2023-12-31',
          },
        ],
      });

      expect(mockDb.transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.delete).toHaveBeenCalledTimes(1);
      expect(mockTx.update).toHaveBeenCalledTimes(1);
      expect(mockTx.set).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Acme Corp',
          jobTitle: 'Senior Engineer',
          sortOrder: 0,
          metadata: { teamSize: '8' },
          updatedAt: expect.any(Date),
        }),
      );
      expect(mockTx.insert).toHaveBeenCalledTimes(1);
      expect(mockTx.values).toHaveBeenCalledWith(
        expect.objectContaining({
          profileId: 'profile-1',
          companyName: 'New Co',
          sortOrder: 1,
        }),
      );
      expect(result).toEqual([mockExperience]);
    });
  });
});
