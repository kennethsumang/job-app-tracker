import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { ApplicantCredential } from './credentials.service';
import { CredentialsService } from './credentials.service';
import { SyncCredentialsDto } from './dto/sync-credentials.dto';
import { CredentialResponse } from './responses/credential.response';

@ApiTags('Applicant Credentials')
@Controller({ version: '1', path: 'applicant-profiles/me/credentials' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class CredentialsController {
  constructor(private readonly credentialsService: CredentialsService) {}

  @Get()
  @ApiOperation({
    summary: 'List credentials (certifications & licenses) for the authenticated user applicant profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Credentials returned ordered by sortOrder ascending, then issuedAt descending.',
    type: CredentialResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async list(@Session() session: UserSession): Promise<ApplicantCredential[]> {
    return this.credentialsService.list(session.user.id);
  }

  @Put()
  @ApiOperation({
    summary: 'Atomically sync credentials for the authenticated user applicant profile',
    description:
      'Replaces the credentials list in a single transaction: existing items with a valid id are updated ' +
      '(preserving their id), items without an id are created, and omitted existing items are deleted.',
  })
  @ApiResponse({
    status: 200,
    description: 'Synchronized credentials returned.',
    type: CredentialResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation failed or invalid/duplicate credential id.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sync(@Session() session: UserSession, @Body() dto: SyncCredentialsDto): Promise<ApplicantCredential[]> {
    return this.credentialsService.sync(session.user.id, dto);
  }
}
