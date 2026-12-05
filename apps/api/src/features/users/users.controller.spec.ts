import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService, type UserSession } from '@thallesp/nestjs-better-auth';
import type { Request } from 'express';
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
  let configServiceMock: {
    get: jest.Mock;
  };

  const mockUser: UserProfile = {
    id: 'user-cuid-1',
    email: 'test@example.com',
    name: 'John Doe',
    emailVerified: true,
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
      api: { deleteUser: jest.fn().mockResolvedValue({ success: true, message: 'Verification email sent' }) },
    };
    configServiceMock = {
      get: jest.fn((key: string) => (key === 'FRONTEND_URL' ? 'http://localhost:5173' : undefined)),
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
        {
          provide: ConfigService,
          useValue: configServiceMock,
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
    it('should trigger better-auth deleteUser verification email without a password and return confirmation message', async () => {
      const req = { headers: { cookie: 'session-cookie' } } as unknown as Request;

      const result = await controller.deleteMe(req);

      expect(authServiceMock.api.deleteUser).toHaveBeenCalledWith({
        body: { callbackURL: 'http://localhost:5173/?accountDeleted=true' },
        headers: expect.any(Headers),
      });
      expect(authServiceMock.api.deleteUser).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ message: 'Verification email sent' });
    });
  });
});
