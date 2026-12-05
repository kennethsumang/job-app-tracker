import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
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
    private readonly configService: ConfigService,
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
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 3, ttl: 3_600_000 } })
  @ApiOperation({ summary: 'Request account deletion confirmation email for the authenticated user' })
  @ApiResponse({ status: 202, description: 'Account deletion verification email sent.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many account deletion requests.' })
  async deleteMe(@Req() req: Request): Promise<{ message: string }> {
    const frontendUrl = (this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:5173').replace(/\/$/, '');
    const callbackURL = `${frontendUrl}/?accountDeleted=true`;

    // better-auth generates a single-use verification token and dispatches the
    // confirmation email via sendDeleteAccountVerification. The account is only
    // deleted once the user clicks the confirmation link.
    await this.authService.api.deleteUser({
      body: { callbackURL },
      headers: fromNodeHeaders(req.headers),
    });

    return { message: 'Verification email sent' };
  }
}
