import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { WorkExperiencesController } from './work-experiences.controller';
import type { ApplicantWorkExperience } from './work-experiences.service';
import { WorkExperiencesService } from './work-experiences.service';

describe('WorkExperiencesController', () => {
  let controller: WorkExperiencesController;
  let service: WorkExperiencesService;

  const session = { user: { id: 'user-1' } } as UserSession;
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
    summary: null,
    highlights: ['Built scalable APIs'],
    sortOrder: 0,
    metadata: {},
    createdAt: now,
    updatedAt: now,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkExperiencesController],
      providers: [
        {
          provide: WorkExperiencesService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockExperience]),
            sync: jest.fn().mockResolvedValue([mockExperience]),
          },
        },
      ],
    }).compile();

    controller = module.get<WorkExperiencesController>(WorkExperiencesController);
    service = module.get<WorkExperiencesService>(WorkExperiencesService);
  });

  it('delegates list to service.list with session.user.id', async () => {
    const result = await controller.list(session);
    expect(result).toEqual([mockExperience]);
    expect(service.list).toHaveBeenCalledWith('user-1');
  });

  it('delegates sync to service.sync with session.user.id and dto', async () => {
    const dto = {
      items: [{ companyName: 'Acme Corp', jobTitle: 'Senior Engineer', startDate: '2024-01-01', isCurrent: true }],
    };
    const result = await controller.sync(session, dto);
    expect(result).toEqual([mockExperience]);
    expect(service.sync).toHaveBeenCalledWith('user-1', dto);
  });
});
