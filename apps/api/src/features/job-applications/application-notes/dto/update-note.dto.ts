import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const MAX_NOTE_LENGTH = 10_000;

export class UpdateNoteDto {
  @ApiPropertyOptional({
    example: 'Updated note content',
    minLength: 1,
    maxLength: MAX_NOTE_LENGTH,
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_NOTE_LENGTH)
  content?: string;
}
