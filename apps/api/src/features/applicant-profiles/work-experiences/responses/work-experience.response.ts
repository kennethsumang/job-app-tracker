import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { EmploymentType, WorkplaceType } from '../../../job-applications/types';
import { WORK_EXPERIENCE_EMPLOYMENT_TYPES, WORK_EXPERIENCE_WORKPLACE_TYPES } from '../dto/sync-work-experiences.dto';

/**
 * Swagger documentation model for a single applicant work experience response.
 * Intentionally omits `profileId` for identifier minimization.
 */
export class WorkExperienceResponse {
  @ApiProperty({ description: 'Unique work experience identifier (cuid2)', example: 'clx9work123abc' })
  id!: string;

  @ApiProperty({ description: 'Company or organization name', example: 'Acme Corp' })
  companyName!: string;

  @ApiProperty({ description: 'Job title / role', example: 'Senior Software Engineer' })
  jobTitle!: string;

  @ApiPropertyOptional({ enum: WORK_EXPERIENCE_EMPLOYMENT_TYPES, example: 'FULL_TIME', nullable: true })
  employmentType!: EmploymentType | null;

  @ApiPropertyOptional({ enum: WORK_EXPERIENCE_WORKPLACE_TYPES, example: 'REMOTE', nullable: true })
  workplaceType!: WorkplaceType | null;

  @ApiPropertyOptional({ description: 'Work location', example: 'Manila, Philippines', nullable: true })
  location!: string | null;

  @ApiProperty({ description: 'Role start date (YYYY-MM-DD)', example: '2024-01-01' })
  startDate!: string;

  @ApiPropertyOptional({ description: 'Role end date (YYYY-MM-DD)', example: '2025-12-01', nullable: true })
  endDate!: string | null;

  @ApiProperty({ description: 'Whether this is a current role', example: false })
  isCurrent!: boolean;

  @ApiPropertyOptional({ description: 'Role summary / overview', nullable: true })
  summary!: string | null;

  @ApiProperty({ type: [String], description: 'Bullet points / achievements' })
  highlights!: string[];

  @ApiProperty({ description: 'Manual sort order (ascending)', example: 0 })
  sortOrder!: number;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    description: 'Extensible key/value metadata',
  })
  metadata!: Record<string, string>;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt!: Date;
}
