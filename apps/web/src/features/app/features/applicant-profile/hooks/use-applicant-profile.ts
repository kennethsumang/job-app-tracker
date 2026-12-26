import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { applicantProfileService } from '@/features/app/features/applicant-profile/services/applicant-profile.service'
import type {
  ApplicantProfile,
  FullApplicantProfile,
  UpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/types'
import { ApiError } from '@/lib/api.library'

/**
 * Cache key for the applicant profile query. Each user has a single profile,
 * so one key covers the entire domain.
 */
export const applicantProfileKeys = {
  all: ['applicant-profile'] as const,
  full: ['applicant-profile', 'full'] as const,
}

/** Fetches the authenticated user's applicant profile. */
export function useApplicantProfile(enabled = true) {
  return useQuery<ApplicantProfile>({
    queryKey: applicantProfileKeys.all,
    queryFn: () => applicantProfileService.fetchProfile(),
    enabled,
    retry: (failureCount, error) => {
      // Do not retry client errors (e.g. 401 session expired, 400, 403, 404).
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Fetches the authenticated user's full applicant profile including work experiences, educations, and credentials. */
export function useFullApplicantProfile(enabled = true) {
  return useQuery<FullApplicantProfile>({
    queryKey: applicantProfileKeys.full,
    queryFn: () => applicantProfileService.fetchFullProfile(),
    enabled,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Updates the applicant profile and synchronizes the query cache. */
export function useUpdateApplicantProfile() {
  const queryClient = useQueryClient()

  return useMutation<ApplicantProfile, Error, UpdateApplicantProfilePayload>({
    mutationFn: (payload) => applicantProfileService.updateProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(applicantProfileKeys.all, updated)
      void queryClient.invalidateQueries({
        queryKey: applicantProfileKeys.full,
      })
    },
    throwOnError: false,
  })
}

/** Resets the applicant profile to empty defaults and synchronizes the cache. */
export function useResetApplicantProfile() {
  const queryClient = useQueryClient()

  return useMutation<ApplicantProfile, Error>({
    mutationFn: () => applicantProfileService.resetProfile(),
    onSuccess: (reset) => {
      queryClient.setQueryData(applicantProfileKeys.all, reset)
      void queryClient.invalidateQueries({
        queryKey: applicantProfileKeys.full,
      })
    },
    throwOnError: false,
  })
}
