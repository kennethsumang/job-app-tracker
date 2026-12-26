import type { Page, Route } from '@playwright/test'
import type {
  ApplicantProfile,
  ApplicantWorkExperience,
  SyncWorkExperiencesPayload,
  UpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/types'
import {
  delay,
  fulfillApiError,
  fulfillCorsPreflight,
  fulfillEnvelope,
  readJsonBody,
} from './http'

/** Failure the mock returns instead of endpoint data. */
export type ApplicantProfileFailure =
  | { status: number; message: string }
  | 'network-error'

const TIMESTAMP = '2026-12-25T12:00:00.000Z'

export const DEFAULT_APPLICANT_PROFILE: ApplicantProfile = {
  id: 'prof_e2e_1',
  fullName: 'Jane Doe',
  headline: 'Senior Full-Stack Engineer',
  summary: 'Builds resilient web platforms.',
  email: 'jane.doe@example.com',
  phone: '+63 917 123 4567',
  location: 'Manila, Philippines',
  links: [
    { label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' },
  ],
  customFields: [{ label: 'Work Authorization', value: 'Authorized' }],
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
}

export const DEFAULT_WORK_EXPERIENCES: readonly ApplicantWorkExperience[] = [
  {
    id: 'we_e2e_1',
    companyName: 'Acme Corp',
    jobTitle: 'Senior Software Engineer',
    employmentType: 'FULL_TIME',
    workplaceType: 'REMOTE',
    location: 'Manila, Philippines',
    startDate: '2024-01-01',
    endDate: null,
    isCurrent: true,
    summary: 'Led backend architecture and platform reliability.',
    highlights: ['Reduced p95 API latency by 40%'],
    sortOrder: 0,
    metadata: { techStack: 'TypeScript, NestJS' },
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  },
  {
    id: 'we_e2e_2',
    companyName: 'Globex',
    jobTitle: 'Software Engineer',
    employmentType: 'FULL_TIME',
    workplaceType: 'HYBRID',
    location: 'Cebu, Philippines',
    startDate: '2021-06-01',
    endDate: '2023-12-31',
    isCurrent: false,
    summary: 'Built customer-facing React applications.',
    highlights: ['Shipped design system v2'],
    sortOrder: 1,
    metadata: {},
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  },
]

export interface ApplicantProfileApiMockOptions {
  profile?: ApplicantProfile
  workExperiences?: readonly ApplicantWorkExperience[]
  latencyMs?: number
}

/**
 * In-browser mock for `/api/applicant-profiles/me` and
 * `/api/applicant-profiles/me/work-experiences`.
 */
export class ApplicantProfileApiMock {
  private readonly page: Page
  private profileData: ApplicantProfile
  private workExperiencesData: ApplicantWorkExperience[]
  private latencyMs: number
  private nextIdCounter = 1

  private loadProfileFailure: ApplicantProfileFailure | null = null
  private loadWorkExperiencesFailure: ApplicantProfileFailure | null = null
  private syncWorkExperiencesFailure: ApplicantProfileFailure | null = null

  readonly updateProfileRequests: UpdateApplicantProfilePayload[] = []
  readonly syncWorkExperiencesRequests: SyncWorkExperiencesPayload[] = []

  constructor(page: Page, options: ApplicantProfileApiMockOptions = {}) {
    this.page = page
    this.profileData = options.profile ?? { ...DEFAULT_APPLICANT_PROFILE }
    this.workExperiencesData = [
      ...(options.workExperiences ?? DEFAULT_WORK_EXPERIENCES),
    ]
    this.latencyMs = options.latencyMs ?? 0
  }

  get profile(): ApplicantProfile {
    return this.profileData
  }

  get workExperiences(): readonly ApplicantWorkExperience[] {
    return this.workExperiencesData
  }

  async install(): Promise<void> {
    await this.page.route('**/api/applicant-profiles/**', (route) =>
      route.request().method() === 'OPTIONS'
        ? fulfillCorsPreflight(route)
        : this.handleRequest(route),
    )
  }

  setProfile(profile: ApplicantProfile): void {
    this.profileData = { ...profile }
  }

  setWorkExperiences(items: readonly ApplicantWorkExperience[]): void {
    this.workExperiencesData = items.map((item) => ({ ...item }))
  }

  failLoadProfile(failure: ApplicantProfileFailure | null): void {
    this.loadProfileFailure = failure
  }

  failLoadWorkExperiences(failure: ApplicantProfileFailure | null): void {
    this.loadWorkExperiencesFailure = failure
  }

  failSyncWorkExperiences(failure: ApplicantProfileFailure | null): void {
    this.syncWorkExperiencesFailure = failure
  }

  clearFailures(): void {
    this.loadProfileFailure = null
    this.loadWorkExperiencesFailure = null
    this.syncWorkExperiencesFailure = null
  }

  private async handleRequest(route: Route): Promise<void> {
    const method = route.request().method()
    const pathname = new URL(route.request().url()).pathname

    if (pathname.endsWith('/applicant-profiles/me/work-experiences')) {
      if (method === 'GET') {
        await this.handleListWorkExperiences(route)
        return
      }
      if (method === 'PUT') {
        await this.handleSyncWorkExperiences(route)
        return
      }
    }

    if (
      pathname.endsWith('/applicant-profiles/me/reset') &&
      method === 'POST'
    ) {
      await this.wait()
      const now = new Date().toISOString()
      this.profileData = {
        ...this.profileData,
        fullName: null,
        headline: null,
        summary: null,
        email: null,
        phone: null,
        location: null,
        links: [],
        customFields: [],
        updatedAt: now,
      }
      await fulfillEnvelope(route, this.profileData)
      return
    }

    if (pathname.endsWith('/applicant-profiles/me')) {
      if (method === 'GET') {
        await this.wait()
        if (this.loadProfileFailure) {
          await this.respondWithFailure(route, this.loadProfileFailure)
          return
        }
        await fulfillEnvelope(route, this.profileData)
        return
      }
      if (method === 'PATCH') {
        const payload = readJsonBody<UpdateApplicantProfilePayload>(route)
        this.updateProfileRequests.push(payload)
        await this.wait()
        const now = new Date().toISOString()
        this.profileData = {
          ...this.profileData,
          ...payload,
          updatedAt: now,
        }
        await fulfillEnvelope(route, this.profileData)
        return
      }
    }

    await fulfillApiError(
      route,
      501,
      `No applicant-profile mock registered for ${method} ${pathname}`,
    )
  }

  private async handleListWorkExperiences(route: Route): Promise<void> {
    await this.wait()
    if (this.loadWorkExperiencesFailure) {
      await this.respondWithFailure(route, this.loadWorkExperiencesFailure)
      return
    }
    const ordered = [...this.workExperiencesData].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    )
    await fulfillEnvelope(route, ordered)
  }

  private async handleSyncWorkExperiences(route: Route): Promise<void> {
    const payload = readJsonBody<SyncWorkExperiencesPayload>(route)
    this.syncWorkExperiencesRequests.push(payload)

    await this.wait()
    if (this.syncWorkExperiencesFailure) {
      await this.respondWithFailure(route, this.syncWorkExperiencesFailure)
      return
    }

    const now = new Date().toISOString()
    const existingById = new Map(
      this.workExperiencesData.map((item) => [item.id, item]),
    )

    this.workExperiencesData = payload.items.map((item, index) => {
      const existing = item.id ? existingById.get(item.id) : undefined
      const id = existing
        ? existing.id
        : `we_e2e_created_${this.nextIdCounter++}`

      return {
        id,
        companyName: item.companyName,
        jobTitle: item.jobTitle,
        employmentType: item.employmentType ?? null,
        workplaceType: item.workplaceType ?? null,
        location: item.location ?? null,
        startDate: item.startDate,
        endDate: item.endDate ?? null,
        isCurrent: item.isCurrent ?? false,
        summary: item.summary ?? null,
        highlights: item.highlights ?? [],
        sortOrder: item.sortOrder ?? index,
        metadata: item.metadata ?? {},
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
    })

    await fulfillEnvelope(route, this.workExperiencesData)
  }

  private async respondWithFailure(
    route: Route,
    failure: ApplicantProfileFailure,
  ): Promise<void> {
    if (failure === 'network-error') {
      await route.abort('failed')
      return
    }
    await fulfillApiError(route, failure.status, failure.message)
  }

  private async wait(): Promise<void> {
    if (this.latencyMs > 0) await delay(this.latencyMs)
  }
}
