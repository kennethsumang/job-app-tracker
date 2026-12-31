import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { SyncEducationsDto } from './dto/sync-educations.dto';
import type { ApplicantEducation } from './educations.service';
import { EducationsService } from './educations.service';
import { EducationResponse } from './responses/education.response';

@ApiTags('Applicant Educations')
@Controller({ version: '1', path: 'applicant-profiles/me/educations' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class EducationsController {
  constructor(private readonly educationsService: EducationsService) {}

  @Get()
  @ApiOperation({ summary: 'List educations for the authenticated user applicant profile' })
  @ApiResponse({
    status: 200,
    description: 'Educations returned ordered by sortOrder ascending, then startDate descending.',
    type: EducationResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async list(@Session() session: UserSession): Promise<ApplicantEducation[]> {
    return this.educationsService.list(session.user.id);
  }

  @Put()
  @ApiOperation({
    summary: 'Atomically sync educations for the authenticated user applicant profile',
    description:
      'Replaces the educations list in a single transaction: existing items with a valid id are updated ' +
      '(preserving their id), items without an id are created, and omitted existing items are deleted.',
  })
  @ApiResponse({
    status: 200,
    description: 'Synchronized educations returned.',
    type: EducationResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation failed or invalid/duplicate education id.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sync(@Session() session: UserSession, @Body() dto: SyncEducationsDto): Promise<ApplicantEducation[]> {
    return this.educationsService.sync(session.user.id, dto);
  }
}
