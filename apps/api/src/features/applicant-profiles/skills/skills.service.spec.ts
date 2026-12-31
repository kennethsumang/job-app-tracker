import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../../db/drizzle.service';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { ApplicantSkill } from './skills.service';
import { SkillsService } from './skills.service';

describe('SkillsService', () => {
  let service: SkillsService;

  const now = new Date('2026-12-31T10:00:00.000Z');

  const mockSkill: ApplicantSkill = {
    id: 'skill-1',
    name: 'TypeScript',
    category: 'Languages',
    proficiency: 'ADVANCED',
    sortOrder: 0,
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
        SkillsService,
        { provide: DrizzleService, useValue: { db: mockDb } },
        { provide: ApplicantProfilesService, useValue: mockProfilesService },
      ],
    }).compile();

    service = module.get<SkillsService>(SkillsService);
  });

  describe('list', () => {
    it('returns skills for the authenticated user profile', async () => {
      mockDb.orderBy.mockResolvedValueOnce([mockSkill]);

      const result = await service.list('user-1');

      expect(mockProfilesService.getProfile).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockSkill]);
    });
  });

  describe('sync', () => {
    it('rejects duplicate ids before opening a transaction', async () => {
      await expect(
        service.sync('user-1', {
          items: [
            { id: 'skill-1', name: 'TypeScript' },
            { id: 'skill-1', name: 'Python' },
          ],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.transaction).not.toHaveBeenCalled();
    });

    it('rejects case-insensitive duplicate skill names before opening a transaction', async () => {
      await expect(
        service.sync('user-1', {
          items: [{ name: 'React' }, { name: 'react' }],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.transaction).not.toHaveBeenCalled();
    });

    it('rejects skill ids not owned by the authenticated profile', async () => {
      mockTx.where.mockResolvedValueOnce([{ id: 'skill-1', name: 'TypeScript' }]);

      await expect(
        service.sync('user-1', {
          items: [{ id: 'foreign-skill-id', name: 'TypeScript' }],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('updates surviving rows, inserts new custom skills, and deletes omitted rows', async () => {
      const syncedResult: ApplicantSkill[] = [
        mockSkill,
        {
          id: 'skill-2',
          name: 'Custom Internal Tool',
          category: 'Internal Tools',
          proficiency: null,
          sortOrder: 1,
          createdAt: now,
          updatedAt: now,
        },
      ];

      // 1st where() selects existing rows, 2nd deletes omitted, 3rd updates skill-1, 4th chains into orderBy()
      mockTx.where
        .mockResolvedValueOnce([
          { id: 'skill-1', name: 'TypeScript' },
          { id: 'skill-old', name: 'jQuery' },
        ])
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockReturnValueOnce(mockTx);
      mockTx.orderBy.mockResolvedValueOnce(syncedResult);

      const result = await service.sync('user-1', {
        items: [
          { id: 'skill-1', name: 'TypeScript', category: 'Languages', proficiency: 'ADVANCED' },
          { name: 'Custom Internal Tool', category: 'Internal Tools', proficiency: null },
        ],
      });

      expect(mockTx.delete).toHaveBeenCalledTimes(1);
      expect(mockTx.update).toHaveBeenCalledTimes(1);
      expect(mockTx.insert).toHaveBeenCalledTimes(1);
      expect(result).toEqual(syncedResult);
    });

    it('uses temporary unique names when swapping names across surviving rows', async () => {
      mockTx.where
        .mockResolvedValueOnce([
          { id: 'skill-1', name: 'React' },
          { id: 'skill-2', name: 'Vue' },
        ])
        .mockResolvedValueOnce(undefined) // delete omitted
        .mockResolvedValueOnce(undefined) // temp rename skill-1
        .mockResolvedValueOnce(undefined) // temp rename skill-2
        .mockResolvedValueOnce(undefined) // final update skill-1
        .mockResolvedValueOnce(undefined) // final update skill-2
        .mockReturnValueOnce(mockTx); // final select
      mockTx.orderBy.mockResolvedValueOnce([]);

      await service.sync('user-1', {
        items: [
          { id: 'skill-1', name: 'Vue' },
          { id: 'skill-2', name: 'React' },
        ],
      });

      // 2 temporary updates + 2 final updates = 4 update calls
      expect(mockTx.update).toHaveBeenCalledTimes(4);
    });
  });
});
