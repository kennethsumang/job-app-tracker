import type { ResumePageSize } from '../constants/pageSizes'

/** Serialized Lexical editor state JSON stored in the API. */
export type SerializedResumeTemplateContent = Record<string, unknown>

/** Metadata summary returned by `GET /v1/resume-templates`. */
export interface ResumeTemplateSummary {
  id: string
  name: string
  pageSize: ResumePageSize
  createdAt: string
  updatedAt: string
}

/** Full resume template including Lexical JSON returned by `GET /v1/resume-templates/:id`. */
export interface ResumeTemplate extends ResumeTemplateSummary {
  content: SerializedResumeTemplateContent
}

/** Payload accepted by `POST /v1/resume-templates`. */
export interface CreateResumeTemplatePayload {
  name: string
  pageSize?: ResumePageSize
  content: SerializedResumeTemplateContent
}

/** Payload accepted by `PATCH /v1/resume-templates/:id`. */
export interface UpdateResumeTemplatePayload {
  name?: string
  pageSize?: ResumePageSize
  content?: SerializedResumeTemplateContent
}

/** Payload accepted by `POST /v1/resume-templates/rate`. */
export interface RateResumeTemplatePayload {
  text: string
  title?: string
}

/** Rating response returned by `POST /v1/resume-templates/rate`. */
export interface ResumeTemplateRating {
  rating: number
  feedback: string
}
