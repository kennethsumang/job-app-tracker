import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../db/drizzle.service';
import { ResumeRatingService } from './resume-rating.service';
import {
  MAX_TEMPLATES_PER_USER,
  type ResumeTemplate,
  type ResumeTemplateSummary,
  ResumeTemplatesService,
} from './resume-templates.service';

describe('ResumeTemplatesService', () => {
  let service: ResumeTemplatesService;

  const now = new Date('2026-12-27T12:00:00.000Z');
  const sampleContent = {
    root: {
      type: 'root',
      children: [],
      direction: null,
      format: '',
      indent: 0,
      version: 1,
    },
  };

  const sampleSummary: ResumeTemplateSummary = {
    id: 'tpl-1',
    name: 'Full-Stack Resume',
    pageSize: 'A4',
    createdAt: now,
    updatedAt: now,
  };

  const sampleTemplate: ResumeTemplate = {
    ...sampleSummary,
    content: sampleContent,
  };

  function makeMockDb() {
    return {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis(),
    };
  }

  let mockDb: ReturnType<typeof makeMockDb>;
  let mockRatingService: { rateResume: jest.Mock };

  beforeEach(async () => {
    mockDb = makeMockDb();
    mockRatingService = { rateResume: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumeTemplatesService,
        {
          provide: DrizzleService,
          useValue: { db: mockDb },
        },
        {
          provide: ResumeRatingService,
          useValue: mockRatingService,
        },
      ],
    }).compile();

    service = module.get<ResumeTemplatesService>(ResumeTemplatesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listTemplates', () => {
    it('returns template summaries for the user ordered by updatedAt desc', async () => {
      mockDb.orderBy.mockResolvedValueOnce([sampleSummary]);

      const result = await service.listTemplates('user-1');

      expect(result).toEqual([sampleSummary]);
      expect(mockDb.where).toHaveBeenCalledTimes(1);
      expect(mockDb.orderBy).toHaveBeenCalledTimes(1);
    });
  });

  describe('getTemplate', () => {
    it('returns the matching template including content', async () => {
      mockDb.where.mockResolvedValueOnce([sampleTemplate]);

      const result = await service.getTemplate('user-1', 'tpl-1');

      expect(result).toEqual(sampleTemplate);
    });

    it('throws NotFoundException when template does not exist or belongs to another user', async () => {
      mockDb.where.mockResolvedValueOnce([]);

      await expect(service.getTemplate('user-1', 'missing-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('createTemplate', () => {
    it('creates a template defaulting pageSize to A4', async () => {
      mockDb.where.mockResolvedValueOnce([{ total: 2 }]);
      mockDb.returning.mockResolvedValueOnce([sampleTemplate]);

      const result = await service.createTemplate('user-1', {
        name: 'Full-Stack Resume',
        content: sampleContent,
      });

      expect(mockDb.insert).toHaveBeenCalledTimes(1);
      expect(mockDb.values).toHaveBeenCalledWith({
        userId: 'user-1',
        name: 'Full-Stack Resume',
        pageSize: 'A4',
        content: sampleContent,
      });
      expect(result).toEqual(sampleTemplate);
    });

    it('throws BadRequestException when the user has reached the template limit', async () => {
      mockDb.where.mockResolvedValueOnce([{ total: MAX_TEMPLATES_PER_USER }]);

      await expect(
        service.createTemplate('user-1', {
          name: 'Overflow Template',
          content: sampleContent,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockDb.insert).not.toHaveBeenCalled();
    });
  });

  describe('updateTemplate', () => {
    it('returns the existing template unchanged when DTO has no defined fields', async () => {
      mockDb.where.mockResolvedValueOnce([sampleTemplate]);

      const result = await service.updateTemplate('user-1', 'tpl-1', {});

      expect(result).toEqual(sampleTemplate);
      expect(mockDb.update).not.toHaveBeenCalled();
    });

    it('updates provided fields and returns the updated template', async () => {
      const updated: ResumeTemplate = {
        ...sampleTemplate,
        name: 'Frontend Resume',
        pageSize: 'LETTER',
      };
      mockDb.returning.mockResolvedValueOnce([updated]);

      const result = await service.updateTemplate('user-1', 'tpl-1', {
        name: 'Frontend Resume',
        pageSize: 'LETTER',
      });

      expect(mockDb.update).toHaveBeenCalledTimes(1);
      expect(mockDb.set).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Frontend Resume',
          pageSize: 'LETTER',
          updatedAt: expect.any(Date),
        }),
      );
      expect(result).toEqual(updated);
    });

    it('throws NotFoundException when template to update is not found', async () => {
      mockDb.returning.mockResolvedValueOnce([]);

      await expect(service.updateTemplate('user-1', 'missing', { name: 'New Name' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteTemplate', () => {
    it('deletes the matching template', async () => {
      mockDb.returning.mockResolvedValueOnce([{ id: 'tpl-1' }]);

      await expect(service.deleteTemplate('user-1', 'tpl-1')).resolves.toBeUndefined();
      expect(mockDb.delete).toHaveBeenCalledTimes(1);
    });

    it('throws NotFoundException when template to delete is not found', async () => {
      mockDb.returning.mockResolvedValueOnce([]);

      await expect(service.deleteTemplate('user-1', 'missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('rateTemplate', () => {
    it('delegates resolved resume text rating to ResumeRatingService', async () => {
      const expected = { rating: 8.2, feedback: 'Strong experience section.' };
      const dto = {
        title: 'Full-Stack Resume',
        text: 'Jane Doe — Built scalable NestJS and React platforms.',
      };
      mockRatingService.rateResume.mockResolvedValueOnce(expected);

      const result = await service.rateTemplate(dto);

      expect(result).toEqual(expected);
      expect(mockRatingService.rateResume).toHaveBeenCalledWith(dto.text, dto.title);
    });
  });
});
