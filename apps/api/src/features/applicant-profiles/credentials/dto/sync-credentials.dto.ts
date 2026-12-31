import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { trimStringValue, trimToNullValue } from '../../dto/applicant-profile-nested.dto';
import { IsIsoDateOnly, IsSafeStringRecord } from '../../work-experiences/validators/work-experience-validators';

export type CredentialType = 'CERTIFICATION' | 'LICENSE';

export const CREDENTIAL_TYPES: CredentialType[] = ['CERTIFICATION', 'LICENSE'];

export const CREDENTIAL_LIMITS = {
  nameMax: 200,
  issuingOrganizationMax: 200,
  credentialIdMax: 120,
  credentialUrlMax: 2048,
  maxSortOrder: 10_000,
  maxCredentialsPerProfile: 50,
} as const;

export class SyncCredentialItemDto {
  @ApiPropertyOptional({
    example: 'clx9cred123abc',
    description: 'Existing credential ID (cuid2). Omit for newly added items.',
    maxLength: 64,
  })
  @IsOptional()
  @Transform(trimStringValue)
  @IsString({ message: 'Credential record id must be a string' })
  @MinLength(1, { message: 'Credential record id must not be empty' })
  @MaxLength(64, { message: 'Credential record id must be at most 64 characters' })
  id?: string;

  @ApiProperty({ enum: CREDENTIAL_TYPES, example: 'CERTIFICATION' })
  @IsEnum(CREDENTIAL_TYPES, { message: 'Credential type must be CERTIFICATION or LICENSE' })
  type!: CredentialType;

  @ApiProperty({
    example: 'AWS Certified Solutions Architect – Associate',
    minLength: 1,
    maxLength: CREDENTIAL_LIMITS.nameMax,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Credential name must be a string' })
  @MinLength(1, { message: 'Credential name must not be empty' })
  @MaxLength(CREDENTIAL_LIMITS.nameMax, {
    message: `Credential name must be at most ${CREDENTIAL_LIMITS.nameMax} characters`,
  })
  name!: string;

  @ApiProperty({
    example: 'Amazon Web Services',
    minLength: 1,
    maxLength: CREDENTIAL_LIMITS.issuingOrganizationMax,
  })
  @Transform(trimStringValue)
  @IsString({ message: 'Issuing organization must be a string' })
  @MinLength(1, { message: 'Issuing organization must not be empty' })
  @MaxLength(CREDENTIAL_LIMITS.issuingOrganizationMax, {
    message: `Issuing organization must be at most ${CREDENTIAL_LIMITS.issuingOrganizationMax} characters`,
  })
  issuingOrganization!: string;

  @ApiPropertyOptional({
    example: 'AWS-SAA-123456',
    description: 'License or certificate number (set to null or empty string to clear)',
    nullable: true,
    maxLength: CREDENTIAL_LIMITS.credentialIdMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Credential ID must be a string' })
  @MaxLength(CREDENTIAL_LIMITS.credentialIdMax, {
    message: `Credential ID must be at most ${CREDENTIAL_LIMITS.credentialIdMax} characters`,
  })
  credentialId?: string | null;

  @ApiPropertyOptional({
    example: 'https://www.credly.com/badges/example',
    description: 'Verification URL (http or https only; set to null or empty string to clear)',
    nullable: true,
    maxLength: CREDENTIAL_LIMITS.credentialUrlMax,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Credential URL must be a string' })
  @MaxLength(CREDENTIAL_LIMITS.credentialUrlMax, {
    message: `Credential URL must be at most ${CREDENTIAL_LIMITS.credentialUrlMax} characters`,
  })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'Credential URL must be a valid http or https URL' },
  )
  credentialUrl?: string | null;

  @ApiPropertyOptional({
    example: '2024-03-15',
    description: 'Issue date in YYYY-MM-DD format (optional)',
    nullable: true,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Issue date must be a string' })
  @IsIsoDateOnly({ message: 'Issue date must be a valid calendar date in YYYY-MM-DD format' })
  issuedAt?: string | null;

  @ApiPropertyOptional({
    example: '2027-03-15',
    description: 'Expiration date in YYYY-MM-DD format (omit or set to null/empty string if doesNotExpire is true)',
    nullable: true,
  })
  @Transform(trimToNullValue)
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString({ message: 'Expiration date must be a string' })
  @IsIsoDateOnly({ message: 'Expiration date must be a valid calendar date in YYYY-MM-DD format' })
  expiresAt?: string | null;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean({ message: 'doesNotExpire must be a boolean' })
  doesNotExpire?: boolean;

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: CREDENTIAL_LIMITS.maxSortOrder })
  @IsOptional()
  @IsInt({ message: 'sortOrder must be an integer' })
  @Min(0, { message: 'sortOrder must be at least 0' })
  @Max(CREDENTIAL_LIMITS.maxSortOrder, {
    message: `sortOrder must be at most ${CREDENTIAL_LIMITS.maxSortOrder}`,
  })
  sortOrder?: number;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { jurisdiction: 'Philippines' },
  })
  @IsOptional()
  @IsSafeStringRecord()
  metadata?: Record<string, string>;
}

export class SyncCredentialsDto {
  @ApiProperty({
    type: [SyncCredentialItemDto],
    description:
      'Complete ordered list of credentials (certifications and licenses). Existing items keep their id; new items omit id; omitted existing items are deleted.',
    maxItems: CREDENTIAL_LIMITS.maxCredentialsPerProfile,
  })
  @IsArray({ message: 'items must be an array of credentials' })
  @ArrayMaxSize(CREDENTIAL_LIMITS.maxCredentialsPerProfile, {
    message: `You can store at most ${CREDENTIAL_LIMITS.maxCredentialsPerProfile} credentials`,
  })
  @ValidateNested({ each: true })
  @Type(() => SyncCredentialItemDto)
  items!: SyncCredentialItemDto[];
}
