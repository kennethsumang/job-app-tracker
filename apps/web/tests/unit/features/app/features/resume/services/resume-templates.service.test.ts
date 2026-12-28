import { ResumeTemplatesService } from '@/features/app/features/resume/services/resume-templates.service'
import type { ResumeTemplateRating } from '@/features/app/features/resume/types/resume-templates'
import { api } from '@/lib/api.library'

jest.mock('@/lib/api.library', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}))

const mockPost = api.post as jest.Mock

describe('ResumeTemplatesService', () => {
  let service: ResumeTemplatesService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new ResumeTemplatesService()
  })

  describe('rateTemplate', () => {
    it('posts resolved resume text to the rate endpoint with extended timeout and signal', async () => {
      const controller = new AbortController()
      const payload = {
        title: 'Full-Stack Resume',
        text: 'Jane Doe — Senior Software Engineer with 8 years of experience.',
      }
      const response: ResumeTemplateRating = {
        rating: 8.4,
        feedback: 'Clear structure and strong technical experience.',
      }
      mockPost.mockResolvedValueOnce(response)

      const result = await service.rateTemplate(payload, {
        signal: controller.signal,
      })

      expect(mockPost).toHaveBeenCalledWith('/resume-templates/rate', payload, {
        signal: controller.signal,
        timeoutMs: 65_000,
      })
      expect(result).toEqual(response)
    })
  })
})
