import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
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
import { trimStringValue, trimToNullValue } from '../../dto/applicant-profile-nested.dto';

export type SkillProficiency = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export const SKILL_PROFICIENCIES: SkillProficiency[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

export const SKILL_LIMITS = {
  nameMax: 80,
  categoryMax: 80,
  maxSortOrder: 10_000,
  maxSkillsPerProfile: 100,
} as const;

export class SyncSkillItemDto {
  @ApiPropertyOptional({
    example: 'clx9skill123abc',
    description: 'Existing skill ID (cuid2). Omit for newly added items.',
    maxLength: 64,
  })
  @IsOptional()
  @Transform(trimStringValue)
  @IsString({ message: 'Skill record id must be a string' })
  @MinLength(1, { message: 'Skill record id must not be empty' })
  @MaxLength(64, { message: 'Skill record id must be at most 64 characters' })
  id?: string;

  @ApiProperty({
    example: 'TypeScript',
    description: 'Skill name (any trimmed non-empty string; custom skills outside curated suggestions are allowed)',
    minLength: 1,
    maxLength: SKILL_LIMITS.nameMax,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Skill name must be a string' })
  @MinLength(1, { message: 'Skill name must not be empty' })
  @MaxLength(SKILL_LIMITS.nameMax, {
    message: `Skill name must be at most ${SKILL_LIMITS.nameMax} characters`,
  })
  name!: string;

  @ApiPropertyOptional({
    example: 'Languages',
    description: 'Optional skill category (preset or custom; set to null or empty string to clear)',
    nullable: true,
    maxLength: SKILL_LIMITS.categoryMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Skill category must be a string' })
  @MaxLength(SKILL_LIMITS.categoryMax, {
    message: `Skill category must be at most ${SKILL_LIMITS.categoryMax} characters`,
  })
  category?: string | null;

  @ApiPropertyOptional({
    enum: SKILL_PROFICIENCIES,
    example: 'ADVANCED',
    description: 'Optional skill proficiency level (set to null to clear)',
    nullable: true,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsEnum(SKILL_PROFICIENCIES, {
    message: 'Skill proficiency must be BEGINNER, INTERMEDIATE, ADVANCED, or EXPERT',
  })
  proficiency?: SkillProficiency | null;

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: SKILL_LIMITS.maxSortOrder })
  @IsOptional()
  @IsInt({ message: 'sortOrder must be an integer' })
  @Min(0, { message: 'sortOrder must be at least 0' })
  @Max(SKILL_LIMITS.maxSortOrder, {
    message: `sortOrder must be at most ${SKILL_LIMITS.maxSortOrder}`,
  })
  sortOrder?: number;
}

export class SyncSkillsDto {
  @ApiProperty({
    type: [SyncSkillItemDto],
    description:
      'Complete ordered list of skills. Existing items keep their id; new items omit id; omitted existing items are deleted.',
    maxItems: SKILL_LIMITS.maxSkillsPerProfile,
  })
  @IsArray({ message: 'items must be an array of skills' })
  @ArrayMaxSize(SKILL_LIMITS.maxSkillsPerProfile, {
    message: `You can store at most ${SKILL_LIMITS.maxSkillsPerProfile} skills`,
  })
  @ValidateNested({ each: true })
  @Type(() => SyncSkillItemDto)
  items!: SyncSkillItemDto[];
}
