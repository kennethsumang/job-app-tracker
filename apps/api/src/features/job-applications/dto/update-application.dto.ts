import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';
import type { ApplicationStatus, EmploymentType, WorkplaceType } from '../types';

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

  @ApiPropertyOptional({ example: 80000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @ApiPropertyOptional({ example: 120000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @ApiPropertyOptional({ example: 'USD', description: '3-char ISO currency code' })
  @IsOptional()
  @IsString()
  salaryCurrency?: string;

  @ApiPropertyOptional({ example: 'Updated notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
