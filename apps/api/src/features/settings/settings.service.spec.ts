import { Test, TestingModule } from '@nestjs/testing';
import { DrizzleService } from '../../db/drizzle.service';
import type { UserSettings } from './settings.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  function makeMockDb() {
    return {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis(),
    };
  }

  let mockDb: ReturnType<typeof makeMockDb>;

  beforeEach(async () => {
    mockDb = makeMockDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SettingsService,
        {
          provide: DrizzleService,
          useValue: { db: mockDb },
        },
      ],
    }).compile();

    service = module.get<SettingsService>(SettingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSettings', () => {
    it('should return settings from the database when they exist', async () => {
      const dbSettings: UserSettings = {
        language: 'fr',
        defaultCurrency: 'USD',
        defaultSalaryPeriod: 'ANNUAL',
        emailNotifications: false,
      };

      mockDb.where.mockReturnValue(Promise.resolve([dbSettings]));

      const result = await service.getSettings('user-1');
      expect(result).toEqual(dbSettings);
    });
  });

  describe('updateSettings', () => {
    it('should update settings and return the updated values', async () => {
      const dto = { language: 'de', defaultCurrency: 'EUR', defaultSalaryPeriod: 'MONTHLY' as const };
      const updatedSettings: UserSettings = {
        language: 'de',
        defaultCurrency: 'EUR',
        defaultSalaryPeriod: 'MONTHLY',
        emailNotifications: true,
      };

      mockDb.returning.mockReturnValue(Promise.resolve([updatedSettings]));

      const result = await service.updateSettings('user-1', dto);
      expect(result).toEqual(updatedSettings);
      expect(mockDb.update).toHaveBeenCalled();
    });

    it('should update a single field while preserving others', async () => {
      const dto = { emailNotifications: false };
      const updatedSettings: UserSettings = {
        language: 'en',
        defaultCurrency: 'PHP',
        defaultSalaryPeriod: 'MONTHLY',
        emailNotifications: false,
      };

      mockDb.returning.mockReturnValue(Promise.resolve([updatedSettings]));

      const result = await service.updateSettings('user-1', dto);
      expect(result).toEqual(updatedSettings);
    });
  });
});
