import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

const MAX_NOTE_LENGTH = 10_000;

export class CreateNoteDto {
  @ApiProperty({
    example: 'Recruiter said they will follow up next week',
    minLength: 1,
    maxLength: MAX_NOTE_LENGTH,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_NOTE_LENGTH)
  content!: string;
}
