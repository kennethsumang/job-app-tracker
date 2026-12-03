import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import type { JobApplicationStatusChangelog } from '../types';
import { StatusChangelogsController } from './status-changelogs.controller';
import { StatusChangelogsService } from './status-changelogs.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockSession = { user: { id: mockUserId } } as UserSession;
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

describe('StatusChangelogsController', () => {
  let controller: StatusChangelogsController;

  const mockService = {
    getApplicationStatusChangelogs: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StatusChangelogsController],
      providers: [{ provide: StatusChangelogsService, useValue: mockService }],
    }).compile();

    controller = module.get<StatusChangelogsController>(StatusChangelogsController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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
        }),
      ];
      mockService.getApplicationStatusChangelogs.mockResolvedValue(mockChangelogs);

      const result = await controller.getApplicationStatusChangelogs(mockSession, mockApplicationId);

      expect(mockService.getApplicationStatusChangelogs).toHaveBeenCalledWith(mockUserId, mockApplicationId);
      expect(result).toEqual(mockChangelogs);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no changelogs exist', async () => {
      mockService.getApplicationStatusChangelogs.mockResolvedValue([]);

      const result = await controller.getApplicationStatusChangelogs(mockSession, mockApplicationId);

      expect(result).toEqual([]);
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.getApplicationStatusChangelogs.mockRejectedValue(new Error('Application not found'));

      await expect(controller.getApplicationStatusChangelogs(mockSession, 'non-existent-app')).rejects.toThrow(
        'Application not found',
      );
    });
  });
});
