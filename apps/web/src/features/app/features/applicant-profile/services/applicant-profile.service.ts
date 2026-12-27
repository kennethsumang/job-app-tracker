import type {
  ApplicantProfile,
  FullApplicantProfile,
  UpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

/**
 * ApplicantProfileService
 * Single entry point for the `/applicant-profiles/me` API endpoints, consumed
 * by the TanStack Query hooks in this feature.
 */
class ApplicantProfileService {
  /** Fetches the authenticated user's applicant profile. */
  fetchProfile(): Promise<ApplicantProfile> {
    return api.get<ApplicantProfile>('/applicant-profiles/me')
  }

  /** Fetches the authenticated user's full applicant profile with all related collections. */
  fetchFullProfile(): Promise<FullApplicantProfile> {
    return api.get<FullApplicantProfile>('/applicant-profiles/me/full')
  }

  /** Partially updates the authenticated user's applicant profile. */
  updateProfile(
    payload: UpdateApplicantProfilePayload,
  ): Promise<ApplicantProfile> {
    return api.patch<ApplicantProfile>('/applicant-profiles/me', payload)
  }

  /** Resets all applicant profile fields back to empty default values. */
  resetProfile(): Promise<ApplicantProfile> {
    return api.post<ApplicantProfile>('/applicant-profiles/me/reset')
  }
}

export { ApplicantProfileService }

/** Shared instance used by the applicant profile query hooks. */
export const applicantProfileService = new ApplicantProfileService()
