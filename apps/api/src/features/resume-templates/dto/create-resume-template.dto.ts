import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsLexicalEditorState } from '../validators/is-lexical-editor-state.validator';

export const RESUME_PAGE_SIZES = ['A4', 'LETTER', 'LEGAL'] as const;
export type ResumePageSize = (typeof RESUME_PAGE_SIZES)[number];

export class CreateResumeTemplateDto {
  @ApiProperty({
    example: 'Full-Stack Engineer Resume',
    description: 'Human-readable template name',
    minLength: 1,
    maxLength: 120,
  })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Template name must be a string' })
  @MinLength(1, { message: 'Template name must not be empty' })
  @MaxLength(120, { message: 'Template name must be at most 120 characters' })
  name!: string;

  @ApiPropertyOptional({
    enum: RESUME_PAGE_SIZES,
    default: 'A4',
    description: 'Target page size used for document preview and PDF export',
  })
  @IsOptional()
  @IsIn(RESUME_PAGE_SIZES, { message: 'Page size must be one of A4, LETTER, or LEGAL' })
  pageSize?: ResumePageSize;

  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    description: 'Serialized Lexical editor state JSON (no binary/PDF data)',
    example: {
      root: {
        type: 'root',
        children: [],
        direction: null,
        format: '',
        indent: 0,
        version: 1,
      },
    },
  })
  @IsLexicalEditorState()
  content!: Record<string, unknown>;
}
