import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { applicantProfileKeys } from '@/features/app/features/applicant-profile/hooks/use-applicant-profile'
import { workExperiencesService } from '@/features/app/features/applicant-profile/services/work-experiences.service'
import type {
  ApplicantWorkExperience,
  SyncWorkExperiencesPayload,
} from '@/features/app/features/applicant-profile/types'
import { ApiError } from '@/lib/api.library'

/** Cache keys for the applicant work experiences domain. */
export const workExperiencesKeys = {
  all: ['applicant-profile', 'work-experiences'] as const,
}

/** Fetches the authenticated user's work experiences list. */
export function useWorkExperiences(enabled = true) {
  return useQuery<ApplicantWorkExperience[]>({
    queryKey: workExperiencesKeys.all,
    queryFn: () => workExperiencesService.listWorkExperiences(),
    enabled,
    retry: (failureCount, error) => {
      // Do not retry client errors (e.g. 401 session expired, 400, 403, 404).
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Atomically syncs work experiences and updates the query cache. */
export function useSyncWorkExperiences() {
  const queryClient = useQueryClient()

  return useMutation<
    ApplicantWorkExperience[],
    Error,
    SyncWorkExperiencesPayload
  >({
    mutationFn: (payload) =>
      workExperiencesService.syncWorkExperiences(payload),
    onSuccess: (synced) => {
      queryClient.setQueryData(workExperiencesKeys.all, synced)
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
