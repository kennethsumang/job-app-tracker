import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SKILL_PROFICIENCIES, type SkillProficiency } from '../dto/sync-skills.dto';

/**
 * Swagger documentation model for a single applicant skill response.
 * Mirrors the `ApplicantSkill` interface returned by `SkillsService`.
 */
export class SkillResponse {
  @ApiProperty({ description: 'Unique skill record identifier (cuid2)', example: 'clx9skill123abc' })
  id!: string;

  @ApiProperty({ description: 'Skill name', example: 'TypeScript' })
  name!: string;

  @ApiPropertyOptional({ description: 'Optional category grouping', example: 'Languages', nullable: true })
  category!: string | null;

  @ApiPropertyOptional({
    enum: SKILL_PROFICIENCIES,
    description: 'Optional proficiency level',
    example: 'ADVANCED',
    nullable: true,
  })
  proficiency!: SkillProficiency | null;

  @ApiProperty({ description: 'Display order (0-based, ascending)', example: 0 })
  sortOrder!: number;

  @ApiProperty({ description: 'Creation timestamp', example: '2026-12-31T10:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update timestamp', example: '2026-12-31T10:00:00.000Z' })
  updatedAt!: Date;
}
