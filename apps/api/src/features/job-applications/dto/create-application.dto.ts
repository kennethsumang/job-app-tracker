import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsISO4217CurrencyCode,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { IsLessThanOrEqualTo } from '../../../common/validators/is-less-than-or-equal-to.validator';
import type { ApplicationStatus, EmploymentType, WorkplaceType } from '../types';

const MAX_INT32 = 2_147_483_647;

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

const EMPLOYMENT_TYPES: EmploymentType[] = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'TEMPORARY',
  'FREELANCE',
];

const WORKPLACE_TYPES: WorkplaceType[] = ['REMOTE', 'HYBRID', 'ONSITE'];

export class CreateApplicationDto {
  @ApiProperty({ example: 'Acme Corp', minLength: 1 })
  @IsString()
  @MinLength(1)
  companyName!: string;

  @ApiProperty({ example: 'Software Engineer', minLength: 1 })
  @IsString()
  @MinLength(1)
  positionTitle!: string;

  @ApiPropertyOptional({ enum: APPLICATION_STATUSES, example: 'APPLIED' })
  @IsOptional()
  @IsEnum(APPLICATION_STATUSES)
  status?: ApplicationStatus;

  @ApiPropertyOptional({ enum: EMPLOYMENT_TYPES, example: 'FULL_TIME' })
  @IsOptional()
  @IsEnum(EMPLOYMENT_TYPES)
  employmentType?: EmploymentType;

  @ApiPropertyOptional({ enum: WORKPLACE_TYPES, example: 'REMOTE' })
  @IsOptional()
  @IsEnum(WORKPLACE_TYPES)
  workplaceType?: WorkplaceType;

  @ApiPropertyOptional({ example: 'Remote' })
  @IsOptional()
  @IsString()
  jobLocation?: string;

  @ApiPropertyOptional({ example: 'https://acme.example.com' })
  @IsOptional()
  @IsString()
  @IsUrl()
  companyWebsite?: string;

  @ApiPropertyOptional({ example: 80000, minimum: 0, maximum: MAX_INT32 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT32)
  @IsLessThanOrEqualTo('salaryMax')
  salaryMin?: number;

  @ApiPropertyOptional({ example: 120000, minimum: 0, maximum: MAX_INT32 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT32)
  salaryMax?: number;

  @ApiPropertyOptional({ example: 'USD', description: '3-char ISO 4217 currency code' })
  @IsOptional()
  @IsString()
  @IsISO4217CurrencyCode()
  salaryCurrency?: string;

  @ApiPropertyOptional({ example: 'Excited about this role' })
  @IsOptional()
  @IsString()
  notes?: string;
}
