import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CREDENTIAL_TYPES, type CredentialType } from '../dto/sync-credentials.dto';

/**
 * Swagger documentation model for a single applicant credential response.
 * Intentionally omits `profileId` for identifier minimization.
 */
export class CredentialResponse {
  @ApiProperty({ description: 'Unique credential identifier (cuid2)', example: 'clx9cred123abc' })
  id!: string;

  @ApiProperty({ enum: CREDENTIAL_TYPES, description: 'Credential type', example: 'CERTIFICATION' })
  type!: CredentialType;

  @ApiProperty({ description: 'Credential or license name', example: 'AWS Certified Solutions Architect' })
  name!: string;

  @ApiProperty({ description: 'Issuing organization', example: 'Amazon Web Services' })
  issuingOrganization!: string;

  @ApiPropertyOptional({ description: 'License or certificate number', example: 'AWS-SAA-123456', nullable: true })
  credentialId!: string | null;

  @ApiPropertyOptional({
    description: 'Verification URL (http or https)',
    example: 'https://www.credly.com/badges/example',
    nullable: true,
  })
  credentialUrl!: string | null;

  @ApiPropertyOptional({ description: 'Issue date (YYYY-MM-DD)', example: '2024-03-15', nullable: true })
  issuedAt!: string | null;

  @ApiPropertyOptional({ description: 'Expiration date (YYYY-MM-DD)', example: '2027-03-15', nullable: true })
  expiresAt!: string | null;

  @ApiProperty({ description: 'Whether the credential never expires', example: false })
  doesNotExpire!: boolean;

  @ApiProperty({ description: 'Manual sort order (ascending)', example: 0 })
  sortOrder!: number;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    description: 'Extensible key/value metadata',
  })
  metadata!: Record<string, string>;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt!: Date;
}
