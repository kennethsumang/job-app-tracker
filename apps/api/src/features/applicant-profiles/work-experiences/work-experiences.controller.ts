import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { SyncWorkExperiencesDto } from './dto/sync-work-experiences.dto';
import { WorkExperienceResponse } from './responses/work-experience.response';
import type { ApplicantWorkExperience } from './work-experiences.service';
import { WorkExperiencesService } from './work-experiences.service';

@ApiTags('Applicant Work Experiences')
@Controller({ version: '1', path: 'applicant-profiles/me/work-experiences' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class WorkExperiencesController {
  constructor(private readonly workExperiencesService: WorkExperiencesService) {}

  @Get()
  @ApiOperation({ summary: 'List work experiences for the authenticated user applicant profile' })
  @ApiResponse({
    status: 200,
    description: 'Work experiences returned ordered by sortOrder ascending, then startDate descending.',
    type: WorkExperienceResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async list(@Session() session: UserSession): Promise<ApplicantWorkExperience[]> {
    return this.workExperiencesService.list(session.user.id);
  }

  @Put()
  @ApiOperation({
    summary: 'Atomically sync work experiences for the authenticated user applicant profile',
    description:
      'Replaces the work experiences list in a single transaction: existing items with a valid id are updated ' +
      '(preserving their id), items without an id are created, and omitted existing items are deleted.',
  })
  @ApiResponse({
    status: 200,
    description: 'Synchronized work experiences returned.',
    type: WorkExperienceResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation failed or invalid/duplicate work experience id.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sync(@Session() session: UserSession, @Body() dto: SyncWorkExperiencesDto): Promise<ApplicantWorkExperience[]> {
    return this.workExperiencesService.sync(session.user.id, dto);
  }
}
