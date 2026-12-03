import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsISO8601, IsOptional, IsString, Min } from 'class-validator';
import type { ApplicationStatus } from '../types';

export class ListApplicationsQueryDto {
  @ApiPropertyOptional({ description: 'Case-insensitive partial match on companyName and positionTitle' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    isArray: true,
    description: 'Filter by status values (e.g. APPLIED, INTERVIEW)',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      // Could be multiple ?statuses= queries, or already split by framework
      return value.flatMap((v: string) =>
        v
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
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
  @IsString({ each: true })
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
  @IsString()
  @IsOptional()
  timezone?: string;
}
