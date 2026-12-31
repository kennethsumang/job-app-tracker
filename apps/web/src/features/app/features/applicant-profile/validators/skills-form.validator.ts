import { z } from 'zod'
import type {
  ApplicantSkill,
  FormSkillRow,
  SkillProficiency,
  SkillsFormInput,
  SyncSkillItemPayload,
  SyncSkillsPayload,
} from '@/features/app/features/applicant-profile/types'
import { BaseValidator } from '@/features/core/base.validator'

export const SKILL_PROFICIENCIES: readonly SkillProficiency[] = [
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
  'EXPERT',
] as const

export const SKILL_LIMITS = {
  maxItems: 100,
  nameMax: 80,
  categoryMax: 80,
} as const

const SKILL_PROFICIENCY_SET = new Set<string>(SKILL_PROFICIENCIES)

const formSkillRowSchema = z.object({
  _key: z.string(),
  id: z.string().optional(),
  name: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Skill name is required.',
    })
    .refine((value) => value.trim().length <= SKILL_LIMITS.nameMax, {
      message: `Skill name must be at most ${SKILL_LIMITS.nameMax} characters.`,
    }),
  category: z
    .string()
    .refine((value) => value.trim().length <= SKILL_LIMITS.categoryMax, {
      message: `Category must be at most ${SKILL_LIMITS.categoryMax} characters.`,
    }),
  proficiency: z
    .string()
    .refine((value) => value === '' || SKILL_PROFICIENCY_SET.has(value), {
      message: 'Select a valid proficiency level.',
    }),
})

export const skillsFormSchema = z
  .object({
    items: z
      .array(formSkillRowSchema)
      .max(SKILL_LIMITS.maxItems, {
        message: `You can store at most ${SKILL_LIMITS.maxItems} skills.`,
      }),
  })
  .superRefine((data, ctx) => {
    const seen = new Map<string, number>()

    data.items.forEach((item, index) => {
      const normalized = item.name.trim().toLowerCase()
      if (!normalized) return
      if (seen.has(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items', index, 'name'],
          message: 'Duplicate skill name.',
        })
      } else {
        seen.set(normalized, index)
      }
    })
  })

let nextRowKeyCounter = 0

function generateRowKey(prefix: string): string {
  nextRowKeyCounter += 1
  return `${prefix}-${Date.now()}-${nextRowKeyCounter}`
}

/** Creates a new client-side skill row with a stable React key. */
export function createSkillRow(
  name: string,
  category = '',
  proficiency: SkillProficiency | '' = '',
): FormSkillRow {
  return {
    _key: generateRowKey('skill'),
    name: name.trim(),
    category: category.trim(),
    proficiency,
  }
}

/** Maps API skill records into form input state. */
export function skillsToFormInput(skills: ApplicantSkill[]): SkillsFormInput {
  return {
    items: skills.map((item) => ({
      _key: item.id,
      id: item.id,
      name: item.name,
      category: item.category ?? '',
      proficiency: item.proficiency ?? '',
    })),
  }
}

/** Converts form state into the canonical API sync payload. */
export function toSyncSkillsPayload(
  input: SkillsFormInput,
): SyncSkillsPayload {
  const items: SyncSkillItemPayload[] = input.items.map((item, index) => {
    const trimmedCategory = item.category.trim()
    return {
      ...(item.id ? { id: item.id } : {}),
      name: item.name.trim(),
      category: trimmedCategory.length > 0 ? trimmedCategory : null,
      proficiency: item.proficiency ? (item.proficiency as SkillProficiency) : null,
      sortOrder: index,
    }
  })

  return { items }
}

/** Validator for the Skills tab form. */
export class SkillsFormValidator extends BaseValidator<SkillsFormInput> {
  protected readonly schema = skillsFormSchema as z.ZodType<SkillsFormInput>
}
