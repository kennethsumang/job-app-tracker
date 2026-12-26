import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { ApplicantProfile, FullApplicantProfile } from './applicant-profiles.service';
import { ApplicantProfilesService } from './applicant-profiles.service';
import { UpdateApplicantProfileDto } from './dto/update-applicant-profile.dto';
import { ApplicantProfileResponse, FullApplicantProfileResponse } from './responses/applicant-profile.response';

@ApiTags('Applicant Profiles')
@Controller({ version: '1', path: 'applicant-profiles' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class ApplicantProfilesController {
  constructor(private readonly applicantProfilesService: ApplicantProfilesService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated user applicant profile' })
  @ApiResponse({ status: 200, description: 'Applicant profile returned.', type: ApplicantProfileResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getMyProfile(@Session() session: UserSession): Promise<ApplicantProfile> {
    return this.applicantProfilesService.getProfile(session.user.id);
  }

  @Get('me/full')
  @ApiOperation({
    summary:
      'Get the authenticated user full applicant profile including work experiences, educations, and credentials',
  })
  @ApiResponse({ status: 200, description: 'Full applicant profile returned.', type: FullApplicantProfileResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getMyFullProfile(@Session() session: UserSession): Promise<FullApplicantProfile> {
    return this.applicantProfilesService.getFullProfile(session.user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the authenticated user applicant profile (partial update)' })
  @ApiResponse({
    status: 200,
    description: 'Applicant profile updated successfully.',
    type: ApplicantProfileResponse,
  })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async updateMyProfile(
    @Session() session: UserSession,
    @Body() dto: UpdateApplicantProfileDto,
  ): Promise<ApplicantProfile> {
    return this.applicantProfilesService.updateProfile(session.user.id, dto);
  }

  @Post('me/reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset the authenticated user applicant profile to empty default values' })
  @ApiResponse({
    status: 200,
    description: 'Applicant profile reset to default empty values.',
    type: ApplicantProfileResponse,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async resetMyProfile(@Session() session: UserSession): Promise<ApplicantProfile> {
    return this.applicantProfilesService.resetProfile(session.user.id);
  }
}
