import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ApplicantProfilesController } from './applicant-profiles.controller';
import type { ApplicantProfile, FullApplicantProfile } from './applicant-profiles.service';
import { ApplicantProfilesService } from './applicant-profiles.service';

describe('ApplicantProfilesController', () => {
  let controller: ApplicantProfilesController;
  let service: ApplicantProfilesService;

  const session = { user: { id: 'user-1' } } as UserSession;
  const now = new Date('2026-12-25T12:00:00.000Z');

  const mockProfile: ApplicantProfile = {
    id: 'profile-1',
    fullName: 'Jane Doe',
    headline: 'Software Engineer',
    summary: null,
    email: 'jane@example.com',
    phone: '+63 917 123 4567',
    location: 'Manila, Philippines',
    links: [{ label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' }],
    customFields: [{ label: 'Notice Period', value: '30 days' }],
    createdAt: now,
    updatedAt: now,
  };

  const mockFullProfile: FullApplicantProfile = {
    ...mockProfile,
    workExperiences: [],
    educations: [],
    credentials: [],
    skills: [],
  };

  const emptyProfile: ApplicantProfile = {
    id: 'profile-1',
    fullName: null,
    headline: null,
    summary: null,
    email: null,
    phone: null,
    location: null,
    links: [],
    customFields: [],
    createdAt: now,
    updatedAt: now,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApplicantProfilesController],
      providers: [
        {
          provide: ApplicantProfilesService,
          useValue: {
            getProfile: jest.fn().mockResolvedValue(mockProfile),
            getFullProfile: jest.fn().mockResolvedValue(mockFullProfile),
            updateProfile: jest.fn().mockResolvedValue(mockProfile),
            resetProfile: jest.fn().mockResolvedValue(emptyProfile),
          },
        },
      ],
    }).compile();

    controller = module.get<ApplicantProfilesController>(ApplicantProfilesController);
    service = module.get<ApplicantProfilesService>(ApplicantProfilesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMyProfile', () => {
    it('delegates to service.getProfile with session.user.id', async () => {
      const result = await controller.getMyProfile(session);
      expect(result).toEqual(mockProfile);
      expect(service.getProfile).toHaveBeenCalledWith('user-1');
    });
  });

  describe('getMyFullProfile', () => {
    it('delegates to service.getFullProfile with session.user.id', async () => {
      const result = await controller.getMyFullProfile(session);
      expect(result).toEqual(mockFullProfile);
      expect(service.getFullProfile).toHaveBeenCalledWith('user-1');
    });
  });

  describe('updateMyProfile', () => {
    it('delegates to service.updateProfile with session.user.id and dto', async () => {
      const dto = { fullName: 'Jane Doe', headline: 'Software Engineer' };
      const result = await controller.updateMyProfile(session, dto);
      expect(result).toEqual(mockProfile);
      expect(service.updateProfile).toHaveBeenCalledWith('user-1', dto);
    });
  });

  describe('resetMyProfile', () => {
    it('delegates to service.resetProfile with session.user.id', async () => {
      const result = await controller.resetMyProfile(session);
      expect(result).toEqual(emptyProfile);
      expect(service.resetProfile).toHaveBeenCalledWith('user-1');
    });
  });
});
