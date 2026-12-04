import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Req, Res } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService, Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request, Response } from 'express';
import { DeleteUserDto } from './dto/delete-user.dto';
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
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Delete the authenticated user and all associated data' })
  @ApiResponse({ status: 204, description: 'User deleted.' })
  @ApiResponse({ status: 400, description: 'Invalid or missing password.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async deleteMe(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() dto: DeleteUserDto,
  ): Promise<void> {
    // better-auth verifies the user's current password, deletes the user along
    // with its sessions and accounts, and cascades application data via FK.
    const { headers } = await this.authService.api.deleteUser({
      body: { password: dto.password },
      headers: fromNodeHeaders(req.headers),
      returnHeaders: true,
    });

    for (const cookie of headers.getSetCookie()) {
      res.append('Set-Cookie', cookie);
    }
  }
}
