import { SkillsService } from '@/features/app/features/applicant-profile/services/skills.service'
import type {
  ApplicantSkill,
  SyncSkillsPayload,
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

const mockSkill: ApplicantSkill = {
  id: 'skill-1',
  name: 'TypeScript',
  category: 'Languages',
  proficiency: 'ADVANCED',
  sortOrder: 0,
  createdAt: '2026-12-31T00:00:00.000Z',
  updatedAt: '2026-12-31T00:00:00.000Z',
}

describe('SkillsService', () => {
  let service: SkillsService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new SkillsService()
  })

  describe('listSkills', () => {
    it('gets skills from /applicant-profiles/me/skills', async () => {
      mockGet.mockResolvedValue([mockSkill])

      const result = await service.listSkills()

      expect(mockGet).toHaveBeenCalledWith('/applicant-profiles/me/skills')
      expect(result).toEqual([mockSkill])
    })
  })

  describe('syncSkills', () => {
    it('puts the sync payload to /applicant-profiles/me/skills', async () => {
      const payload: SyncSkillsPayload = {
        items: [
          {
            id: 'skill-1',
            name: 'TypeScript',
            category: 'Languages',
            proficiency: 'ADVANCED',
            sortOrder: 0,
          },
          {
            name: 'Custom Internal Tool',
            category: 'Internal Systems',
            proficiency: null,
            sortOrder: 1,
          },
        ],
      }
      mockPut.mockResolvedValue([mockSkill])

      const result = await service.syncSkills(payload)

      expect(mockPut).toHaveBeenCalledWith(
        '/applicant-profiles/me/skills',
        payload,
      )
      expect(result).toEqual([mockSkill])
    })
  })
})
