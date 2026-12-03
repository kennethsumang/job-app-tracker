import { ApiProperty } from '@nestjs/swagger';
import type { ApplicationStatus } from '../types';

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

/**
 * Swagger documentation model for a status changelog response.
 * Mirrors the `JobApplicationStatusChangelog` interface returned by the service.
 */
export class StatusChangelogResponse {
  @ApiProperty({ description: 'Changelog ID (cuid2)', example: 'clx4f8g2h0000chnglog34' })
  id!: string;

  @ApiProperty({ description: 'Parent application ID (cuid2)', example: 'clx4f8g2h0000abcdefghij' })
  jobApplicationId!: string;

  @ApiProperty({ enum: APPLICATION_STATUSES, example: 'APPLIED' })
  oldStatus!: ApplicationStatus;

  @ApiProperty({ enum: APPLICATION_STATUSES, example: 'INTERVIEW' })
  newStatus!: ApplicationStatus;

  @ApiProperty({ format: 'date-time', example: '2026-09-01T12:00:00.000Z' })
  createdAt!: Date;
}
