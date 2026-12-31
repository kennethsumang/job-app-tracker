import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { SkillsController } from './skills.controller';
import type { ApplicantSkill } from './skills.service';
import { SkillsService } from './skills.service';

describe('SkillsController', () => {
  let controller: SkillsController;
  let service: SkillsService;

  const session = { user: { id: 'user-1' } } as UserSession;
  const now = new Date('2026-12-31T10:00:00.000Z');

  const mockSkills: ApplicantSkill[] = [
    {
      id: 'skill-1',
      name: 'TypeScript',
      category: 'Languages',
      proficiency: 'ADVANCED',
      sortOrder: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SkillsController],
      providers: [
        {
          provide: SkillsService,
          useValue: {
            list: jest.fn().mockResolvedValue(mockSkills),
            sync: jest.fn().mockResolvedValue(mockSkills),
          },
        },
      ],
    }).compile();

    controller = module.get<SkillsController>(SkillsController);
    service = module.get<SkillsService>(SkillsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates list to skillsService.list with session.user.id', async () => {
    const result = await controller.list(session);
    expect(result).toEqual(mockSkills);
    expect(service.list).toHaveBeenCalledWith('user-1');
  });

  it('delegates sync to skillsService.sync with session.user.id and dto', async () => {
    const dto = { items: [{ name: 'TypeScript', category: 'Languages', proficiency: 'ADVANCED' as const }] };
    const result = await controller.sync(session, dto);
    expect(result).toEqual(mockSkills);
    expect(service.sync).toHaveBeenCalledWith('user-1', dto);
  });
});
