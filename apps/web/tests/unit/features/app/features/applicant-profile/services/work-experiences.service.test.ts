import { WorkExperiencesService } from '@/features/app/features/applicant-profile/services/work-experiences.service'
import type {
  ApplicantWorkExperience,
  SyncWorkExperiencesPayload,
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

const mockExperience: ApplicantWorkExperience = {
  id: 'we_1',
  companyName: 'Acme Corp',
  jobTitle: 'Senior Software Engineer',
  employmentType: 'FULL_TIME',
  workplaceType: 'REMOTE',
  location: 'Manila, Philippines',
  startDate: '2024-01-01',
  endDate: null,
  isCurrent: true,
  summary: 'Led backend architecture and platform reliability.',
  highlights: ['Reduced p95 latency by 40%'],
  sortOrder: 0,
  metadata: { techStack: 'TypeScript, NestJS' },
  createdAt: '2026-12-25T12:00:00.000Z',
  updatedAt: '2026-12-25T12:00:00.000Z',
}

describe('WorkExperiencesService', () => {
  let service: WorkExperiencesService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new WorkExperiencesService()
  })

  describe('listWorkExperiences', () => {
    it('gets work experiences from /applicant-profiles/me/work-experiences', async () => {
      mockGet.mockResolvedValue([mockExperience])

      const result = await service.listWorkExperiences()

      expect(mockGet).toHaveBeenCalledWith(
        '/applicant-profiles/me/work-experiences',
      )
      expect(result).toEqual([mockExperience])
    })

    it('propagates API errors', async () => {
      mockGet.mockRejectedValue(new Error('Network down'))

      await expect(service.listWorkExperiences()).rejects.toThrow(
        'Network down',
      )
    })
  })

  describe('syncWorkExperiences', () => {
    it('puts the sync payload to /applicant-profiles/me/work-experiences', async () => {
      const payload: SyncWorkExperiencesPayload = {
        items: [
          {
            id: 'we_1',
            companyName: 'Acme Corp',
            jobTitle: 'Staff Software Engineer',
            employmentType: 'FULL_TIME',
            workplaceType: 'REMOTE',
            location: 'Manila, Philippines',
            startDate: '2024-01-01',
            endDate: null,
            isCurrent: true,
            summary: 'Led architecture.',
            highlights: ['Reduced p95 latency by 40%'],
            sortOrder: 0,
            metadata: { techStack: 'TypeScript' },
          },
        ],
      }
      const synced = [
        { ...mockExperience, jobTitle: 'Staff Software Engineer' },
      ]
      mockPut.mockResolvedValue(synced)

      const result = await service.syncWorkExperiences(payload)

      expect(mockPut).toHaveBeenCalledWith(
        '/applicant-profiles/me/work-experiences',
        payload,
      )
      expect(result).toEqual(synced)
    })
  })
})
