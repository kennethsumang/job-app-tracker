import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import type { EmploymentType, WorkplaceType } from '../../../job-applications/types';
import { trimStringValue, trimToNullValue } from '../../dto/applicant-profile-nested.dto';
import {
  IsIsoDateOnly,
  IsSafeStringRecord,
  trimHighlightsArray,
  WORK_EXPERIENCE_LIMITS,
} from '../validators/work-experience-validators';

export const WORK_EXPERIENCE_EMPLOYMENT_TYPES: EmploymentType[] = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'TEMPORARY',
  'FREELANCE',
];

export const WORK_EXPERIENCE_WORKPLACE_TYPES: WorkplaceType[] = ['REMOTE', 'HYBRID', 'ONSITE'];

export const MAX_WORK_EXPERIENCES_PER_PROFILE = 50;

export class SyncWorkExperienceItemDto {
  @ApiPropertyOptional({
    example: 'clx9work123abc',
    description: 'Existing work experience ID (cuid2). Omit for newly added items.',
    maxLength: 64,
  })
  @IsOptional()
  @Transform(trimStringValue)
  @IsString({ message: 'Work experience id must be a string' })
  @MinLength(1, { message: 'Work experience id must not be empty' })
  @MaxLength(64, { message: 'Work experience id must be at most 64 characters' })
  id?: string;

  @ApiProperty({ example: 'Acme Corp', minLength: 1, maxLength: WORK_EXPERIENCE_LIMITS.companyNameMax })
  @Transform(trimStringValue)
  @IsString({ message: 'Company name must be a string' })
  @MinLength(1, { message: 'Company name must not be empty' })
  @MaxLength(WORK_EXPERIENCE_LIMITS.companyNameMax, {
    message: `Company name must be at most ${WORK_EXPERIENCE_LIMITS.companyNameMax} characters`,
  })
  companyName!: string;

  @ApiProperty({ example: 'Senior Software Engineer', minLength: 1, maxLength: WORK_EXPERIENCE_LIMITS.jobTitleMax })
  @Transform(trimStringValue)
  @IsString({ message: 'Job title must be a string' })
  @MinLength(1, { message: 'Job title must not be empty' })
  @MaxLength(WORK_EXPERIENCE_LIMITS.jobTitleMax, {
    message: `Job title must be at most ${WORK_EXPERIENCE_LIMITS.jobTitleMax} characters`,
  })
  jobTitle!: string;

  @ApiPropertyOptional({ enum: WORK_EXPERIENCE_EMPLOYMENT_TYPES, example: 'FULL_TIME', nullable: true })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsEnum(WORK_EXPERIENCE_EMPLOYMENT_TYPES, { message: 'Employment type must be a valid employment type' })
  employmentType?: EmploymentType | null;

  @ApiPropertyOptional({ enum: WORK_EXPERIENCE_WORKPLACE_TYPES, example: 'REMOTE', nullable: true })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsEnum(WORK_EXPERIENCE_WORKPLACE_TYPES, { message: 'Workplace type must be a valid workplace type' })
  workplaceType?: WorkplaceType | null;

  @ApiPropertyOptional({
    example: 'Manila, Philippines',
    nullable: true,
    maxLength: WORK_EXPERIENCE_LIMITS.locationMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Location must be a string' })
  @MaxLength(WORK_EXPERIENCE_LIMITS.locationMax, {
    message: `Location must be at most ${WORK_EXPERIENCE_LIMITS.locationMax} characters`,
  })
  location?: string | null;

  @ApiProperty({ example: '2024-01-01', description: 'Role start date in YYYY-MM-DD format' })
  @Transform(trimStringValue)
  @IsString({ message: 'Start date must be a string' })
  @IsIsoDateOnly({ message: 'Start date must be a valid calendar date in YYYY-MM-DD format' })
  startDate!: string;

  @ApiPropertyOptional({
    example: '2025-12-01',
    description: 'Role end date in YYYY-MM-DD format (omit or set to null/empty string if current)',
    nullable: true,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'End date must be a string' })
  @IsIsoDateOnly({ message: 'End date must be a valid calendar date in YYYY-MM-DD format' })
  endDate?: string | null;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean({ message: 'isCurrent must be a boolean' })
  isCurrent?: boolean;

  @ApiPropertyOptional({
    example: 'Led backend architecture and platform reliability initiatives.',
    nullable: true,
    maxLength: WORK_EXPERIENCE_LIMITS.summaryMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Summary must be a string' })
  @MaxLength(WORK_EXPERIENCE_LIMITS.summaryMax, {
    message: `Summary must be at most ${WORK_EXPERIENCE_LIMITS.summaryMax} characters`,
  })
  summary?: string | null;

  @ApiPropertyOptional({
    type: [String],
    example: ['Reduced p95 API latency by 40%', 'Mentored 4 engineers'],
    maxItems: WORK_EXPERIENCE_LIMITS.maxHighlights,
  })
  @IsOptional()
  @Transform(trimHighlightsArray)
  @IsArray({ message: 'Highlights must be an array of strings' })
  @ArrayMaxSize(WORK_EXPERIENCE_LIMITS.maxHighlights, {
    message: `You can store at most ${WORK_EXPERIENCE_LIMITS.maxHighlights} highlights`,
  })
  @IsString({ each: true, message: 'Each highlight must be a string' })
  @MinLength(1, { each: true, message: 'Each highlight must not be empty' })
  @MaxLength(WORK_EXPERIENCE_LIMITS.highlightMax, {
    each: true,
    message: `Each highlight must be at most ${WORK_EXPERIENCE_LIMITS.highlightMax} characters`,
  })
  highlights?: string[];

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: WORK_EXPERIENCE_LIMITS.maxSortOrder })
  @IsOptional()
  @IsInt({ message: 'sortOrder must be an integer' })
  @Min(0, { message: 'sortOrder must be at least 0' })
  @Max(WORK_EXPERIENCE_LIMITS.maxSortOrder, {
    message: `sortOrder must be at most ${WORK_EXPERIENCE_LIMITS.maxSortOrder}`,
  })
  sortOrder?: number;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { teamSize: '8', techStack: 'TypeScript, NestJS, PostgreSQL' },
  })
  @IsOptional()
  @IsSafeStringRecord()
  metadata?: Record<string, string>;
}

export class SyncWorkExperiencesDto {
  @ApiProperty({
    type: [SyncWorkExperienceItemDto],
    description:
      'Complete ordered list of work experiences. Existing items keep their id; new items omit id; omitted existing items are deleted.',
    maxItems: MAX_WORK_EXPERIENCES_PER_PROFILE,
  })
  @IsArray({ message: 'items must be an array of work experiences' })
  @ArrayMaxSize(MAX_WORK_EXPERIENCES_PER_PROFILE, {
    message: `You can store at most ${MAX_WORK_EXPERIENCES_PER_PROFILE} work experiences`,
  })
  @ValidateNested({ each: true })
  @Type(() => SyncWorkExperienceItemDto)
  items!: SyncWorkExperienceItemDto[];
}
