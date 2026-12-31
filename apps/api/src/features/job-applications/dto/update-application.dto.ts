import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsISO4217CurrencyCode,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { IsLessThanOrEqualTo } from '../../../common/validators/is-less-than-or-equal-to.validator';
import type { ApplicationStatus, EmploymentType, SalaryPeriod, WorkplaceType } from '../types';

const MAX_SALARY = 9_999_999_999.99;
const MAX_JOB_DESCRIPTION_LENGTH = 25_000;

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

const SALARY_PERIODS: SalaryPeriod[] = ['HOURLY', 'DAILY', 'MONTHLY', 'ANNUAL'];

export class UpdateApplicationDto {
  @ApiPropertyOptional({ example: 'Acme Corp', minLength: 1 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  companyName?: string;

  @ApiPropertyOptional({ example: 'Software Engineer', minLength: 1 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  positionTitle?: string;

  @ApiPropertyOptional({ enum: APPLICATION_STATUSES, example: 'INTERVIEW' })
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

  @ApiPropertyOptional({ example: 80000, minimum: 0, maximum: MAX_SALARY })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(MAX_SALARY)
  @IsLessThanOrEqualTo('salaryMax')
  salaryMin?: number;

  @ApiPropertyOptional({ example: 120000, minimum: 0, maximum: MAX_SALARY })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(MAX_SALARY)
  salaryMax?: number;

  @ApiPropertyOptional({ example: 'USD', description: '3-char ISO 4217 currency code' })
  @IsOptional()
  @IsString()
  @IsISO4217CurrencyCode()
  salaryCurrency?: string;

  @ApiPropertyOptional({ enum: SALARY_PERIODS, example: 'MONTHLY' })
  @IsOptional()
  @IsEnum(SALARY_PERIODS)
  salaryPeriod?: SalaryPeriod;

  @ApiPropertyOptional({
    nullable: true,
    example: 'We are looking for a software engineer to build scalable web applications.',
    maxLength: MAX_JOB_DESCRIPTION_LENGTH,
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_JOB_DESCRIPTION_LENGTH)
  jobDescription?: string | null;

  @ApiPropertyOptional({ example: 'Updated notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
