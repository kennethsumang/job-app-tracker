import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../db/drizzle.service';
import type { ApplicantProfile } from './applicant-profiles.service';
import { ApplicantProfilesService } from './applicant-profiles.service';

describe('ApplicantProfilesService', () => {
  let service: ApplicantProfilesService;

  const now = new Date('2026-12-25T12:00:00.000Z');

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

  function makeMockDb() {
    return {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      onConflictDoNothing: jest.fn().mockResolvedValue(undefined),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis(),
    };
  }

  let mockDb: ReturnType<typeof makeMockDb>;

  beforeEach(async () => {
    mockDb = makeMockDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicantProfilesService,
        {
          provide: DrizzleService,
          useValue: { db: mockDb },
        },
      ],
    }).compile();

    service = module.get<ApplicantProfilesService>(ApplicantProfilesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('returns the existing profile without inserting', async () => {
      mockDb.where.mockResolvedValueOnce([emptyProfile]);

      const result = await service.getProfile('user-1');

      expect(result).toEqual(emptyProfile);
      expect(mockDb.insert).not.toHaveBeenCalled();
    });

    it('auto-provisions an empty profile when missing (pre-existing user fallback)', async () => {
      mockDb.where.mockResolvedValueOnce([]).mockResolvedValueOnce([emptyProfile]);

      const result = await service.getProfile('user-legacy');

      expect(mockDb.insert).toHaveBeenCalledTimes(1);
      expect(mockDb.values).toHaveBeenCalledWith({ userId: 'user-legacy' });
      expect(mockDb.onConflictDoNothing).toHaveBeenCalledTimes(1);
      expect(result).toEqual(emptyProfile);
    });
  });

  describe('getFullProfile', () => {
    it('returns the profile along with work experiences, educations, and credentials', async () => {
      const workExperiences = [
        {
          id: 'we-1',
          companyName: 'Acme Corp',
          jobTitle: 'Engineer',
          employmentType: null,
          workplaceType: null,
          location: null,
          startDate: '2024-01-01',
          endDate: null,
          isCurrent: true,
          summary: null,
          highlights: [],
          sortOrder: 0,
          metadata: {},
          createdAt: now,
          updatedAt: now,
        },
      ];
      const educations = [
        {
          id: 'edu-1',
          institution: 'State University',
          program: 'BS Computer Science',
          location: null,
          startDate: '2018-06-01',
          endDate: '2022-05-01',
          isCurrent: false,
          achievements: null,
          highlights: [],
          sortOrder: 0,
          metadata: {},
          createdAt: now,
          updatedAt: now,
        },
      ];
      const credentials = [
        {
          id: 'cred-1',
          type: 'CERTIFICATION' as const,
          name: 'AWS Solutions Architect',
          issuingOrganization: 'Amazon Web Services',
          credentialId: null,
          credentialUrl: null,
          issuedAt: '2025-01-01',
          expiresAt: null,
          doesNotExpire: true,
          sortOrder: 0,
          metadata: {},
          createdAt: now,
          updatedAt: now,
        },
      ];
      const skills = [
        {
          id: 'skill-1',
          name: 'TypeScript',
          category: 'Languages',
          proficiency: 'ADVANCED' as const,
          sortOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
      ];

      // 1st where() is from getProfile(), next 4 are chained into orderBy()
      mockDb.where
        .mockResolvedValueOnce([emptyProfile])
        .mockReturnValueOnce(mockDb)
        .mockReturnValueOnce(mockDb)
        .mockReturnValueOnce(mockDb)
        .mockReturnValueOnce(mockDb);
      mockDb.orderBy
        .mockResolvedValueOnce(workExperiences)
        .mockResolvedValueOnce(educations)
        .mockResolvedValueOnce(credentials)
        .mockResolvedValueOnce(skills);

      const result = await service.getFullProfile('user-1');

      expect(result).toEqual({
        ...emptyProfile,
        workExperiences,
        educations,
        credentials,
        skills,
      });
      expect(mockDb.orderBy).toHaveBeenCalledTimes(4);
    });
  });

  describe('updateProfile', () => {
    it('returns the current profile unchanged when DTO has no defined fields', async () => {
      mockDb.where.mockResolvedValueOnce([emptyProfile]);

      const result = await service.updateProfile('user-1', {});

      expect(result).toEqual(emptyProfile);
      expect(mockDb.update).not.toHaveBeenCalled();
    });

    it('updates provided fields including explicit nulls and returns the updated profile', async () => {
      const updatedProfile: ApplicantProfile = {
        ...emptyProfile,
        fullName: 'Jane Doe',
        email: null,
        links: [{ label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' }],
        customFields: [{ label: 'Work Auth', value: 'Authorized' }],
      };

      // 1st where() is from getProfile() existence check; 2nd is from update().set().where().returning()
      mockDb.where.mockResolvedValueOnce([emptyProfile]).mockReturnValueOnce(mockDb);
      mockDb.returning.mockResolvedValueOnce([updatedProfile]);

      const result = await service.updateProfile('user-1', {
        fullName: 'Jane Doe',
        email: null,
        links: [{ label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' }],
        customFields: [{ label: 'Work Auth', value: 'Authorized' }],
      });

      expect(mockDb.update).toHaveBeenCalledTimes(1);
      expect(mockDb.set).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'Jane Doe',
          email: null,
          links: [{ label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' }],
          customFields: [{ label: 'Work Auth', value: 'Authorized' }],
          updatedAt: expect.any(Date),
        }),
      );
      expect(result).toEqual(updatedProfile);
    });
  });

  describe('resetProfile', () => {
    it('resets all mutable fields to default empty values and returns the reset profile', async () => {
      const populatedProfile: ApplicantProfile = {
        ...emptyProfile,
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        links: [{ label: 'GitHub', url: 'https://github.com/janedoe' }],
      };

      mockDb.where.mockResolvedValueOnce([populatedProfile]).mockReturnValueOnce(mockDb);
      mockDb.returning.mockResolvedValueOnce([emptyProfile]);

      const result = await service.resetProfile('user-1');

      expect(mockDb.update).toHaveBeenCalledTimes(1);
      expect(mockDb.set).toHaveBeenCalledWith({
        fullName: null,
        headline: null,
        summary: null,
        email: null,
        phone: null,
        location: null,
        links: [],
        customFields: [],
        updatedAt: expect.any(Date),
      });
      expect(result).toEqual(emptyProfile);
    });
  });
});
