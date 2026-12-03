import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { CreateApplicationDto } from './dto/create-application.dto';
import { ListApplicationsQueryDto } from './dto/list-applications-query.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JobApplicationsService } from './job-applications.service';
import { ApplicationResponse, PaginatedApplicationsResponse } from './responses/application.response';
import type { JobApplication, ListApplicationsInput, PaginatedResponse } from './types';

@ApiTags('Applications')
@Controller({ version: '1', path: 'applications' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class JobApplicationsController {
  constructor(private readonly service: JobApplicationsService) {}

  // ---------------------------------------------------------------------------
  // Job Applications
  // ---------------------------------------------------------------------------

  @Get()
  @ApiOperation({
    summary: 'List job applications for the authenticated user',
    description:
      'Returns a paginated list of job applications with optional filtering by search term, statuses, and date range.',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of applications returned.',
    type: PaginatedApplicationsResponse,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async listApplications(
    @Session() session: UserSession,
    @Query() query: ListApplicationsQueryDto,
  ): Promise<PaginatedResponse<JobApplication>> {
    const input: ListApplicationsInput = {
      search: query.search,
      statuses: query.statuses,
      showDeleted: query.showDeleted,
      page: query.page,
      limit: query.limit,
      appliedFrom: query.appliedFrom,
      appliedTo: query.appliedTo,
      timezone: query.timezone,
    };
    return this.service.listApplications(session.user.id, input);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single job application by ID' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Application returned.', type: ApplicationResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async getApplication(@Session() session: UserSession, @Param('id') id: string): Promise<JobApplication> {
    return this.service.getApplication(session.user.id, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new job application' })
  @ApiResponse({ status: 201, description: 'Application created.', type: ApplicationResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async createApplication(@Session() session: UserSession, @Body() dto: CreateApplicationDto): Promise<JobApplication> {
    return this.service.createApplication(session.user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing job application (partial update)' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Application updated.', type: ApplicationResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async updateApplication(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
  ): Promise<JobApplication> {
    return this.service.updateApplication(session.user.id, id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Update only the status of a job application',
    description:
      'Convenience endpoint for updating the status of an application. ' +
      'When transitioning to REJECTED the rejectedAt timestamp is automatically set; ' +
      'when moving away from REJECTED it is cleared.',
  })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Status updated.', type: ApplicationResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async updateStatus(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
  ): Promise<JobApplication> {
    return this.service.updateStatus(session.user.id, id, dto.status, dto.changedAt);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a job application (sets deletedAt)' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({
    status: 200,
    description: 'Application soft-deleted (deletedAt set).',
    type: ApplicationResponse,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async softDeleteApplication(@Session() session: UserSession, @Param('id') id: string): Promise<JobApplication> {
    return this.service.softDeleteApplication(session.user.id, id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore a soft-deleted job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2) – must be currently soft-deleted' })
  @ApiResponse({
    status: 200,
    description: 'Application restored (deletedAt set to null).',
    type: ApplicationResponse,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found, does not belong to the user, or is not deleted.' })
  async restoreApplication(@Session() session: UserSession, @Param('id') id: string): Promise<JobApplication> {
    return this.service.restoreApplication(session.user.id, id);
  }

  @Delete(':id/permanent')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Permanently delete a job application and its related records' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 204, description: 'Application permanently deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async permanentDeleteApplication(@Session() session: UserSession, @Param('id') id: string): Promise<void> {
    return this.service.permanentDeleteApplication(session.user.id, id);
  }
}
