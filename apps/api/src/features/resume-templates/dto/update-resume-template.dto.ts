import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsLexicalEditorState } from '../validators/is-lexical-editor-state.validator';
import { RESUME_PAGE_SIZES, type ResumePageSize } from './create-resume-template.dto';

export class UpdateResumeTemplateDto {
  @ApiPropertyOptional({
    example: 'Senior Frontend Resume',
    description: 'Updated template name',
    minLength: 1,
    maxLength: 120,
  })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString({ message: 'Template name must be a string' })
  @MinLength(1, { message: 'Template name must not be empty' })
  @MaxLength(120, { message: 'Template name must be at most 120 characters' })
  name?: string;

  @ApiPropertyOptional({
    enum: RESUME_PAGE_SIZES,
    description: 'Updated target page size',
  })
  @IsOptional()
  @IsIn(RESUME_PAGE_SIZES, { message: 'Page size must be one of A4, LETTER, or LEGAL' })
  pageSize?: ResumePageSize;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: true,
    description: 'Updated serialized Lexical editor state JSON',
  })
  @IsOptional()
  @IsLexicalEditorState()
  content?: Record<string, unknown>;
}
