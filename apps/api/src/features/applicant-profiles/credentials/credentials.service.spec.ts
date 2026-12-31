import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../../db/drizzle.service';
import { ApplicantProfilesService } from '../applicant-profiles.service';
import type { ApplicantCredential } from './credentials.service';
import { CredentialsService } from './credentials.service';

describe('CredentialsService', () => {
  let service: CredentialsService;

  const now = new Date('2026-12-26T00:00:00.000Z');

  const mockCredential: ApplicantCredential = {
    id: 'cred-1',
    type: 'CERTIFICATION',
    name: 'AWS Solutions Architect',
    issuingOrganization: 'Amazon Web Services',
    credentialId: 'AWS-SAA-123',
    credentialUrl: 'https://www.credly.com/badges/example',
    issuedAt: '2024-03-15',
    expiresAt: '2027-03-15',
    doesNotExpire: false,
    sortOrder: 0,
    metadata: { tier: 'Associate' },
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
        CredentialsService,
        { provide: DrizzleService, useValue: { db: mockDb } },
        { provide: ApplicantProfilesService, useValue: mockProfilesService },
      ],
    }).compile();

    service = module.get<CredentialsService>(CredentialsService);
  });

  describe('list', () => {
    it('returns credentials for the authenticated user profile', async () => {
      mockDb.orderBy.mockResolvedValueOnce([mockCredential]);

      const result = await service.list('user-1');

      expect(mockProfilesService.getProfile).toHaveBeenCalledWith('user-1');
      expect(result).toEqual([mockCredential]);
    });
  });

  describe('sync', () => {
    it('rejects duplicate ids before opening a transaction', async () => {
      await expect(
        service.sync('user-1', {
          items: [
            { id: 'cred-1', type: 'CERTIFICATION', name: 'Cert A', issuingOrganization: 'Org A' },
            { id: 'cred-1', type: 'LICENSE', name: 'Lic B', issuingOrganization: 'Org B' },
          ],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.transaction).not.toHaveBeenCalled();
    });

    it('rejects expiresAt before issuedAt and doesNotExpire=true with expiresAt', async () => {
      await expect(
        service.sync('user-1', {
          items: [
            {
              type: 'CERTIFICATION',
              name: 'Cert',
              issuingOrganization: 'Org',
              issuedAt: '2025-01-01',
              expiresAt: '2024-01-01',
            },
          ],
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.sync('user-1', {
          items: [
            {
              type: 'LICENSE',
              name: 'License',
              issuingOrganization: 'Org',
              issuedAt: '2024-01-01',
              expiresAt: '2027-01-01',
              doesNotExpire: true,
            },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects an id not owned by the authenticated user profile', async () => {
      mockTx.where.mockResolvedValueOnce([{ id: 'cred-owned' }]);

      await expect(
        service.sync('user-1', {
          items: [{ id: 'cred-other-user', type: 'CERTIFICATION', name: 'Cert', issuingOrganization: 'Org' }],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTx.update).not.toHaveBeenCalled();
      expect(mockTx.delete).not.toHaveBeenCalled();
    });

    it('atomically deletes omitted rows, updates existing rows, inserts new rows, and returns the list', async () => {
      mockTx.where
        .mockResolvedValueOnce([{ id: 'cred-1' }, { id: 'cred-removed' }])
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined)
        .mockReturnValueOnce(mockTx);
      mockTx.orderBy.mockResolvedValueOnce([mockCredential]);

      const result = await service.sync('user-1', {
        items: [
          {
            id: 'cred-1',
            type: 'CERTIFICATION',
            name: 'AWS Solutions Architect',
            issuingOrganization: 'Amazon Web Services',
            metadata: { ' tier ': ' Associate ' },
          },
          {
            type: 'LICENSE',
            name: 'PRC License',
            issuingOrganization: 'PRC',
            doesNotExpire: true,
          },
        ],
      });

      expect(mockDb.transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.delete).toHaveBeenCalledTimes(1);
      expect(mockTx.update).toHaveBeenCalledTimes(1);
      expect(mockTx.set).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'CERTIFICATION',
          name: 'AWS Solutions Architect',
          issuingOrganization: 'Amazon Web Services',
          sortOrder: 0,
          metadata: { tier: 'Associate' },
          updatedAt: expect.any(Date),
        }),
      );
      expect(mockTx.insert).toHaveBeenCalledTimes(1);
      expect(mockTx.values).toHaveBeenCalledWith(
        expect.objectContaining({
          profileId: 'profile-1',
          type: 'LICENSE',
          name: 'PRC License',
          sortOrder: 1,
        }),
      );
      expect(result).toEqual([mockCredential]);
    });
  });
});
