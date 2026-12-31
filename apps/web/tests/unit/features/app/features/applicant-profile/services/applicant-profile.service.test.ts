import { ApplicantProfileService } from '@/features/app/features/applicant-profile/services/applicant-profile.service'
import type {
  ApplicantProfile,
  FullApplicantProfile,
  UpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/types'
import { api } from '@/lib/api.library'

jest.mock('@/lib/api.library', () => ({
  api: {
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
  },
}))

const mockGet = api.get as jest.Mock
const mockPatch = api.patch as jest.Mock
const mockPost = api.post as jest.Mock

const mockProfile: ApplicantProfile = {
  id: 'profile-1',
  fullName: 'Jane Doe',
  headline: 'Senior Full-Stack Engineer',
  summary: 'Builds scalable web systems.',
  email: 'jane.doe@example.com',
  phone: '+63 917 123 4567',
  location: 'Manila, Philippines',
  links: [
    { label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' },
  ],
  customFields: [{ label: 'Work Authorization', value: 'Authorized' }],
  createdAt: '2026-12-25T12:00:00.000Z',
  updatedAt: '2026-12-25T12:00:00.000Z',
}

describe('ApplicantProfileService', () => {
  let service: ApplicantProfileService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new ApplicantProfileService()
  })

  describe('fetchProfile', () => {
    it('gets the applicant profile from /applicant-profiles/me', async () => {
      mockGet.mockResolvedValue(mockProfile)

      const result = await service.fetchProfile()

      expect(mockGet).toHaveBeenCalledWith('/applicant-profiles/me')
      expect(result).toEqual(mockProfile)
    })
  })

  describe('fetchFullProfile', () => {
    it('gets the full applicant profile from /applicant-profiles/me/full', async () => {
      const mockFullProfile: FullApplicantProfile = {
        ...mockProfile,
        workExperiences: [],
        educations: [],
        credentials: [],
        skills: [],
      }
      mockGet.mockResolvedValue(mockFullProfile)

      const result = await service.fetchFullProfile()

      expect(mockGet).toHaveBeenCalledWith('/applicant-profiles/me/full')
      expect(result).toEqual(mockFullProfile)
    })
  })

  describe('updateProfile', () => {
    it('patches /applicant-profiles/me with the payload', async () => {
      const payload: UpdateApplicantProfilePayload = {
        fullName: 'Jane Smith',
        phone: null,
      }
      const updated = { ...mockProfile, ...payload }
      mockPatch.mockResolvedValue(updated)

      const result = await service.updateProfile(payload)

      expect(mockPatch).toHaveBeenCalledWith('/applicant-profiles/me', payload)
      expect(result).toEqual(updated)
    })
  })

  describe('resetProfile', () => {
    it('posts to /applicant-profiles/me/reset', async () => {
      const emptyProfile: ApplicantProfile = {
        ...mockProfile,
        fullName: null,
        headline: null,
        summary: null,
        email: null,
        phone: null,
        location: null,
        links: [],
        customFields: [],
      }
      mockPost.mockResolvedValue(emptyProfile)

      const result = await service.resetProfile()

      expect(mockPost).toHaveBeenCalledWith('/applicant-profiles/me/reset')
      expect(result).toEqual(emptyProfile)
    })
  })
})
