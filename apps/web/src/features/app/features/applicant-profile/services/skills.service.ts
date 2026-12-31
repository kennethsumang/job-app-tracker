import type {
  ApplicantSkill,
  SyncSkillsPayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

/**
 * SkillsService
 * Single entry point for the `/applicant-profiles/me/skills` API
 * endpoints, consumed by the TanStack Query hooks in this feature.
 */
class SkillsService {
  /** Lists all skills for the authenticated user's applicant profile. */
  listSkills(): Promise<ApplicantSkill[]> {
    return api.get<ApplicantSkill[]>('/applicant-profiles/me/skills')
  }

  /** Atomically replaces the authenticated user's skills list. */
  syncSkills(payload: SyncSkillsPayload): Promise<ApplicantSkill[]> {
    return api.put<ApplicantSkill[]>('/applicant-profiles/me/skills', payload)
  }
}

export { SkillsService }

/** Shared instance used by the skills query hooks. */
export const skillsService = new SkillsService()
