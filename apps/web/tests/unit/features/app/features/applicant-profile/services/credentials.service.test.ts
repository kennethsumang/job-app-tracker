import { CredentialsService } from '@/features/app/features/applicant-profile/services/credentials.service'
import type {
  ApplicantCredential,
  SyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

jest.mock('@/lib/api.library', () => ({
  api: {
    get: jest.fn(),
    put: jest.fn(),
  },
}))

const mockGet = api.get as jest.Mock
const mockPut = api.put as jest.Mock

const mockCredential: ApplicantCredential = {
  id: 'cred-1',
  type: 'CERTIFICATION',
  name: 'AWS Solutions Architect',
  issuingOrganization: 'Amazon Web Services',
  credentialId: 'AWS-SAA-123',
  credentialUrl: 'https://www.credly.com/badges/example',
  issuedAt: '2024-03-15',
  expiresAt: '2027-03-15',
  doesNotExpire: false,
  sortOrder: 0,
  metadata: { tier: 'Associate' },
  createdAt: '2026-12-26T00:00:00.000Z',
  updatedAt: '2026-12-26T00:00:00.000Z',
}

describe('CredentialsService', () => {
  let service: CredentialsService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new CredentialsService()
  })

  describe('listCredentials', () => {
    it('gets credentials from /applicant-profiles/me/credentials', async () => {
      mockGet.mockResolvedValue([mockCredential])

      const result = await service.listCredentials()

      expect(mockGet).toHaveBeenCalledWith('/applicant-profiles/me/credentials')
      expect(result).toEqual([mockCredential])
    })
  })

  describe('syncCredentials', () => {
    it('puts the sync payload to /applicant-profiles/me/credentials', async () => {
      const payload: SyncCredentialsPayload = {
        items: [
          {
            id: 'cred-1',
            type: 'CERTIFICATION',
            name: 'AWS Solutions Architect',
            issuingOrganization: 'Amazon Web Services',
          },
        ],
      }
      mockPut.mockResolvedValue([mockCredential])

      const result = await service.syncCredentials(payload)

      expect(mockPut).toHaveBeenCalledWith(
        '/applicant-profiles/me/credentials',
        payload,
      )
      expect(result).toEqual([mockCredential])
    })
  })
})
