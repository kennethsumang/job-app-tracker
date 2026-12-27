import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { applicantProfileKeys } from '@/features/app/features/applicant-profile/hooks/use-applicant-profile'
import { educationsService } from '@/features/app/features/applicant-profile/services/educations.service'
import type {
  ApplicantEducation,
  SyncEducationsPayload,
} from '@/features/app/features/applicant-profile/types'
import { ApiError } from '@/lib/api.library'

/** Cache keys for the applicant educations domain. */
export const educationsKeys = {
  all: ['applicant-profile', 'educations'] as const,
}

/** Fetches the authenticated user's educations list. */
export function useEducations(enabled = true) {
  return useQuery<ApplicantEducation[]>({
    queryKey: educationsKeys.all,
    queryFn: () => educationsService.listEducations(),
    enabled,
    retry: (failureCount, error) => {
      // Do not retry client errors (e.g. 401 session expired, 400, 403, 404).
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Atomically syncs educations and updates the query cache. */
export function useSyncEducations() {
  const queryClient = useQueryClient()

  return useMutation<ApplicantEducation[], Error, SyncEducationsPayload>({
    mutationFn: (payload) => educationsService.syncEducations(payload),
    onSuccess: (synced) => {
      queryClient.setQueryData(educationsKeys.all, synced)
      void queryClient.invalidateQueries({
        queryKey: applicantProfileKeys.full,
      })
      void queryClient.invalidateQueries({
        queryKey: applicantProfileKeys.full,
      })
    },
    throwOnError: false,
  })
}
