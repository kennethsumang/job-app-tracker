import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { IsIanaTimezone } from '../../../common/validators/is-iana-timezone.validator';
import type { ApplicationStatus } from '../types';

const APPLICATION_STATUSES: ApplicationStatus[] = [
  'DRAFT',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'TECHNICAL_INTERVIEW',
  'FINAL_INTERVIEW',
  'OFFER',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
];

export class ListApplicationsQueryDto {
  @ApiPropertyOptional({
    description: 'Case-insensitive partial match on companyName and positionTitle',
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

  @ApiPropertyOptional({
    enum: APPLICATION_STATUSES,
    isArray: true,
    maxItems: APPLICATION_STATUSES.length,
    description: 'Filter by status values (e.g. APPLIED, INTERVIEW)',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null) {
      return undefined;
    }
    if (Array.isArray(value)) {
      // Could be multiple ?statuses= queries, or already split by framework
      return value.flatMap((v: unknown) =>
        typeof v === 'string'
          ? v
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [v],
      );
    }
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [value];
  })
  @IsArray()
  @ArrayMaxSize(APPLICATION_STATUSES.length)
  @IsEnum(APPLICATION_STATUSES, { each: true })
  statuses?: ApplicationStatus[];

  @ApiPropertyOptional({ description: 'Include soft-deleted applications', default: false })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  showDeleted?: boolean;

  @ApiPropertyOptional({ description: '1-indexed page number', default: 1 })
  @IsOptional()
  @Transform(({ value }) => Number.parseInt(value, 10))
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page' })
  @IsOptional()
  @Transform(({ value }) => Number.parseInt(value, 10))
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ description: 'ISO date - filter appliedAt >= value (requires appliedTo)' })
  @IsOptional()
  @IsISO8601()
  appliedFrom?: string;

  @ApiPropertyOptional({ description: 'ISO date - filter appliedAt <= value (requires appliedFrom)' })
  @IsOptional()
  @IsISO8601()
  appliedTo?: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsOptional()
  @IsIanaTimezone()
  timezone?: string;
}
