import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export function trimStringValue({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export function trimToNullValue({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export class ApplicantProfileLinkDto {
  @ApiProperty({
    example: 'LinkedIn',
    description: 'Accessible display label for the link',
    minLength: 1,
    maxLength: 60,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Link label must be a string' })
  @MinLength(1, { message: 'Link label must not be empty' })
  @MaxLength(60, { message: 'Link label must be at most 60 characters' })
  label!: string;

  @ApiProperty({
    example: 'https://linkedin.com/in/janedoe',
    description: 'Link URL (http or https only)',
    maxLength: 2048,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Link URL must be a string' })
  @MaxLength(2048, { message: 'Link URL must be at most 2048 characters' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'Link URL must be a valid http or https URL' },
  )
  url!: string;

  @ApiPropertyOptional({ example: 'linkedin', description: 'Optional semantic link type', minLength: 1, maxLength: 40 })
  @IsOptional()
  @Transform(trimStringValue)
  @IsString({ message: 'Link type must be a string' })
  @MinLength(1, { message: 'Link type must not be empty' })
  @MaxLength(40, { message: 'Link type must be at most 40 characters' })
  type?: string;
}

export class ApplicantProfileCustomFieldDto {
  @ApiProperty({
    example: 'Work Authorization',
    description: 'Descriptive label for the custom field',
    minLength: 1,
    maxLength: 80,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Custom field label must be a string' })
  @MinLength(1, { message: 'Custom field label must not be empty' })
  @MaxLength(80, { message: 'Custom field label must be at most 80 characters' })
  label!: string;

  @ApiProperty({
    example: 'Authorized to work in the Philippines',
    description: 'Value for the custom field',
    minLength: 1,
    maxLength: 500,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Custom field value must be a string' })
  @MinLength(1, { message: 'Custom field value must not be empty' })
  @MaxLength(500, { message: 'Custom field value must be at most 500 characters' })
  value!: string;
}
