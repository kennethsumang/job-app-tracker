import { ApiProperty } from '@nestjs/swagger';

export class NoteResponse {
  @ApiProperty({ description: 'Note ID (cuid2)', example: 'clx4f8g2h0000noteid12345' })
  id!: string;

  @ApiProperty({ description: 'Parent application ID (cuid2)', example: 'clx4f8g2h0000abcdefghij' })
  applicationId!: string;

  @ApiProperty({ example: 'Recruiter said they will follow up next week' })
  content!: string;

  @ApiProperty({ format: 'date-time', example: '2026-09-09T10:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time', example: '2026-09-09T11:00:00.000Z' })
  updatedAt!: Date;
}
