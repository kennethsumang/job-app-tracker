import { ApiProperty } from '@nestjs/swagger';
import type { ApplicationStatus, EmploymentType, SalaryPeriod, WorkplaceType } from '../types';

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

/**
 * Swagger documentation model for a job application response.
 * Mirrors the `JobApplication` interface returned by the service.
 */
export class ApplicationResponse {
  @ApiProperty({ description: 'Application ID (cuid2)', example: 'clx4f8g2h0000abcdefghij' })
  id!: string;

  @ApiProperty({ description: 'Owning user ID', example: 'clx4f8g2h0000user12345' })
  userId!: string;

  @ApiProperty({ example: 'Acme Corp' })
  companyName!: string;

  @ApiProperty({ nullable: true, example: 'https://acme.example.com' })
  companyWebsite!: string | null;

  @ApiProperty({ example: 'Software Engineer' })
  positionTitle!: string;

  @ApiProperty({ nullable: true, example: 'Remote' })
  jobLocation!: string | null;

  @ApiProperty({ nullable: true, enum: EMPLOYMENT_TYPES, example: 'FULL_TIME' })
  employmentType!: EmploymentType | null;

  @ApiProperty({ nullable: true, enum: WORKPLACE_TYPES, example: 'REMOTE' })
  workplaceType!: WorkplaceType | null;

  @ApiProperty({ nullable: true, example: 80000 })
  salaryMin!: number | null;

  @ApiProperty({ nullable: true, example: 120000 })
  salaryMax!: number | null;

  @ApiProperty({ nullable: true, description: '3-char ISO currency code', example: 'USD' })
  salaryCurrency!: string | null;

  @ApiProperty({ nullable: true, enum: SALARY_PERIODS, example: 'MONTHLY' })
  salaryPeriod!: SalaryPeriod | null;

  @ApiProperty({ enum: APPLICATION_STATUSES, example: 'APPLIED' })
  status!: ApplicationStatus;

  @ApiProperty({ nullable: true, format: 'date-time', example: '2026-09-01T14:30:00.000Z' })
  lastContactedAt!: Date | null;

  @ApiProperty({ nullable: true, format: 'date-time', example: '2026-09-20T17:00:00.000Z' })
  offerDeadline!: Date | null;

  @ApiProperty({
    nullable: true,
    format: 'date-time',
    description: 'Set automatically when the status transitions to REJECTED',
    example: '2026-09-05T10:00:00.000Z',
  })
  rejectedAt!: Date | null;

  @ApiProperty({
    nullable: true,
    format: 'date-time',
    description: 'Derived from the first APPLIED status changelog entry',
    example: '2026-08-28T09:15:00.000Z',
  })
  appliedAt?: Date | null;

  @ApiProperty({ nullable: true, example: 'Jane Doe' })
  recruiterName!: string | null;

  @ApiProperty({ nullable: true, example: 'jane.doe@acme.example.com' })
  recruiterEmail!: string | null;

  @ApiProperty({ nullable: true, example: '+1 555 010 1234' })
  recruiterPhone!: string | null;

  @ApiProperty({ nullable: true, example: 'https://acme.example.com/careers/123' })
  jobPostingUrl!: string | null;

  @ApiProperty({ nullable: true, example: 'We are looking for a software engineer to build scalable web applications.' })
  jobDescription!: string | null;

  @ApiProperty({ nullable: true, example: 'https://drive.example.com/cover-letter.pdf' })
  coverLetterUrl!: string | null;

  @ApiProperty({ nullable: true, description: 'Where the application was found', example: 'LinkedIn' })
  source!: string | null;

  @ApiProperty({ nullable: true, example: 'Referred by a former colleague' })
  notes!: string | null;

  @ApiProperty({ format: 'date-time', example: '2026-08-27T08:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time', example: '2026-09-01T12:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({
    nullable: true,
    format: 'date-time',
    description: 'Set when the application is soft-deleted',
    example: null,
  })
  deletedAt!: Date | null;
}

/**
 * Swagger documentation model for a paginated list of job applications.
 * Mirrors the `PaginatedResponse<JobApplication>` wrapper.
 */
export class PaginatedApplicationsResponse {
  @ApiProperty({ type: [ApplicationResponse], description: 'Applications for the current page' })
  data!: ApplicationResponse[];

  @ApiProperty({ description: 'Total number of applications matching the filters', example: 42 })
  count!: number;
}
