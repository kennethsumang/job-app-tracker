import { api } from '@/lib/api.library'
import type {
  CreateResumeTemplatePayload,
  ResumeTemplate,
  ResumeTemplateSummary,
  UpdateResumeTemplatePayload,
} from '../types/resume-templates'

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
    return api.delete<void>(`/resume-templates/${id}`)
  }
}

export { ResumeTemplatesService }

/** Shared instance used by the resume template query hooks. */
export const resumeTemplatesService = new ResumeTemplatesService()
