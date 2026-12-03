import { Controller, Get, Param } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { StatusChangelogResponse } from '../responses/status-changelog.response';
import { JobApplicationStatusChangelog } from '../types';
import { StatusChangelogsService } from './status-changelogs.service';

@Controller({ version: '1', path: 'applications' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class StatusChangelogsController {
  constructor(private readonly service: StatusChangelogsService) {}

  @Get(':id/status-changelogs')
  @ApiOperation({ summary: 'Get all status changelogs for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({
    status: 200,
    description: 'Status changelogs returned.',
    type: StatusChangelogResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async getApplicationStatusChangelogs(
    @Session() session: UserSession,
    @Param('id') id: string,
  ): Promise<JobApplicationStatusChangelog[]> {
    return this.service.getApplicationStatusChangelogs(session.user.id, id);
  }
}
