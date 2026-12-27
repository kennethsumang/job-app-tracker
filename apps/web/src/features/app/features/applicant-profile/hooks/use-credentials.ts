import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { applicantProfileKeys } from '@/features/app/features/applicant-profile/hooks/use-applicant-profile'
import { credentialsService } from '@/features/app/features/applicant-profile/services/credentials.service'
import type {
  ApplicantCredential,
  SyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/types'
import { ApiError } from '@/lib/api.library'

/** Cache keys for the applicant credentials domain. */
export const credentialsKeys = {
  all: ['applicant-profile', 'credentials'] as const,
}

/** Fetches the authenticated user's credentials list. */
export function useCredentials(enabled = true) {
  return useQuery<ApplicantCredential[]>({
    queryKey: credentialsKeys.all,
    queryFn: () => credentialsService.listCredentials(),
    enabled,
    retry: (failureCount, error) => {
      // Do not retry client errors (e.g. 401 session expired, 400, 403, 404).
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Atomically syncs credentials and updates the query cache. */
export function useSyncCredentials() {
  const queryClient = useQueryClient()

  return useMutation<ApplicantCredential[], Error, SyncCredentialsPayload>({
    mutationFn: (payload) => credentialsService.syncCredentials(payload),
    onSuccess: (synced) => {
      queryClient.setQueryData(credentialsKeys.all, synced)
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
