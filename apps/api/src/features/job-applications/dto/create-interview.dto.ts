import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsISO8601, IsOptional, IsString } from 'class-validator';
import { IsIanaTimezone } from '../../../common/validators/is-iana-timezone.validator';
import type { InterviewType } from '../types';

const INTERVIEW_TYPES: InterviewType[] = ['SCREENING', 'PHONE', 'TECHNICAL', 'FINAL', 'HR', 'OTHER'];

export class CreateInterviewDto {
  @ApiProperty({ enum: INTERVIEW_TYPES, example: 'TECHNICAL' })
  @IsEnum(INTERVIEW_TYPES)
  type!: InterviewType;

  @ApiProperty({ example: '2026-07-20T14:00:00.000Z' })
  @IsISO8601()
  scheduledAt!: string;

  @ApiProperty({ example: 'America/New_York' })
  @IsIanaTimezone()
  timezone!: string;

  @ApiPropertyOptional({ example: '123 Main St, New York, NY' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: 'Bring portfolio and laptop' })
  @IsOptional()
  @IsString()
  notes?: string;
}
