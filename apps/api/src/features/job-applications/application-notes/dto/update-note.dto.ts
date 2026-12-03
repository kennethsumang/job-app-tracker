import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateNoteDto {
  @ApiPropertyOptional({ example: 'Updated note content', minLength: 1 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}
