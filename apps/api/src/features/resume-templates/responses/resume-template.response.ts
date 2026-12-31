import { ApiProperty } from '@nestjs/swagger';
import { RESUME_PAGE_SIZES, type ResumePageSize } from '../dto/create-resume-template.dto';

export class ResumeTemplateSummaryResponse {
  @ApiProperty({ example: 'clx123abc456def7890123456' })
  id!: string;

  @ApiProperty({ example: 'Full-Stack Engineer Resume' })
  name!: string;

  @ApiProperty({ enum: RESUME_PAGE_SIZES, example: 'A4' })
  pageSize!: ResumePageSize;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}

export class ResumeTemplateResponse extends ResumeTemplateSummaryResponse {
  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    description: 'Serialized Lexical editor state JSON',
  })
  content!: Record<string, unknown>;
}
