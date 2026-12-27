import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { SettingsController } from './settings.controller';
import type { UserSettings } from './settings.service';
import { SettingsService } from './settings.service';

describe('SettingsController', () => {
  let controller: SettingsController;
  let service: SettingsService;

  const session = { user: { id: 'user-1' } } as UserSession;

  const mockSettings: UserSettings = {
    language: 'en',
    defaultCurrency: 'PHP',
    defaultSalaryPeriod: 'MONTHLY',
    emailNotifications: true,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SettingsController],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            getSettings: jest.fn().mockResolvedValue(mockSettings),
            updateSettings: jest.fn().mockResolvedValue(mockSettings),
          },
        },
      ],
    }).compile();

    controller = module.get<SettingsController>(SettingsController);
    service = module.get<SettingsService>(SettingsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getSettings', () => {
    it('should return user settings', async () => {
      const result = await controller.getSettings(session);
      expect(result).toEqual(mockSettings);
      expect(service.getSettings).toHaveBeenCalledWith('user-1');
    });
  });

  describe('updateSettings', () => {
    it('should update and return user settings', async () => {
      const dto = { language: 'fr', defaultCurrency: 'USD' };
      const result = await controller.updateSettings(session, dto);
      expect(result).toEqual(mockSettings);
      expect(service.updateSettings).toHaveBeenCalledWith('user-1', dto);
    });
  });
});
