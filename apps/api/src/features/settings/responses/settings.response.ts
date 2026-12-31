import { ApiProperty } from '@nestjs/swagger';
import type { SalaryPeriod } from '../../job-applications/types';

const SALARY_PERIODS: SalaryPeriod[] = ['HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL'];

/**
 * Swagger documentation model for the user settings response.
 * Mirrors the `UserSettings` interface returned by the service.
 */
export class SettingsResponse {
  @ApiProperty({ description: 'UI language code', example: 'en' })
  language!: string;

  @ApiProperty({ description: '3-char ISO currency code', example: 'PHP' })
  defaultCurrency!: string;

  @ApiProperty({ description: 'Default salary period', enum: SALARY_PERIODS, example: 'MONTHLY' })
  defaultSalaryPeriod!: SalaryPeriod;

  @ApiProperty({ description: 'Whether email notifications are enabled', example: true })
  emailNotifications!: boolean;
}
