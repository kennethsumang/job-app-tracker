import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { CreateResumeTemplateDto } from './dto/create-resume-template.dto';
import { RateResumeTemplateDto } from './dto/rate-resume-template.dto';
import { UpdateResumeTemplateDto } from './dto/update-resume-template.dto';
import {
  RateResumeTemplateResponse,
  ResumeTemplateResponse,
  ResumeTemplateSummaryResponse,
} from './responses/resume-template.response';
import type { ResumeRatingResult } from './resume-rating.service';
import { type ResumeTemplate, type ResumeTemplateSummary, ResumeTemplatesService } from './resume-templates.service';

@ApiTags('Resume Templates')
@Controller({ version: '1', path: 'resume-templates' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class ResumeTemplatesController {
  constructor(private readonly resumeTemplatesService: ResumeTemplatesService) {}

  @Get()
  @ApiOperation({ summary: 'List all resume templates for the authenticated user (metadata only)' })
  @ApiResponse({
    status: 200,
    description: 'List of resume template summaries returned.',
    type: [ResumeTemplateSummaryResponse],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async listTemplates(@Session() session: UserSession): Promise<ResumeTemplateSummary[]> {
    return this.resumeTemplatesService.listTemplates(session.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single resume template by ID including its Lexical JSON content' })
  @ApiParam({ name: 'id', description: 'Resume template ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Resume template returned.', type: ResumeTemplateResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Resume template not found.' })
  async getTemplate(@Session() session: UserSession, @Param('id') id: string): Promise<ResumeTemplate> {
    return this.resumeTemplatesService.getTemplate(session.user.id, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new resume template (stores Lexical JSON only)' })
  @ApiResponse({ status: 201, description: 'Resume template created.', type: ResumeTemplateResponse })
  @ApiResponse({ status: 400, description: 'Validation failed or template limit reached.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async createTemplate(@Session() session: UserSession, @Body() dto: CreateResumeTemplateDto): Promise<ResumeTemplate> {
    return this.resumeTemplatesService.createTemplate(session.user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing resume template (partial update)' })
  @ApiParam({ name: 'id', description: 'Resume template ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Resume template updated.', type: ResumeTemplateResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Resume template not found.' })
  async updateTemplate(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: UpdateResumeTemplateDto,
  ): Promise<ResumeTemplate> {
    return this.resumeTemplatesService.updateTemplate(session.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Permanently delete a resume template' })
  @ApiParam({ name: 'id', description: 'Resume template ID (cuid2)' })
  @ApiResponse({ status: 204, description: 'Resume template deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Resume template not found.' })
  async deleteTemplate(@Session() session: UserSession, @Param('id') id: string): Promise<void> {
    return this.resumeTemplatesService.deleteTemplate(session.user.id, id);
  }

  @Post('rate')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @ApiOperation({ summary: 'Rate resolved plain-text resume content from 1.0 to 10.0 using the configured AI model' })
  @ApiResponse({ status: 200, description: 'Resume rating returned.', type: RateResumeTemplateResponse })
  @ApiResponse({ status: 400, description: 'Resume text is missing, too short, or exceeds maximum length.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many resume rating requests.' })
  @ApiResponse({ status: 502, description: 'LLM returned an invalid response.' })
  @ApiResponse({ status: 503, description: 'LLM service is currently unavailable.' })
  async rateTemplate(@Body() dto: RateResumeTemplateDto): Promise<ResumeRatingResult> {
    return this.resumeTemplatesService.rateTemplate(dto);
  }
}
