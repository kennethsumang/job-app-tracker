import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '../../db/drizzle.service';
import { settings } from '../../db/schema';
import type { SalaryPeriod } from '../job-applications/types';
import type { UpdateSettingsDto } from './dto/update-settings.dto';

export interface UserSettings {
  language: string;
  defaultCurrency: string;
  defaultSalaryPeriod: SalaryPeriod;
  emailNotifications: boolean;
}

@Injectable()
export class SettingsService {
  constructor(private readonly drizzle: DrizzleService) {}

  async getSettings(userId: string): Promise<UserSettings> {
    const [row] = await this.drizzle.db
      .select({
        language: settings.language,
        defaultCurrency: settings.defaultCurrency,
        defaultSalaryPeriod: settings.defaultSalaryPeriod,
        emailNotifications: settings.emailNotifications,
      })
      .from(settings)
      .where(eq(settings.userId, userId));

    return row;
  }

  async updateSettings(userId: string, dto: UpdateSettingsDto): Promise<UserSettings> {
    // No-op when the body is empty – return the current settings unchanged
    // (an empty `.set({})` would generate invalid SQL). The DTO instance has
    // all properties defined (as undefined), so check the values, not the keys.
    if (Object.values(dto).every((value) => value === undefined)) {
      return this.getSettings(userId);
    }

    const [row] = await this.drizzle.db.update(settings).set(dto).where(eq(settings.userId, userId)).returning({
      language: settings.language,
      defaultCurrency: settings.defaultCurrency,
      defaultSalaryPeriod: settings.defaultSalaryPeriod,
      emailNotifications: settings.emailNotifications,
    });

    return row;
  }
}
