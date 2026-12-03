import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateNoteDto {
  @ApiProperty({ example: 'Recruiter said they will follow up next week', minLength: 1 })
  @IsString()
  @MinLength(1)
  content!: string;
}
