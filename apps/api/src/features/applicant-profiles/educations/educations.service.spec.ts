import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../../db/drizzle.service';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { ApplicantEducation } from './educations.service';
import { EducationsService } from './educations.service';

describe('EducationsService', () => {
  let service: EducationsService;

  const now = new Date('2026-12-26T00:00:00.000Z');

  const mockEducation: ApplicantEducation = {
    id: 'edu-1',
    institution: 'University of the Philippines',
    program: 'B.S. in Computer Science',
    location: 'Quezon City, Philippines',
    startDate: '2018-08-01',
    endDate: '2022-06-01',
    isCurrent: false,
    achievements: 'Magna Cum Laude',
    highlights: ['Thesis on distributed systems'],
    sortOrder: 0,
    metadata: { thesisAdvisor: 'Dr. Santos' },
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
        EducationsService,
        { provide: DrizzleService, useValue: { db: mockDb } },
        { provide: ApplicantProfilesService, useValue: mockProfilesService },
      ],
    }).compile();

    service = module.get<EducationsService>(EducationsService);
  });

  describe('list', () => {
    it('returns educations for the authenticated user profile', async () => {
      mockDb.orderBy.mockResolvedValueOnce([mockEducation]);

      const result = await service.list('user-1');

      expect(mockProfilesService.getProfile).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockEducation]);
    });
  });

  describe('sync', () => {
    it('rejects duplicate ids before opening a transaction', async () => {
      await expect(
        service.sync('user-1', {
          items: [
            { id: 'edu-1', institution: 'Uni A' },
            { id: 'edu-1', institution: 'Uni B' },
          ],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.transaction).not.toHaveBeenCalled();
    });

    it('rejects endDate before startDate and isCurrent=true with endDate', async () => {
      await expect(
        service.sync('user-1', {
          items: [{ institution: 'Uni A', startDate: '2024-01-01', endDate: '2023-01-01' }],
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.sync('user-1', {
          items: [{ institution: 'Uni A', startDate: '2022-01-01', endDate: '2026-01-01', isCurrent: true }],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects an id not owned by the authenticated user profile', async () => {
      mockTx.where.mockResolvedValueOnce([{ id: 'edu-owned' }]);

      await expect(
        service.sync('user-1', {
          items: [{ id: 'edu-other-user', institution: 'Uni A' }],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTx.update).not.toHaveBeenCalled();
      expect(mockTx.delete).not.toHaveBeenCalled();
    });

    it('atomically deletes omitted rows, updates existing rows, inserts new rows, and returns the list', async () => {
      mockTx.where
        .mockResolvedValueOnce([{ id: 'edu-1' }, { id: 'edu-removed' }])
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockReturnValueOnce(mockTx);
      mockTx.orderBy.mockResolvedValueOnce([mockEducation]);

      const result = await service.sync('user-1', {
        items: [
          {
            id: 'edu-1',
            institution: 'University of the Philippines',
            program: 'B.S. in Computer Science',
            achievements: 'Magna Cum Laude',
            metadata: { ' thesisAdvisor ': ' Dr. Santos ' },
          },
          {
            institution: 'Bootcamp Academy',
            program: 'Full-Stack Web Development',
          },
        ],
      });

      expect(mockDb.transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.delete).toHaveBeenCalledTimes(1);
      expect(mockTx.update).toHaveBeenCalledTimes(1);
      expect(mockTx.set).toHaveBeenCalledWith(
        expect.objectContaining({
          institution: 'University of the Philippines',
          program: 'B.S. in Computer Science',
          achievements: 'Magna Cum Laude',
          sortOrder: 0,
          metadata: { thesisAdvisor: 'Dr. Santos' },
          updatedAt: expect.any(Date),
        }),
      );
      expect(mockTx.insert).toHaveBeenCalledTimes(1);
      expect(mockTx.values).toHaveBeenCalledWith(
        expect.objectContaining({
          profileId: 'profile-1',
          institution: 'Bootcamp Academy',
          sortOrder: 1,
        }),
      );
      expect(result).toEqual([mockEducation]);
    });
  });
});
