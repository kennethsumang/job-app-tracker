import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import type { SalaryPeriod } from '../../job-applications/types';

const SALARY_PERIODS: SalaryPeriod[] = ['HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL'];

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 'en', description: 'Language preference (e.g. en, fr, de)' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ example: 'PHP', description: 'Default currency ISO 4217 code' })
  @IsOptional()
  @IsString()
  defaultCurrency?: string;

  @ApiPropertyOptional({
    enum: SALARY_PERIODS,
    example: 'MONTHLY',
    description: 'Default salary period for job applications',
  })
  @IsOptional()
  @IsEnum(SALARY_PERIODS)
  defaultSalaryPeriod?: SalaryPeriod;

  @ApiPropertyOptional({ example: true, description: 'Enable email notifications' })
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;
}
