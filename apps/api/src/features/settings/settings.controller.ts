import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { SettingsResponse } from './responses/settings.response';
import type { UserSettings } from './settings.service';
import { SettingsService } from './settings.service';

@ApiTags('Settings')
@Controller({ version: '1', path: 'settings' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get the authenticated user settings' })
  @ApiResponse({ status: 200, description: 'User settings returned.', type: SettingsResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getSettings(@Session() session: UserSession): Promise<UserSettings> {
    return this.settingsService.getSettings(session.user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Update the authenticated user settings' })
  @ApiResponse({ status: 200, description: 'User settings updated successfully.', type: SettingsResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async updateSettings(@Session() session: UserSession, @Body() dto: UpdateSettingsDto): Promise<UserSettings> {
    return this.settingsService.updateSettings(session.user.id, dto);
  }
}
