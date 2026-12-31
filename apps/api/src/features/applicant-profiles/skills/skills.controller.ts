import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { SyncSkillsDto } from './dto/sync-skills.dto';
import { SkillResponse } from './responses/skill.response';
import type { ApplicantSkill } from './skills.service';
import { SkillsService } from './skills.service';

@ApiTags('Applicant Skills')
@Controller({ version: '1', path: 'applicant-profiles/me/skills' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({
    summary: 'List skills for the authenticated user applicant profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Skills returned ordered by sortOrder ascending, then createdAt ascending.',
    type: SkillResponse,
    isArray: true,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async list(@Session() session: UserSession): Promise<ApplicantSkill[]> {
    return this.skillsService.list(session.user.id);
  }

  @Put()
  @ApiOperation({
    summary: 'Atomically sync skills for the authenticated user applicant profile',
    description:
      'Replaces the skills list in a single transaction: existing items with a valid id are updated ' +
      '(preserving their id), items without an id are created, and omitted existing items are deleted.',
  })
  @ApiResponse({
    status: 200,
    description: 'Synchronized skills returned.',
    type: SkillResponse,
    isArray: true,
  })
  @ApiResponse({ status: 400, description: 'Validation failed or invalid/duplicate skill id or name.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async sync(@Session() session: UserSession, @Body() dto: SyncSkillsDto): Promise<ApplicantSkill[]> {
    return this.skillsService.sync(session.user.id, dto);
  }
}
