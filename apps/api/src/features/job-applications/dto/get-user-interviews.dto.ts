import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsNotEmpty } from 'class-validator';
import { IsIanaTimezone } from '../../../common/validators/is-iana-timezone.validator';

/**
 * Query parameters for the GET /interviews endpoint.
 *
 * `from` and `to` are ISO datetime strings that represent moments in the
 * specified `timezone`.  If an explicit UTC offset is included (e.g. `Z` or
 * `\u00B1HH:MM`), it takes precedence and the `timezone` param is used only for
 * formatting the response.
 */
export class GetUserInterviewsDto {
  @ApiProperty({
    description: 'Start of the date range (ISO 8601 datetime) in the specified timezone',
    example: '2026-07-01T00:00:00',
  })
  @IsISO8601()
  @IsNotEmpty()
  from!: string;

  @ApiProperty({
    description: 'End of the date range (ISO 8601 datetime) in the specified timezone',
    example: '2026-07-31T23:59:59',
  })
  @IsISO8601()
  @IsNotEmpty()
  to!: string;

  @ApiProperty({
    description: 'IANA timezone name used to interpret from/to and format the response',
    example: 'America/New_York',
  })
  @IsIanaTimezone()
  timezone!: string;
}
