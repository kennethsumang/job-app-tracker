import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CredentialResponse } from '../credentials/responses/credential.response';
import { EducationResponse } from '../educations/responses/education.response';
import { SkillResponse } from '../skills/responses/skill.response';
import { WorkExperienceResponse } from '../work-experiences/responses/work-experience.response';

export class ApplicantProfileLinkResponse {
  @ApiProperty({ description: 'Accessible display label for the link', example: 'LinkedIn' })
  label!: string;

  @ApiProperty({ description: 'Link URL (http or https)', example: 'https://linkedin.com/in/janedoe' })
  url!: string;

  @ApiPropertyOptional({ description: 'Optional semantic link type', example: 'linkedin' })
  type?: string;
}

export class ApplicantProfileCustomFieldResponse {
  @ApiProperty({ description: 'Descriptive label for the custom field', example: 'Work Authorization' })
  label!: string;

  @ApiProperty({ description: 'Value for the custom field', example: 'Authorized to work in the Philippines' })
  value!: string;
}

/**
 * Swagger documentation model for the applicant profile response.
 * Mirrors the `ApplicantProfile` interface returned by `ApplicantProfilesService`.
 */
export class ApplicantProfileResponse {
  @ApiProperty({ description: 'Unique applicant profile identifier (cuid2)', example: 'clx9abc123def456' })
  id!: string;

  @ApiPropertyOptional({ description: 'Full name as shown on resume', example: 'Jane Doe', nullable: true })
  fullName!: string | null;

  @ApiPropertyOptional({ description: 'Professional headline', example: 'Senior Full-Stack Engineer', nullable: true })
  headline!: string | null;

  @ApiPropertyOptional({
    description: 'Professional summary or bio',
    example: 'Full-stack engineer with 7+ years of experience building scalable web applications.',
    nullable: true,
  })
  summary!: string | null;

  @ApiPropertyOptional({ description: 'Contact email address', example: 'jane.doe@example.com', nullable: true })
  email!: string | null;

  @ApiPropertyOptional({ description: 'Contact phone number', example: '+63 917 123 4567', nullable: true })
  phone!: string | null;

  @ApiPropertyOptional({ description: 'Location', example: 'Manila, Philippines', nullable: true })
  location!: string | null;

  @ApiProperty({ type: [ApplicantProfileLinkResponse], description: 'External links (LinkedIn, GitHub, portfolio)' })
  links!: ApplicantProfileLinkResponse[];

  @ApiProperty({ type: [ApplicantProfileCustomFieldResponse], description: 'Additional custom profile fields' })
  customFields!: ApplicantProfileCustomFieldResponse[];

  @ApiProperty({ description: 'Timestamp when the profile was created', example: '2026-12-25T12:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ description: 'Timestamp when the profile was last updated', example: '2026-12-25T12:00:00.000Z' })
  updatedAt!: Date;
}

/**
 * Swagger documentation model for the full applicant profile response including
 * work experiences, educations, credentials, and skills.
 */
export class FullApplicantProfileResponse extends ApplicantProfileResponse {
  @ApiProperty({ type: [WorkExperienceResponse], description: 'Ordered work experience entries' })
  workExperiences!: WorkExperienceResponse[];

  @ApiProperty({ type: [EducationResponse], description: 'Ordered education entries' })
  educations!: EducationResponse[];

  @ApiProperty({ type: [CredentialResponse], description: 'Ordered certification and license entries' })
  credentials!: CredentialResponse[];

  @ApiProperty({ type: [SkillResponse], description: 'Ordered skill entries' })
  skills!: SkillResponse[];
}
