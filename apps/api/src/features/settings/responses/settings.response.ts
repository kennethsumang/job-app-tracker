import { ApiProperty } from '@nestjs/swagger';

/**
 * Swagger documentation model for the user settings response.
 * Mirrors the `UserSettings` interface returned by the service.
 */
export class SettingsResponse {
  @ApiProperty({ description: 'UI language code', example: 'en' })
  language!: string;

  @ApiProperty({ description: '3-char ISO currency code', example: 'PHP' })
  defaultCurrency!: string;

  @ApiProperty({ description: 'Whether email notifications are enabled', example: true })
  emailNotifications!: boolean;
}
