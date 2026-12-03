import { ApiProperty } from '@nestjs/swagger';
import type { InterviewType } from '../types';

const INTERVIEW_TYPES: InterviewType[] = ['SCREENING', 'PHONE', 'TECHNICAL', 'FINAL', 'HR', 'OTHER'];

/**
 * Swagger documentation model for an interview response.
 * Mirrors the `JobApplicationInterview` interface returned by the service.
 */
export class InterviewResponse {
  @ApiProperty({ description: 'Interview ID (cuid2)', example: 'clx4f8g2h0000intervw12' })
  id!: string;

  @ApiProperty({ description: 'Parent application ID (cuid2)', example: 'clx4f8g2h0000abcdefghij' })
  applicationId!: string;

  @ApiProperty({ enum: INTERVIEW_TYPES, example: 'TECHNICAL' })
  type!: InterviewType;

  @ApiProperty({
    nullable: true,
    format: 'date-time',
    description: 'When the interview is scheduled',
    example: '2026-09-15T14:00:00.000Z',
  })
  scheduledAt!: Date | null;

  @ApiProperty({ nullable: true, description: 'IANA timezone name', example: 'America/New_York' })
  timezone!: string | null;

  @ApiProperty({ nullable: true, example: '123 Main St, Suite 400, New York' })
  location!: string | null;

  @ApiProperty({ nullable: true, example: 'Bring a laptop for the live coding round' })
  notes!: string | null;

  @ApiProperty({ format: 'date-time', example: '2026-09-09T10:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ nullable: true, format: 'date-time', example: '2026-09-09T11:00:00.000Z' })
  updatedAt!: Date | null;
}
