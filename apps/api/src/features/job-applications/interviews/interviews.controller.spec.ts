import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import type { CreateInterviewDto } from '../dto/create-interview.dto';
import type { GetUpcomingInterviewsDto } from '../dto/get-upcoming-interviews.dto';
import type { GetUserInterviewsDto } from '../dto/get-user-interviews.dto';
import type { UpdateInterviewDto } from '../dto/update-interview.dto';
import type { JobApplicationInterview } from '../types';
import { InterviewsController } from './interviews.controller';
import { InterviewsService } from './interviews.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockSession = { user: { id: mockUserId } } as UserSession;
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

describe('InterviewsController', () => {
  let controller: InterviewsController;

  const mockService = {
    getApplicationInterviews: jest.fn(),
    createInterview: jest.fn(),
    updateInterview: jest.fn(),
    getUserInterviews: jest.fn(),
    getUpcomingInterviews: jest.fn(),
    deleteInterview: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InterviewsController],
      providers: [{ provide: InterviewsService, useValue: mockService }],
    }).compile();

    controller = module.get<InterviewsController>(InterviewsController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // getApplicationInterviews
  // -------------------------------------------------------------------------
  describe('getApplicationInterviews', () => {
    it('should return interviews for a given application', async () => {
      const mockInterviews = [makeMockInterview(), makeMockInterview({ id: 'interview-cuid-02', type: 'HR' })];
      mockService.getApplicationInterviews.mockResolvedValue(mockInterviews);

      const result = await controller.getApplicationInterviews(mockSession, mockApplicationId);

      expect(mockService.getApplicationInterviews).toHaveBeenCalledWith(mockUserId, mockApplicationId);
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no interviews exist', async () => {
      mockService.getApplicationInterviews.mockResolvedValue([]);

      const result = await controller.getApplicationInterviews(mockSession, mockApplicationId);

      expect(result).toEqual([]);
    });

    it('should propagate errors from the service', async () => {
      mockService.getApplicationInterviews.mockRejectedValue(new Error('Database error'));

      await expect(controller.getApplicationInterviews(mockSession, mockApplicationId)).rejects.toThrow(
        'Database error',
      );
    });
  });

  // -------------------------------------------------------------------------
  // createInterview
  // -------------------------------------------------------------------------
  describe('createInterview', () => {
    const validDto: CreateInterviewDto = {
      type: 'TECHNICAL',
      scheduledAt: '2026-07-20T14:00:00.000Z',
      timezone: 'America/New_York',
      location: '123 Main St',
      notes: 'Bring portfolio',
    };

    it('should call service.createInterview with correct arguments', async () => {
      const mockInterview = makeMockInterview();
      mockService.createInterview.mockResolvedValue(mockInterview);

      const result = await controller.createInterview(mockSession, mockApplicationId, validDto);

      expect(mockService.createInterview).toHaveBeenCalledWith(mockUserId, mockApplicationId, validDto);
      expect(result).toEqual(mockInterview);
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.createInterview.mockRejectedValue(new Error('Application not found'));

      await expect(controller.createInterview(mockSession, 'non-existent-app', validDto)).rejects.toThrow(
        'Application not found',
      );
    });

    it('should handle a minimal DTO with only required fields', async () => {
      const minimalDto: CreateInterviewDto = {
        type: 'PHONE',
        scheduledAt: '2026-07-21T10:00:00.000Z',
        timezone: 'UTC',
      };

      const minimalInterview = makeMockInterview({
        id: 'interview-cuid-03',
        type: 'PHONE',
        timezone: 'UTC',
        location: null,
        notes: null,
      });

      mockService.createInterview.mockResolvedValue(minimalInterview);

      const result = await controller.createInterview(mockSession, mockApplicationId, minimalDto);

      expect(mockService.createInterview).toHaveBeenCalledWith(mockUserId, mockApplicationId, minimalDto);
      expect(result.location).toBeNull();
      expect(result.notes).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // updateInterview
  // -------------------------------------------------------------------------
  describe('updateInterview', () => {
    const mockInterviewId = 'interview-cuid-01';

    const validDto: UpdateInterviewDto = {
      type: 'FINAL',
      location: '456 New Address',
    };

    it('should call service.updateInterview with correct arguments', async () => {
      const updatedInterview = makeMockInterview({
        type: 'FINAL',
        location: '456 New Address',
      });
      mockService.updateInterview.mockResolvedValue(updatedInterview);

      const result = await controller.updateInterview(mockSession, mockApplicationId, mockInterviewId, validDto);

      expect(mockService.updateInterview).toHaveBeenCalledWith(
        mockUserId,
        mockApplicationId,
        mockInterviewId,
        validDto,
      );
      expect(result).toEqual(updatedInterview);
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.updateInterview.mockRejectedValue(new Error('Interview not found'));

      await expect(
        controller.updateInterview(mockSession, mockApplicationId, 'non-existent-interview', validDto),
      ).rejects.toThrow('Interview not found');
    });

    it('should handle partial update with a single field', async () => {
      const partialDto: UpdateInterviewDto = { notes: 'Rescheduled' };
      const partialInterview = makeMockInterview({ notes: 'Rescheduled' });
      mockService.updateInterview.mockResolvedValue(partialInterview);

      const result = await controller.updateInterview(mockSession, mockApplicationId, mockInterviewId, partialDto);

      expect(mockService.updateInterview).toHaveBeenCalledWith(
        mockUserId,
        mockApplicationId,
        mockInterviewId,
        partialDto,
      );
      expect(result.notes).toBe('Rescheduled');
    });
  });

  // -------------------------------------------------------------------------
  // getUserInterviews
  // -------------------------------------------------------------------------
  describe('getUserInterviews', () => {
    const rangeQuery: GetUserInterviewsDto = {
      from: '2026-07-01T00:00:00',
      to: '2026-07-31T23:59:59',
      timezone: 'America/New_York',
    };

    it('should return interviews for the authenticated user', async () => {
      const mockInterviews = [makeMockInterview(), makeMockInterview({ id: 'interview-cuid-02', type: 'HR' })];
      mockService.getUserInterviews.mockResolvedValue(mockInterviews);

      const result = await controller.getUserInterviews(mockSession, rangeQuery);

      expect(mockService.getUserInterviews).toHaveBeenCalledWith(mockUserId, rangeQuery);
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no interviews match', async () => {
      mockService.getUserInterviews.mockResolvedValue([]);

      const result = await controller.getUserInterviews(mockSession, rangeQuery);

      expect(result).toEqual([]);
    });

    it('should propagate errors from the service', async () => {
      mockService.getUserInterviews.mockRejectedValue(new Error('Database error'));

      await expect(controller.getUserInterviews(mockSession, rangeQuery)).rejects.toThrow('Database error');
    });

    it('should pass query params with UTC values', async () => {
      const utcQuery: GetUserInterviewsDto = {
        from: '2026-07-01T00:00:00.000Z',
        to: '2026-07-31T23:59:59.000Z',
        timezone: 'UTC',
      };
      mockService.getUserInterviews.mockResolvedValue([]);

      await controller.getUserInterviews(mockSession, utcQuery);

      expect(mockService.getUserInterviews).toHaveBeenCalledWith(mockUserId, utcQuery);
    });
  });

  // -------------------------------------------------------------------------
  // getUpcomingInterviews
  // -------------------------------------------------------------------------
  describe('getUpcomingInterviews', () => {
    const upcomingQuery: GetUpcomingInterviewsDto = {
      from: '2026-07-01T00:00:00',
      timezone: 'America/New_York',
      top: 10,
    };

    it('should return nearest upcoming interviews', async () => {
      const mockInterviews = [makeMockInterview(), makeMockInterview({ id: 'interview-cuid-02', type: 'HR' })];
      mockService.getUpcomingInterviews.mockResolvedValue(mockInterviews);

      const result = await controller.getUpcomingInterviews(mockSession, upcomingQuery);

      expect(mockService.getUpcomingInterviews).toHaveBeenCalledWith(mockUserId, upcomingQuery);
      expect(result).toEqual(mockInterviews);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no interviews match', async () => {
      mockService.getUpcomingInterviews.mockResolvedValue([]);

      const result = await controller.getUpcomingInterviews(mockSession, upcomingQuery);

      expect(result).toEqual([]);
    });

    it('should propagate errors from the service', async () => {
      mockService.getUpcomingInterviews.mockRejectedValue(new Error('Database error'));

      await expect(controller.getUpcomingInterviews(mockSession, upcomingQuery)).rejects.toThrow('Database error');
    });

    it('should pass query params with UTC from value', async () => {
      const utcQuery: GetUpcomingInterviewsDto = {
        from: '2026-07-01T00:00:00.000Z',
        timezone: 'UTC',
        top: 10,
      };
      mockService.getUpcomingInterviews.mockResolvedValue([]);

      await controller.getUpcomingInterviews(mockSession, utcQuery);

      expect(mockService.getUpcomingInterviews).toHaveBeenCalledWith(mockUserId, utcQuery);
    });

    it('should pass top parameter to the service', async () => {
      const queryWithTop: GetUpcomingInterviewsDto = {
        from: '2026-07-01T00:00:00',
        timezone: 'America/New_York',
        top: 5,
      };
      mockService.getUpcomingInterviews.mockResolvedValue([]);

      await controller.getUpcomingInterviews(mockSession, queryWithTop);

      expect(mockService.getUpcomingInterviews).toHaveBeenCalledWith(mockUserId, queryWithTop);
    });
  });

  // -------------------------------------------------------------------------
  // deleteInterview
  // -------------------------------------------------------------------------
  describe('deleteInterview', () => {
    const mockInterviewId = 'interview-cuid-01';

    it('should call service.deleteInterview with correct arguments', async () => {
      mockService.deleteInterview.mockResolvedValue(undefined);

      const result = await controller.deleteInterview(mockSession, mockApplicationId, mockInterviewId);

      expect(mockService.deleteInterview).toHaveBeenCalledWith(mockUserId, mockApplicationId, mockInterviewId);
      expect(result).toBeUndefined();
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.deleteInterview.mockRejectedValue(new Error('Interview not found'));

      await expect(
        controller.deleteInterview(mockSession, mockApplicationId, 'non-existent-interview'),
      ).rejects.toThrow('Interview not found');
    });

    it('should propagate errors for unauthorized access', async () => {
      mockService.deleteInterview.mockRejectedValue(new Error('Interview not found'));

      const otherSession = { user: { id: 'other-user' } } as UserSession;
      await expect(controller.deleteInterview(otherSession, mockApplicationId, mockInterviewId)).rejects.toThrow(
        'Interview not found',
      );
    });
  });
});
