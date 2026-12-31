import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SKILL_LIMITS, SyncSkillsDto } from './sync-skills.dto';

async function validateSyncDto(raw: unknown) {
  const dto = plainToInstance(SyncSkillsDto, raw);
  const errors = await validate(dto);
  return { dto, errors };
}

describe('SyncSkillsDto', () => {
  it('accepts valid predefined and custom skills with optional category and proficiency', async () => {
    const { dto, errors } = await validateSyncDto({
      items: [
        {
          id: 'skill-1',
          name: '  TypeScript  ',
          category: '  Languages  ',
          proficiency: 'ADVANCED',
          sortOrder: 0,
        },
        {
          name: '  Custom Proprietary Tool  ',
          category: '  ',
          proficiency: null,
        },
      ],
    });

    expect(errors).toHaveLength(0);
    expect(dto.items[0].name).toBe('TypeScript');
    expect(dto.items[0].category).toBe('Languages');
    expect(dto.items[0].proficiency).toBe('ADVANCED');
    expect(dto.items[1].name).toBe('Custom Proprietary Tool');
    expect(dto.items[1].category).toBeNull();
    expect(dto.items[1].proficiency).toBeNull();
  });

  it('rejects empty or overly long skill names', async () => {
    const { errors: emptyErrors } = await validateSyncDto({
      items: [{ name: '   ' }],
    });
    expect(emptyErrors.length).toBeGreaterThan(0);

    const { errors: longErrors } = await validateSyncDto({
      items: [{ name: 'a'.repeat(SKILL_LIMITS.nameMax + 1) }],
    });
    expect(longErrors.length).toBeGreaterThan(0);
  });

  it('rejects invalid proficiency values', async () => {
    const { errors } = await validateSyncDto({
      items: [{ name: 'TypeScript', proficiency: 'NINJA' }],
    });
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects more than maxSkillsPerProfile items', async () => {
    const items = Array.from({ length: SKILL_LIMITS.maxSkillsPerProfile + 1 }, (_, i) => ({
      name: `Skill ${i}`,
    }));
    const { errors } = await validateSyncDto({ items });
    expect(errors.length).toBeGreaterThan(0);
  });
});
