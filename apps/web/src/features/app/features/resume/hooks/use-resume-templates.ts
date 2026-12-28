import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api.library'
import { resumeTemplatesService } from '../services/resume-templates.service'
import type {
  CreateResumeTemplatePayload,
  RateResumeTemplatePayload,
  ResumeTemplate,
  ResumeTemplateRating,
  ResumeTemplateSummary,
  UpdateResumeTemplatePayload,
} from '../types/resume-templates'

export const resumeTemplateKeys = {
  all: ['resume-templates'] as const,
  detail: (id: string) => ['resume-templates', id] as const,
}

/** Lists all saved resume template summaries for the authenticated user. */
export function useResumeTemplates(enabled = true) {
  return useQuery<ResumeTemplateSummary[]>({
    queryKey: resumeTemplateKeys.all,
    queryFn: () => resumeTemplatesService.listTemplates(),
    enabled,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.isClientError) return false
      return failureCount < 2
    },
  })
}

/** Creates a new saved resume template and refreshes the list cache. */
export function useCreateResumeTemplate() {
  const queryClient = useQueryClient()

  return useMutation<ResumeTemplate, Error, CreateResumeTemplatePayload>({
    mutationFn: (payload) => resumeTemplatesService.createTemplate(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(resumeTemplateKeys.detail(created.id), created)
      void queryClient.invalidateQueries({ queryKey: resumeTemplateKeys.all })
    },
    throwOnError: false,
  })
}

/** Updates an existing saved resume template and refreshes the list cache. */
export function useUpdateResumeTemplate() {
  const queryClient = useQueryClient()

  return useMutation<
    ResumeTemplate,
    Error,
    { id: string; payload: UpdateResumeTemplatePayload }
  >({
    mutationFn: ({ id, payload }) =>
      resumeTemplatesService.updateTemplate(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(resumeTemplateKeys.detail(updated.id), updated)
      void queryClient.invalidateQueries({ queryKey: resumeTemplateKeys.all })
    },
    throwOnError: false,
  })
}

/** Permanently deletes a saved resume template and refreshes the list cache. */
export function useDeleteResumeTemplate() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: (id) => resumeTemplatesService.deleteTemplate(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: resumeTemplateKeys.detail(id) })
      void queryClient.invalidateQueries({ queryKey: resumeTemplateKeys.all })
    },
    throwOnError: false,
  })
}

/** Rates resolved plain-text resume content using the llama.cpp model. */
export function useRateResumeTemplate() {
  return useMutation<
    ResumeTemplateRating,
    Error,
    { payload: RateResumeTemplatePayload; signal?: AbortSignal }
  >({
    mutationFn: ({ payload, signal }) =>
      resumeTemplatesService.rateTemplate(payload, { signal }),
    throwOnError: false,
  })
}
