import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Req } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService, Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request } from 'express';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponse } from './responses/user.response';
import type { UserProfile } from './users.service';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller({ version: '1', path: 'users' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @ApiResponse({ status: 200, description: 'User profile returned.', type: UserResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async getMe(@Session() session: UserSession): Promise<UserProfile> {
    return this.usersService.findMe(session.user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the authenticated user profile' })
  @ApiResponse({ status: 200, description: 'User profile updated successfully.', type: UserResponse })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async updateMe(@Session() session: UserSession, @Body() dto: UpdateUserDto): Promise<UserProfile> {
    return this.usersService.updateMe(session.user.id, dto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete the authenticated user and all associated data' })
  @ApiResponse({ status: 204, description: 'User deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async deleteMe(@Req() req: Request): Promise<void> {
    // better-auth default handling: deletes the user along with its sessions
    // and accounts; application data is removed via FK cascade.
    await this.authService.api.deleteUser({
      body: {},
      headers: fromNodeHeaders(req.headers),
    });
  }
}
