import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../db/drizzle.service';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { UserProfile } from './users.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let drizzleMock: { db: Record<string, jest.Mock> };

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

  const buildMock = () => ({
    db: {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      returning: jest.fn().mockResolvedValue([]),
    },
  });

  beforeEach(async () => {
    drizzleMock = buildMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: DrizzleService, useValue: drizzleMock }],
    }).compile();

    service = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  describe('findMe', () => {
    it('should return the user profile', async () => {
      drizzleMock.db.where.mockResolvedValueOnce([mockUser]);

      const result = await service.findMe('user-cuid-1');

      expect(result).toEqual(mockUser);
      expect(drizzleMock.db.select).toHaveBeenCalled();
      expect(drizzleMock.db.from).toHaveBeenCalled();
    });

    it('should throw NotFoundException when user does not exist', async () => {
      drizzleMock.db.where.mockResolvedValueOnce([]);

      await expect(service.findMe('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateMe', () => {
    const dto: UpdateUserDto = {
      name: 'Jane Doe',
      defaultCurrency: 'USD',
    };

    it('should update the user profile and return it', async () => {
      const updatedUser = { ...mockUser, ...dto, updatedAt: new Date() };
      drizzleMock.db.returning.mockResolvedValueOnce([updatedUser]);

      const result = await service.updateMe('user-cuid-1', dto);

      expect(result).toEqual(updatedUser);
      expect(drizzleMock.db.set).toHaveBeenCalled();
    });

    it('should only update provided fields', async () => {
      drizzleMock.db.returning.mockResolvedValueOnce([mockUser]);

      await service.updateMe('user-cuid-1', { name: 'New Name' });

      expect(drizzleMock.db.set).toHaveBeenCalledWith(expect.objectContaining({ name: 'New Name' }));
    });

    it('should throw NotFoundException when user does not exist', async () => {
      drizzleMock.db.returning.mockResolvedValueOnce([]);

      await expect(service.updateMe('nonexistent', dto)).rejects.toThrow(NotFoundException);
    });

    it('should not update email or emailVerified fields', async () => {
      drizzleMock.db.returning.mockResolvedValueOnce([mockUser]);

      await service.updateMe('user-cuid-1', { name: 'New Name' });

      expect(drizzleMock.db.set).not.toHaveBeenCalledWith(expect.objectContaining({ email: expect.anything() }));
      expect(drizzleMock.db.set).not.toHaveBeenCalledWith(
        expect.objectContaining({ emailVerified: expect.anything() }),
      );
    });
  });
});
