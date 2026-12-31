import type {
  ApplicantWorkExperience,
  SyncWorkExperiencesPayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

/**
 * WorkExperiencesService
 * Single entry point for the `/applicant-profiles/me/work-experiences` API
 * endpoints, consumed by the TanStack Query hooks in this feature.
 */
class WorkExperiencesService {
  /** Lists all work experiences for the authenticated user's applicant profile. */
  listWorkExperiences(): Promise<ApplicantWorkExperience[]> {
    return api.get<ApplicantWorkExperience[]>(
      '/applicant-profiles/me/work-experiences',
    )
  }

  /** Atomically replaces the authenticated user's work experiences list. */
  syncWorkExperiences(
    payload: SyncWorkExperiencesPayload,
  ): Promise<ApplicantWorkExperience[]> {
    return api.put<ApplicantWorkExperience[]>(
      '/applicant-profiles/me/work-experiences',
      payload,
    )
  }
}

export { WorkExperiencesService }

/** Shared instance used by the work experiences query hooks. */
export const workExperiencesService = new WorkExperiencesService()
