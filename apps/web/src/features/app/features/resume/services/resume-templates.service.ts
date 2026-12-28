import { api } from '@/lib/api.library'
import type {
  CreateResumeTemplatePayload,
  RateResumeTemplatePayload,
  ResumeTemplate,
  ResumeTemplateRating,
  ResumeTemplateSummary,
  UpdateResumeTemplatePayload,
} from '../types/resume-templates'

/** Allow up to 65 seconds for CPU-backed llama.cpp inference. */
const RATE_RESUME_TIMEOUT_MS = 65_000

/**
 * ResumeTemplatesService
 * Single entry point for the `/resume-templates` API endpoints.
 */
class ResumeTemplatesService {
  /** Lists all saved resume template summaries for the authenticated user. */
  listTemplates(): Promise<ResumeTemplateSummary[]> {
    return api.get<ResumeTemplateSummary[]>('/resume-templates')
  }

  /** Fetches a single saved resume template including its Lexical JSON content. */
  getTemplate(id: string): Promise<ResumeTemplate> {
    return api.get<ResumeTemplate>(`/resume-templates/${id}`)
  }

  /** Creates a new saved resume template (Lexical JSON only). */
  createTemplate(
    payload: CreateResumeTemplatePayload,
  ): Promise<ResumeTemplate> {
    return api.post<ResumeTemplate>('/resume-templates', payload)
  }

  /** Partially updates an existing saved resume template. */
  updateTemplate(
    id: string,
    payload: UpdateResumeTemplatePayload,
  ): Promise<ResumeTemplate> {
    return api.patch<ResumeTemplate>(`/resume-templates/${id}`, payload)
  }

  /** Permanently deletes a saved resume template. */
  deleteTemplate(id: string): Promise<void> {
    return api.delete<void>(`/resume-templates/${encodeURIComponent(id)}`)
  }

  /** Rates resolved plain-text resume content from 1.0 to 10.0 via the llama.cpp model. */
  rateTemplate(
    payload: RateResumeTemplatePayload,
    options?: { signal?: AbortSignal },
  ): Promise<ResumeTemplateRating> {
    return api.post<ResumeTemplateRating>('/resume-templates/rate', payload, {
      signal: options?.signal,
      timeoutMs: RATE_RESUME_TIMEOUT_MS,
    })
  }
}

export { ResumeTemplatesService }

/** Shared instance used by the resume template query hooks. */
export const resumeTemplatesService = new ResumeTemplatesService()
