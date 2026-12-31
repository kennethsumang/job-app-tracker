import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { applicantProfileKeys } from '@/features/app/features/applicant-profile/hooks/use-applicant-profile'
import { skillsService } from '@/features/app/features/applicant-profile/services/skills.service'
import type {
  ApplicantSkill,
  SyncSkillsPayload,
} from '@/features/app/features/applicant-profile/types'
import { ApiError } from '@/lib/api.library'

/** Cache keys for the applicant skills domain. */
export const skillsKeys = {
  all: ['applicant-profile', 'skills'] as const,
}

/** Fetches the authenticated user's skills list. */
export function useSkills(enabled = true) {
  return useQuery<ApplicantSkill[]>({
    queryKey: skillsKeys.all,
    queryFn: () => skillsService.listSkills(),
    enabled,
    retry: (failureCount, error) => {
      // Do not retry client errors (e.g. 401 session expired, 400, 403, 404).
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Atomically syncs skills and updates the query cache. */
export function useSyncSkills() {
  const queryClient = useQueryClient()

  return useMutation<ApplicantSkill[], Error, SyncSkillsPayload>({
    mutationFn: (payload) => skillsService.syncSkills(payload),
    onSuccess: (synced) => {
      queryClient.setQueryData(skillsKeys.all, synced)
      void queryClient.invalidateQueries({
        queryKey: applicantProfileKeys.full,
      })
    },
    throwOnError: false,
  })
}
