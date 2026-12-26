import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { EducationsController } from './educations.controller';
import type { ApplicantEducation } from './educations.service';
import { EducationsService } from './educations.service';

describe('EducationsController', () => {
  let controller: EducationsController;
  let service: EducationsService;

  const session = { user: { id: 'user-1' } } as UserSession;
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
    highlights: [],
    sortOrder: 0,
    metadata: {},
    createdAt: now,
    updatedAt: now,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EducationsController],
      providers: [
        {
          provide: EducationsService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockEducation]),
            sync: jest.fn().mockResolvedValue([mockEducation]),
          },
        },
      ],
    }).compile();

    controller = module.get<EducationsController>(EducationsController);
    service = module.get<EducationsService>(EducationsService);
  });

  it('delegates list to service.list with session.user.id', async () => {
    const result = await controller.list(session);
    expect(result).toEqual([mockEducation]);
    expect(service.list).toHaveBeenCalledWith('user-1');
  });

  it('delegates sync to service.sync with session.user.id and dto', async () => {
    const dto = {
      items: [{ institution: 'University of the Philippines', program: 'B.S. in Computer Science' }],
    };
    const result = await controller.sync(session, dto);
    expect(result).toEqual([mockEducation]);
    expect(service.sync).toHaveBeenCalledWith('user-1', dto);
  });
});
