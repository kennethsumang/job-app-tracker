import type { ApplicantSkill } from '@/features/app/features/applicant-profile/types'
import {
  createSkillRow,
  SKILL_LIMITS,
  SkillsFormValidator,
  skillsToFormInput,
  toSyncSkillsPayload,
} from '@/features/app/features/applicant-profile/validators/skills-form.validator'

describe('SkillsFormValidator', () => {
  const validator = new SkillsFormValidator()

  it('accepts valid predefined and custom skills with custom categories', () => {
    const result = validator.validate({
      items: [
        createSkillRow('TypeScript', 'Languages', 'ADVANCED'),
        createSkillRow('Custom Proprietary Tool', 'Internal Systems', ''),
      ],
    })

    expect(result.success).toBe(true)
  })

  it('rejects empty skill names and names exceeding max length', () => {
    const emptyResult = validator.validate({
      items: [createSkillRow('   ', 'Languages', '')],
    })
    expect(emptyResult.success).toBe(false)
    if (!emptyResult.success) {
      expect(emptyResult.errors['items.0.name']).toBeDefined()
    }

    const longResult = validator.validate({
      items: [createSkillRow('a'.repeat(SKILL_LIMITS.nameMax + 1), '', '')],
    })
    expect(longResult.success).toBe(false)
    if (!longResult.success) {
      expect(longResult.errors['items.0.name']).toBeDefined()
    }
  })

  it('rejects case-insensitive duplicate skill names', () => {
    const result = validator.validate({
      items: [
        createSkillRow('React', 'Frameworks & Libraries', ''),
        createSkillRow('react', 'Frontend', ''),
      ],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.1.name']).toBeDefined()
    }
  })

  it('converts API skills to form input and back to sync payload cleanly', () => {
    const apiSkills: ApplicantSkill[] = [
      {
        id: 'skill-1',
        name: 'TypeScript',
        category: 'Languages',
        proficiency: 'ADVANCED',
        sortOrder: 0,
        createdAt: '2026-12-31T00:00:00.000Z',
        updatedAt: '2026-12-31T00:00:00.000Z',
      },
      {
        id: 'skill-2',
        name: 'Custom Tool',
        category: null,
        proficiency: null,
        sortOrder: 1,
        createdAt: '2026-12-31T00:00:00.000Z',
        updatedAt: '2026-12-31T00:00:00.000Z',
      },
    ]

    const formInput = skillsToFormInput(apiSkills)
    expect(formInput.items).toHaveLength(2)
    expect(formInput.items[1].category).toBe('')
    expect(formInput.items[1].proficiency).toBe('')

    const payload = toSyncSkillsPayload(formInput)
    expect(payload).toEqual({
      items: [
        {
          id: 'skill-1',
          name: 'TypeScript',
          category: 'Languages',
          proficiency: 'ADVANCED',
          sortOrder: 0,
        },
        {
          id: 'skill-2',
          name: 'Custom Tool',
          category: null,
          proficiency: null,
          sortOrder: 1,
        },
      ],
    })
  })
})
