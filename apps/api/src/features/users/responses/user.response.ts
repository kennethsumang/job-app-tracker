import { ApiProperty } from '@nestjs/swagger';

/**
 * Swagger documentation model for the authenticated user profile response.
 * Mirrors the `UserProfile` type (a `users` table row) returned by the service.
 */
export class UserResponse {
  @ApiProperty({ description: 'User ID (cuid2)', example: 'clx4f8g2h0000user12345' })
  id!: string;

  @ApiProperty({ nullable: true, example: 'Kenneth Sumang' })
  name!: string | null;

  @ApiProperty({ example: 'kenneth@example.com' })
  email!: string;

  @ApiProperty({ description: 'Whether the email has been verified', example: true })
  emailVerified!: boolean;

  @ApiProperty({ nullable: true, description: 'Avatar image URL', example: null })
  image!: string | null;

  @ApiProperty({ description: '3-char ISO currency code', example: 'PHP' })
  defaultCurrency!: string;

  @ApiProperty({ format: 'date-time', example: '2026-08-01T08:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time', example: '2026-09-08T16:30:00.000Z' })
  updatedAt!: Date;
}
