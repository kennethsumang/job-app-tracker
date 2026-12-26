import type {
  ApplicantCredential,
  SyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

/**
 * CredentialsService
 * Single entry point for the `/applicant-profiles/me/credentials` API
 * endpoints, consumed by the TanStack Query hooks in this feature.
 */
class CredentialsService {
  /** Lists all credentials for the authenticated user's applicant profile. */
  listCredentials(): Promise<ApplicantCredential[]> {
    return api.get<ApplicantCredential[]>('/applicant-profiles/me/credentials')
  }

  /** Atomically replaces the authenticated user's credentials list. */
  syncCredentials(
    payload: SyncCredentialsPayload,
  ): Promise<ApplicantCredential[]> {
    return api.put<ApplicantCredential[]>(
      '/applicant-profiles/me/credentials',
      payload,
    )
  }
}

export { CredentialsService }

/** Shared instance used by the credentials query hooks. */
export const credentialsService = new CredentialsService()
