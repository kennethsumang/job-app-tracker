import { EducationsService } from '@/features/app/features/applicant-profile/services/educations.service'
import type {
  ApplicantEducation,
  SyncEducationsPayload,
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

const mockEducation: ApplicantEducation = {
  id: 'edu-1',
  institution: 'University of the Philippines',
  program: 'B.S. in Computer Science',
  location: 'Quezon City, Philippines',
  startDate: '2018-08-01',
  endDate: '2022-06-01',
  isCurrent: false,
  achievements: 'Magna Cum Laude',
  highlights: ['Thesis on distributed systems'],
  sortOrder: 0,
  metadata: { thesisAdvisor: 'Dr. Santos' },
  createdAt: '2026-12-26T00:00:00.000Z',
  updatedAt: '2026-12-26T00:00:00.000Z',
}

describe('EducationsService', () => {
  let service: EducationsService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new EducationsService()
  })

  describe('listEducations', () => {
    it('gets educations from /applicant-profiles/me/educations', async () => {
      mockGet.mockResolvedValue([mockEducation])

      const result = await service.listEducations()

      expect(mockGet).toHaveBeenCalledWith('/applicant-profiles/me/educations')
      expect(result).toEqual([mockEducation])
    })
  })

  describe('syncEducations', () => {
    it('puts the sync payload to /applicant-profiles/me/educations', async () => {
      const payload: SyncEducationsPayload = {
        items: [
          {
            id: 'edu-1',
            institution: 'University of the Philippines',
            program: 'B.S. in Computer Science',
            achievements: 'Magna Cum Laude',
          },
        ],
      }
      mockPut.mockResolvedValue([mockEducation])

      const result = await service.syncEducations(payload)

      expect(mockPut).toHaveBeenCalledWith(
        '/applicant-profiles/me/educations',
        payload,
      )
      expect(result).toEqual([mockEducation])
    })
  })
})
