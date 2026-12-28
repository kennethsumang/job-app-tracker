import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ResumeTemplatesController } from './resume-templates.controller';
import { type ResumeTemplate, type ResumeTemplateSummary, ResumeTemplatesService } from './resume-templates.service';

describe('ResumeTemplatesController', () => {
  let controller: ResumeTemplatesController;
  let service: jest.Mocked<ResumeTemplatesService>;

  const session = { user: { id: 'user-1' } } as UserSession;
  const now = new Date('2026-12-27T12:00:00.000Z');
  const summary: ResumeTemplateSummary = {
    id: 'tpl-1',
    name: 'Full-Stack Resume',
    pageSize: 'A4',
    createdAt: now,
    updatedAt: now,
  };
  const template: ResumeTemplate = {
    ...summary,
    content: { root: { type: 'root', children: [] } },
  };

  beforeEach(async () => {
    const mockService = {
      listTemplates: jest.fn(),
      getTemplate: jest.fn(),
      createTemplate: jest.fn(),
      updateTemplate: jest.fn(),
      deleteTemplate: jest.fn(),
      rateTemplate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResumeTemplatesController],
      providers: [{ provide: ResumeTemplatesService, useValue: mockService }],
    }).compile();

    controller = module.get(ResumeTemplatesController);
    service = module.get(ResumeTemplatesService);
  });

  it('lists templates for the authenticated user', async () => {
    service.listTemplates.mockResolvedValueOnce([summary]);

    await expect(controller.listTemplates(session)).resolves.toEqual([summary]);
    expect(service.listTemplates).toHaveBeenCalledWith('user-1');
  });

  it('gets a single template by ID', async () => {
    service.getTemplate.mockResolvedValueOnce(template);

    await expect(controller.getTemplate(session, 'tpl-1')).resolves.toEqual(template);
    expect(service.getTemplate).toHaveBeenCalledWith('user-1', 'tpl-1');
  });

  it('creates a template', async () => {
    const dto = { name: 'Full-Stack Resume', content: template.content };
    service.createTemplate.mockResolvedValueOnce(template);

    await expect(controller.createTemplate(session, dto)).resolves.toEqual(template);
    expect(service.createTemplate).toHaveBeenCalledWith('user-1', dto);
  });

  it('updates a template', async () => {
    const dto = { name: 'Updated Resume' };
    service.updateTemplate.mockResolvedValueOnce({ ...template, name: 'Updated Resume' });

    await expect(controller.updateTemplate(session, 'tpl-1', dto)).resolves.toEqual({
      ...template,
      name: 'Updated Resume',
    });
    expect(service.updateTemplate).toHaveBeenCalledWith('user-1', 'tpl-1', dto);
  });

  it('deletes a template', async () => {
    service.deleteTemplate.mockResolvedValueOnce(undefined);

    await expect(controller.deleteTemplate(session, 'tpl-1')).resolves.toBeUndefined();
    expect(service.deleteTemplate).toHaveBeenCalledWith('user-1', 'tpl-1');
  });

  it('rates resolved resume text', async () => {
    const dto = {
      title: 'Full-Stack Resume',
      text: 'Jane Doe — Senior Software Engineer with 8 years of experience.',
    };
    const ratingResult = { rating: 8.4, feedback: 'Well structured resume.' };
    service.rateTemplate.mockResolvedValueOnce(ratingResult);

    await expect(controller.rateTemplate(dto)).resolves.toEqual(ratingResult);
    expect(service.rateTemplate).toHaveBeenCalledWith(dto);
  });
});
