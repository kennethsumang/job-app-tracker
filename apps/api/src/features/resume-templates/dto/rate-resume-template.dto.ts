import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const MIN_RESUME_RATING_TEXT_LENGTH = 20;
export const MAX_RESUME_RATING_TEXT_LENGTH = 25_000;
export const MAX_RESUME_RATING_TITLE_LENGTH = 120;

export class RateResumeTemplateDto {
  @ApiProperty({
    description: 'Resolved plain-text resume content (with applicant profile fields already substituted)',
    minLength: MIN_RESUME_RATING_TEXT_LENGTH,
    maxLength: MAX_RESUME_RATING_TEXT_LENGTH,
    example: 'Jane Doe\nSenior Software Engineer\nBuilt scalable NestJS and React platforms...',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : value,
  )
  @IsString({ message: 'Resume text must be a string' })
  @MinLength(MIN_RESUME_RATING_TEXT_LENGTH, {
    message: `Resume text must be at least ${MIN_RESUME_RATING_TEXT_LENGTH} characters`,
  })
  @MaxLength(MAX_RESUME_RATING_TEXT_LENGTH, {
    message: `Resume text must be at most ${MAX_RESUME_RATING_TEXT_LENGTH} characters`,
  })
  text!: string;

  @ApiPropertyOptional({
    description: 'Optional resume title for context',
    maxLength: MAX_RESUME_RATING_TITLE_LENGTH,
    example: 'Senior Full-Stack Engineer Resume',
  })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsOptional()
  @IsString({ message: 'Resume title must be a string' })
  @MaxLength(MAX_RESUME_RATING_TITLE_LENGTH, {
    message: `Resume title must be at most ${MAX_RESUME_RATING_TITLE_LENGTH} characters`,
  })
  title?: string;
}
