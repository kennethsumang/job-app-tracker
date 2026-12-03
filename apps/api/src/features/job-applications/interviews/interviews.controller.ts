import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { CreateInterviewDto } from '../dto/create-interview.dto';
import { GetUpcomingInterviewsDto } from '../dto/get-upcoming-interviews.dto';
import { GetUserInterviewsDto } from '../dto/get-user-interviews.dto';
import { UpdateInterviewDto } from '../dto/update-interview.dto';
import { InterviewResponse } from '../responses/interview.response';
import type { JobApplicationInterview } from '../types';
import { InterviewsService } from './interviews.service';

@Controller({ version: '1' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class InterviewsController {
  constructor(private readonly service: InterviewsService) {}

  @Get('interviews')
  @ApiOperation({ summary: 'Get interviews for the authenticated user filtered by date range' })
  @ApiQuery({
    name: 'from',
    required: true,
    description: 'Start datetime (ISO 8601) in the specified timezone',
    example: '2026-07-01T00:00:00',
  })
  @ApiQuery({
    name: 'to',
    required: true,
    description: 'End datetime (ISO 8601) in the specified timezone',
    example: '2026-07-31T23:59:59',
  })
  @ApiQuery({ name: 'timezone', required: true, description: 'IANA timezone name', example: 'America/New_York' })
  @ApiResponse({
    status: 200,
    description: 'Interviews returned ordered by scheduledAt ascending.',
    type: InterviewResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getUserInterviews(
    @Session() session: UserSession,
    @Query() query: GetUserInterviewsDto,
  ): Promise<JobApplicationInterview[]> {
    return this.service.getUserInterviews(session.user.id, query);
  }

  @Get('interviews/upcoming')
  @ApiOperation({ summary: 'Get the nearest upcoming interviews for the authenticated user' })
  @ApiQuery({
    name: 'from',
    required: true,
    description: 'Start datetime (ISO 8601) in the specified timezone',
    example: '2026-07-01T00:00:00',
  })
  @ApiQuery({ name: 'timezone', required: true, description: 'IANA timezone name', example: 'America/New_York' })
  @ApiQuery({ name: 'top', required: true, description: 'Maximum number of interviews to return', example: 5 })
  @ApiResponse({
    status: 200,
    description: 'Nearest interviews returned ordered by scheduledAt ascending.',
    type: InterviewResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getUpcomingInterviews(
    @Session() session: UserSession,
    @Query() query: GetUpcomingInterviewsDto,
  ): Promise<JobApplicationInterview[]> {
    return this.service.getUpcomingInterviews(session.user.id, query);
  }

  @Get('applications/:id/interviews')
  @ApiOperation({ summary: 'Get all interviews for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({
    status: 200,
    description: 'Interviews returned.',
    type: InterviewResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async getApplicationInterviews(
    @Session() session: UserSession,
    @Param('id') id: string,
  ): Promise<JobApplicationInterview[]> {
    return this.service.getApplicationInterviews(session.user.id, id);
  }

  @Post('applications/:id/interviews')
  @ApiOperation({ summary: 'Create an interview for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 201, description: 'Interview created.', type: InterviewResponse })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async createInterview(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: CreateInterviewDto,
  ): Promise<JobApplicationInterview> {
    return this.service.createInterview(session.user.id, id, dto);
  }

  @Patch('applications/:id/interviews/:interviewId')
  @ApiOperation({ summary: 'Update an interview for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiParam({ name: 'interviewId', description: 'Interview ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Interview updated.', type: InterviewResponse })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Interview not found or does not belong to the user.' })
  async updateInterview(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Param('interviewId') interviewId: string,
    @Body() dto: UpdateInterviewDto,
  ): Promise<JobApplicationInterview> {
    return this.service.updateInterview(session.user.id, id, interviewId, dto);
  }

  @Delete('applications/:id/interviews/:interviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an interview for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiParam({ name: 'interviewId', description: 'Interview ID (cuid2)' })
  @ApiResponse({ status: 204, description: 'Interview deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Interview not found or does not belong to the user.' })
  async deleteInterview(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Param('interviewId') interviewId: string,
  ): Promise<void> {
    return this.service.deleteInterview(session.user.id, id, interviewId);
  }
}
