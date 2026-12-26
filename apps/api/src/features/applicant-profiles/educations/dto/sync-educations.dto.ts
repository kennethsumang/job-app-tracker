import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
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
import { trimStringValue, trimToNullValue } from '../../dto/applicant-profile-nested.dto';
import {
  IsIsoDateOnly,
  IsSafeStringRecord,
  trimHighlightsArray,
} from '../../work-experiences/validators/work-experience-validators';

export const EDUCATION_LIMITS = {
  institutionMax: 200,
  programMax: 200,
  locationMax: 200,
  achievementsMax: 500,
  maxHighlights: 30,
  highlightMax: 500,
  maxSortOrder: 10_000,
  maxEducationsPerProfile: 30,
} as const;

export class SyncEducationItemDto {
  @ApiPropertyOptional({
    example: 'clx9edu123abc',
    description: 'Existing education ID (cuid2). Omit for newly added items.',
    maxLength: 64,
  })
  @IsOptional()
  @Transform(trimStringValue)
  @IsString({ message: 'Education id must be a string' })
  @MinLength(1, { message: 'Education id must not be empty' })
  @MaxLength(64, { message: 'Education id must be at most 64 characters' })
  id?: string;

  @ApiProperty({ example: 'University of the Philippines', minLength: 1, maxLength: EDUCATION_LIMITS.institutionMax })
  @Transform(trimStringValue)
  @IsString({ message: 'Institution must be a string' })
  @MinLength(1, { message: 'Institution must not be empty' })
  @MaxLength(EDUCATION_LIMITS.institutionMax, {
    message: `Institution must be at most ${EDUCATION_LIMITS.institutionMax} characters`,
  })
  institution!: string;

  @ApiPropertyOptional({
    example: 'B.S. in Computer Science',
    description: 'Degree and field of study (set to null or empty string to clear)',
    nullable: true,
    maxLength: EDUCATION_LIMITS.programMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Program must be a string' })
  @MaxLength(EDUCATION_LIMITS.programMax, {
    message: `Program must be at most ${EDUCATION_LIMITS.programMax} characters`,
  })
  program?: string | null;

  @ApiPropertyOptional({
    example: 'Quezon City, Philippines',
    nullable: true,
    maxLength: EDUCATION_LIMITS.locationMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Location must be a string' })
  @MaxLength(EDUCATION_LIMITS.locationMax, {
    message: `Location must be at most ${EDUCATION_LIMITS.locationMax} characters`,
  })
  location?: string | null;

  @ApiPropertyOptional({
    example: '2018-08-01',
    description: 'Start date in YYYY-MM-DD format (optional)',
    nullable: true,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Start date must be a string' })
  @IsIsoDateOnly({ message: 'Start date must be a valid calendar date in YYYY-MM-DD format' })
  startDate?: string | null;

  @ApiPropertyOptional({
    example: '2022-06-01',
    description: 'End / graduation date in YYYY-MM-DD format (omit or set to null/empty string if current)',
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
    example: 'Magna Cum Laude, Dean’s Lister',
    description: 'Honors, grades, or academic achievements (set to null or empty string to clear)',
    nullable: true,
    maxLength: EDUCATION_LIMITS.achievementsMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Achievements must be a string' })
  @MaxLength(EDUCATION_LIMITS.achievementsMax, {
    message: `Achievements must be at most ${EDUCATION_LIMITS.achievementsMax} characters`,
  })
  achievements?: string | null;

  @ApiPropertyOptional({
    type: [String],
    example: ['Thesis on distributed systems', 'Relevant coursework: Operating Systems, Compilers'],
    maxItems: EDUCATION_LIMITS.maxHighlights,
  })
  @IsOptional()
  @Transform(trimHighlightsArray)
  @IsArray({ message: 'Highlights must be an array of strings' })
  @ArrayMaxSize(EDUCATION_LIMITS.maxHighlights, {
    message: `You can store at most ${EDUCATION_LIMITS.maxHighlights} highlights`,
  })
  @IsString({ each: true, message: 'Each highlight must be a string' })
  @MinLength(1, { each: true, message: 'Each highlight must not be empty' })
  @MaxLength(EDUCATION_LIMITS.highlightMax, {
    each: true,
    message: `Each highlight must be at most ${EDUCATION_LIMITS.highlightMax} characters`,
  })
  highlights?: string[];

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: EDUCATION_LIMITS.maxSortOrder })
  @IsOptional()
  @IsInt({ message: 'sortOrder must be an integer' })
  @Min(0, { message: 'sortOrder must be at least 0' })
  @Max(EDUCATION_LIMITS.maxSortOrder, {
    message: `sortOrder must be at most ${EDUCATION_LIMITS.maxSortOrder}`,
  })
  sortOrder?: number;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { thesisAdvisor: 'Dr. Santos' },
  })
  @IsOptional()
  @IsSafeStringRecord()
  metadata?: Record<string, string>;
}

export class SyncEducationsDto {
  @ApiProperty({
    type: [SyncEducationItemDto],
    description:
      'Complete ordered list of educations. Existing items keep their id; new items omit id; omitted existing items are deleted.',
    maxItems: EDUCATION_LIMITS.maxEducationsPerProfile,
  })
  @IsArray({ message: 'items must be an array of educations' })
  @ArrayMaxSize(EDUCATION_LIMITS.maxEducationsPerProfile, {
    message: `You can store at most ${EDUCATION_LIMITS.maxEducationsPerProfile} educations`,
  })
  @ValidateNested({ each: true })
  @Type(() => SyncEducationItemDto)
  items!: SyncEducationItemDto[];
}
