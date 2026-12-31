import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { CredentialsController } from './credentials.controller';
import type { ApplicantCredential } from './credentials.service';
import { CredentialsService } from './credentials.service';

describe('CredentialsController', () => {
  let controller: CredentialsController;
  let service: CredentialsService;

  const session = { user: { id: 'user-1' } } as UserSession;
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
    metadata: {},
    createdAt: now,
    updatedAt: now,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CredentialsController],
      providers: [
        {
          provide: CredentialsService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockCredential]),
            sync: jest.fn().mockResolvedValue([mockCredential]),
          },
        },
      ],
    }).compile();

    controller = module.get<CredentialsController>(CredentialsController);
    service = module.get<CredentialsService>(CredentialsService);
  });

  it('delegates list to service.list with session.user.id', async () => {
    const result = await controller.list(session);
    expect(result).toEqual([mockCredential]);
    expect(service.list).toHaveBeenCalledWith('user-1');
  });

  it('delegates sync to service.sync with session.user.id and dto', async () => {
    const dto = {
      items: [{ type: 'CERTIFICATION' as const, name: 'AWS Solutions Architect', issuingOrganization: 'AWS' }],
    };
    const result = await controller.sync(session, dto);
    expect(result).toEqual([mockCredential]);
    expect(service.sync).toHaveBeenCalledWith('user-1', dto);
  });
});
