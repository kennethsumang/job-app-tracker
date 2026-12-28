import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { and, count, desc, eq } from 'drizzle-orm';
import { DrizzleService } from '../../db/drizzle.service';
import { resumeTemplates, type SerializedResumeTemplateContent } from '../../db/schema';
import type { CreateResumeTemplateDto, ResumePageSize } from './dto/create-resume-template.dto';
import type { RateResumeTemplateDto } from './dto/rate-resume-template.dto';
import type { UpdateResumeTemplateDto } from './dto/update-resume-template.dto';
import { type ResumeRatingResult, ResumeRatingService } from './resume-rating.service';

export const MAX_TEMPLATES_PER_USER = 25;

export interface ResumeTemplateSummary {
  id: string;
  name: string;
  pageSize: ResumePageSize;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResumeTemplate extends ResumeTemplateSummary {
  content: SerializedResumeTemplateContent;
}

const TEMPLATE_SUMMARY_SELECT = {
  id: resumeTemplates.id,
  name: resumeTemplates.name,
  pageSize: resumeTemplates.pageSize,
  createdAt: resumeTemplates.createdAt,
  updatedAt: resumeTemplates.updatedAt,
} as const;

const TEMPLATE_FULL_SELECT = {
  ...TEMPLATE_SUMMARY_SELECT,
  content: resumeTemplates.content,
} as const;

@Injectable()
export class ResumeTemplatesService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly resumeRatingService: ResumeRatingService,
  ) {}

  async listTemplates(userId: string): Promise<ResumeTemplateSummary[]> {
    return this.drizzle.db
      .select(TEMPLATE_SUMMARY_SELECT)
      .from(resumeTemplates)
      .where(eq(resumeTemplates.userId, userId))
      .orderBy(desc(resumeTemplates.updatedAt), desc(resumeTemplates.createdAt));
  }

  async getTemplate(userId: string, id: string): Promise<ResumeTemplate> {
    const [template] = await this.drizzle.db
      .select(TEMPLATE_FULL_SELECT)
      .from(resumeTemplates)
      .where(and(eq(resumeTemplates.id, id), eq(resumeTemplates.userId, userId)));

    if (!template) {
      throw new NotFoundException('Resume template not found');
    }

    return template;
  }

  async createTemplate(userId: string, dto: CreateResumeTemplateDto): Promise<ResumeTemplate> {
    const [{ total }] = await this.drizzle.db
      .select({ total: count() })
      .from(resumeTemplates)
      .where(eq(resumeTemplates.userId, userId));

    if (total >= MAX_TEMPLATES_PER_USER) {
      throw new BadRequestException(`You can save at most ${MAX_TEMPLATES_PER_USER} resume templates`);
    }

    const [created] = await this.drizzle.db
      .insert(resumeTemplates)
      .values({
        userId,
        name: dto.name,
        pageSize: dto.pageSize ?? 'A4',
        content: dto.content,
      })
      .returning(TEMPLATE_FULL_SELECT);

    return created;
  }

  async updateTemplate(userId: string, id: string, dto: UpdateResumeTemplateDto): Promise<ResumeTemplate> {
    const updateValues: Partial<{
      name: string;
      pageSize: ResumePageSize;
      content: SerializedResumeTemplateContent;
    }> = {};

    if (dto.name !== undefined) updateValues.name = dto.name;
    if (dto.pageSize !== undefined) updateValues.pageSize = dto.pageSize;
    if (dto.content !== undefined) updateValues.content = dto.content;

    if (Object.keys(updateValues).length === 0) {
      return this.getTemplate(userId, id);
    }

    const [updated] = await this.drizzle.db
      .update(resumeTemplates)
      .set({
        ...updateValues,
        updatedAt: new Date(),
      })
      .where(and(eq(resumeTemplates.id, id), eq(resumeTemplates.userId, userId)))
      .returning(TEMPLATE_FULL_SELECT);

    if (!updated) {
      throw new NotFoundException('Resume template not found');
    }

    return updated;
  }

  async deleteTemplate(userId: string, id: string): Promise<void> {
    const deleted = await this.drizzle.db
      .delete(resumeTemplates)
      .where(and(eq(resumeTemplates.id, id), eq(resumeTemplates.userId, userId)))
      .returning({ id: resumeTemplates.id });

    if (deleted.length === 0) {
      throw new NotFoundException('Resume template not found');
    }
  }

  async rateTemplate(dto: RateResumeTemplateDto): Promise<ResumeRatingResult> {
    return this.resumeRatingService.rateResume(dto.text, dto.title);
  }
}
