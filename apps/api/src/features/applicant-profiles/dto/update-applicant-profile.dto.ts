import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  ApplicantProfileCustomFieldDto,
  ApplicantProfileLinkDto,
  trimToNullValue,
} from './applicant-profile-nested.dto';

const PHONE_PATTERN = /^\+?[0-9\s().-]{7,30}$/;

export class UpdateApplicantProfileDto {
  @ApiPropertyOptional({
    example: 'Jane Doe',
    description: 'Full name as shown on the applicant resume (set to null or empty string to clear)',
    nullable: true,
    minLength: 1,
    maxLength: 120,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Full name must be a string' })
  @MinLength(1, { message: 'Full name must not be empty' })
  @MaxLength(120, { message: 'Full name must be at most 120 characters' })
  fullName?: string | null;

  @ApiPropertyOptional({
    example: 'Senior Full-Stack Engineer',
    description: 'Professional headline (set to null or empty string to clear)',
    nullable: true,
    minLength: 1,
    maxLength: 200,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Headline must be a string' })
  @MinLength(1, { message: 'Headline must not be empty' })
  @MaxLength(200, { message: 'Headline must be at most 200 characters' })
  headline?: string | null;

  @ApiPropertyOptional({
    example: 'Full-stack engineer with 7+ years of experience building scalable web applications.',
    description: 'Professional summary or bio (set to null or empty string to clear)',
    nullable: true,
    minLength: 1,
    maxLength: 5000,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Summary must be a string' })
  @MinLength(1, { message: 'Summary must not be empty' })
  @MaxLength(5000, { message: 'Summary must be at most 5000 characters' })
  summary?: string | null;

  @ApiPropertyOptional({
    example: 'jane.doe@example.com',
    description: 'Applicant contact email address (set to null or empty string to clear)',
    nullable: true,
    maxLength: 254,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Email must be a string' })
  @MaxLength(254, { message: 'Email must be at most 254 characters' })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email?: string | null;

  @ApiPropertyOptional({
    example: '+63 917 123 4567',
    description: 'Applicant contact phone number (set to null or empty string to clear)',
    nullable: true,
    maxLength: 30,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Phone number must be a string' })
  @MaxLength(30, { message: 'Phone number must be at most 30 characters' })
  @Matches(PHONE_PATTERN, {
    message:
      'Phone number must be 7 to 30 characters and contain only digits, spaces, parentheses, hyphens, dots, or a leading +',
  })
  phone?: string | null;

  @ApiPropertyOptional({
    example: 'Manila, Philippines',
    description: 'Applicant location (set to null or empty string to clear)',
    nullable: true,
    minLength: 1,
    maxLength: 200,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Location must be a string' })
  @MinLength(1, { message: 'Location must not be empty' })
  @MaxLength(200, { message: 'Location must be at most 200 characters' })
  location?: string | null;

  @ApiPropertyOptional({
    type: [ApplicantProfileLinkDto],
    description: 'External links such as LinkedIn, GitHub, or portfolio (max 20)',
    maxItems: 20,
  })
  @IsOptional()
  @IsArray({ message: 'Links must be an array' })
  @ArrayMaxSize(20, { message: 'You can store at most 20 links' })
  @ValidateNested({ each: true })
  @Type(() => ApplicantProfileLinkDto)
  links?: ApplicantProfileLinkDto[];

  @ApiPropertyOptional({
    type: [ApplicantProfileCustomFieldDto],
    description: 'Additional custom profile fields as label/value pairs (max 30)',
    maxItems: 30,
  })
  @IsOptional()
  @IsArray({ message: 'Custom fields must be an array' })
  @ArrayMaxSize(30, { message: 'You can store at most 30 custom fields' })
  @ValidateNested({ each: true })
  @Type(() => ApplicantProfileCustomFieldDto)
  customFields?: ApplicantProfileCustomFieldDto[];
}
