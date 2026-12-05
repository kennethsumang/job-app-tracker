import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsISO8601, IsNotEmpty, Min } from 'class-validator';
import { IsIanaTimezone } from '../../../common/validators/is-iana-timezone.validator';

/**
 * Query parameters for the GET /interviews/upcoming endpoint.
 *
 * Returns the nearest `top` interviews on or after `from` (interpreted
 * in the given `timezone`), ordered by scheduledAt ascending.
 */
export class GetUpcomingInterviewsDto {
  @ApiProperty({
    description: 'Start datetime (ISO 8601) in the specified timezone',
    example: '2026-07-01T00:00:00',
  })
  @IsISO8601()
  @IsNotEmpty()
  from!: string;

  @ApiProperty({
    description: 'IANA timezone name used to interpret from',
    example: 'America/New_York',
  })
  @IsIanaTimezone()
  timezone!: string;

  @ApiProperty({
    description: 'Maximum number of interviews to return',
    example: 5,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  top!: number;
}
