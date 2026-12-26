import type {
  ApplicantEducation,
  SyncEducationsPayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

/**
 * EducationsService
 * Single entry point for the `/applicant-profiles/me/educations` API
 * endpoints, consumed by the TanStack Query hooks in this feature.
 */
class EducationsService {
  /** Lists all educations for the authenticated user's applicant profile. */
  listEducations(): Promise<ApplicantEducation[]> {
    return api.get<ApplicantEducation[]>('/applicant-profiles/me/educations')
  }

  /** Atomically replaces the authenticated user's educations list. */
  syncEducations(
    payload: SyncEducationsPayload,
  ): Promise<ApplicantEducation[]> {
    return api.put<ApplicantEducation[]>(
      '/applicant-profiles/me/educations',
      payload,
    )
  }
}

export { EducationsService }

/** Shared instance used by the educations query hooks. */
export const educationsService = new EducationsService()
