import { Test, TestingModule } from '@nestjs/testing';
import { AuthService, type UserSession } from '@thallesp/nestjs-better-auth';
import type { Request, Response } from 'express';
import type { UpdateUserDto } from './dto/update-user.dto';
import { UsersController } from './users.controller';
import type { UserProfile } from './users.service';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let serviceMock: {
    findMe: jest.Mock;
    updateMe: jest.Mock;
  };
  let authServiceMock: {
    api: { deleteUser: jest.Mock };
  };

  const mockUser: UserProfile = {
    id: 'user-cuid-1',
    email: 'test@example.com',
    name: 'John Doe',
    emailVerified: false,
    image: '',
    defaultCurrency: 'PHP',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  };

  const mockSession = { user: { id: 'user-cuid-1' } } as UserSession;

  beforeEach(async () => {
    serviceMock = {
      findMe: jest.fn(),
      updateMe: jest.fn(),
    };
    authServiceMock = {
      api: { deleteUser: jest.fn().mockResolvedValue(undefined) },
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: serviceMock,
        },
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMe', () => {
    it('should delegate to usersService.findMe with the session user id', async () => {
      serviceMock.findMe.mockResolvedValue(mockUser);

      const result = await controller.getMe(mockSession);

      expect(result).toEqual(mockUser);
      expect(serviceMock.findMe).toHaveBeenCalledWith('user-cuid-1');
      expect(serviceMock.findMe).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateMe', () => {
    it('should delegate to usersService.updateMe with the session user id and dto', async () => {
      const dto: UpdateUserDto = { name: 'Jane Doe' };
      const updatedUser = { ...mockUser, name: 'Jane Doe' };
      serviceMock.updateMe.mockResolvedValue(updatedUser);

      const result = await controller.updateMe(mockSession, dto);

      expect(result).toEqual(updatedUser);
      expect(serviceMock.updateMe).toHaveBeenCalledWith('user-cuid-1', dto);
      expect(serviceMock.updateMe).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteMe', () => {
    it('should delegate to better-auth deleteUser with password, headers, and returnHeaders, and forward Set-Cookie headers', async () => {
      const req = { headers: { cookie: 'session-cookie' } } as unknown as Request;
      const res = { append: jest.fn() } as unknown as Response;
      const clearCookie = 'better-auth.session_token=; Max-Age=0; Path=/; HttpOnly';
      const responseHeaders = new Headers();
      responseHeaders.append('set-cookie', clearCookie);
      authServiceMock.api.deleteUser.mockResolvedValue({
        headers: responseHeaders,
        response: { success: true, message: 'User deleted' },
      });

      await controller.deleteMe(req, res, { password: 'Password123!' });

      expect(authServiceMock.api.deleteUser).toHaveBeenCalledWith({
        body: { password: 'Password123!' },
        headers: expect.any(Headers),
        returnHeaders: true,
      });
      expect(authServiceMock.api.deleteUser).toHaveBeenCalledTimes(1);
      expect(res.append).toHaveBeenCalledWith('Set-Cookie', clearCookie);
    });
  });
});
