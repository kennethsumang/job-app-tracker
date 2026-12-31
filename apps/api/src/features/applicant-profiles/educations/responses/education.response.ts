import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Swagger documentation model for a single applicant education response.
 * Intentionally omits `profileId` for identifier minimization.
 */
export class EducationResponse {
  @ApiProperty({ description: 'Unique education identifier (cuid2)', example: 'clx9edu123abc' })
  id!: string;

  @ApiProperty({ description: 'School, university, or institution name', example: 'University of the Philippines' })
  institution!: string;

  @ApiPropertyOptional({
    description: 'Degree and field of study',
    example: 'B.S. in Computer Science',
    nullable: true,
  })
  program!: string | null;

  @ApiPropertyOptional({ description: 'Institution location', example: 'Quezon City, Philippines', nullable: true })
  location!: string | null;

  @ApiPropertyOptional({ description: 'Start date (YYYY-MM-DD)', example: '2018-08-01', nullable: true })
  startDate!: string | null;

  @ApiPropertyOptional({ description: 'End / graduation date (YYYY-MM-DD)', example: '2022-06-01', nullable: true })
  endDate!: string | null;

  @ApiProperty({ description: 'Whether currently enrolled', example: false })
  isCurrent!: boolean;

  @ApiPropertyOptional({
    description: 'Honors, grades, or academic achievements',
    example: 'Magna Cum Laude, Dean’s Lister',
    nullable: true,
  })
  achievements!: string | null;

  @ApiProperty({ type: [String], description: 'Bullet points (thesis, coursework, activities)' })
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
