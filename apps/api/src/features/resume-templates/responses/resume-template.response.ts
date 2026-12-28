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

export class RateResumeTemplateResponse {
  @ApiProperty({
    example: 8.4,
    minimum: 1,
    maximum: 10,
    description: 'Resume rating from 1.0 to 10.0 with one decimal place',
  })
  rating!: number;

  @ApiProperty({
    example: 'Clear structure and relevant technical experience. Adding quantified achievements would strengthen it.',
    description: 'Concise feedback explaining the rating',
  })
  feedback!: string;
}
