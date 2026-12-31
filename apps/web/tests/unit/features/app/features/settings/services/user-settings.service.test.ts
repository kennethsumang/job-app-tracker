import { UserSettingsService } from '@/features/app/features/settings/services/user-settings.service'
import type {
  UpdateUserSettingsPayload,
  UserSettings,
} from '@/features/app/features/settings/types'
import { api } from '@/lib/api.library'

jest.mock('@/lib/api.library', () => ({
  api: {
    get: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}))

const mockGet = api.get as jest.Mock
const mockPatch = api.patch as jest.Mock
const mockDelete = api.delete as jest.Mock

const mockSettings: UserSettings = {
  language: 'en',
  defaultCurrency: 'USD',
  defaultSalaryPeriod: 'MONTHLY',
  emailNotifications: true,
}

describe('UserSettingsService', () => {
  let service: UserSettingsService

  beforeEach(() => {
    jest.clearAllMocks()
    service = new UserSettingsService()
  })

  describe('fetchSettings', () => {
    it('gets the settings from the settings endpoint', async () => {
      mockGet.mockResolvedValue(mockSettings)

      const result = await service.fetchSettings()

      expect(mockGet).toHaveBeenCalledWith('/settings')
      expect(result).toEqual(mockSettings)
    })
  })

  describe('updateSettings', () => {
    it('patches the settings endpoint with the payload', async () => {
      const payload: UpdateUserSettingsPayload = { defaultCurrency: 'EUR' }
      mockPatch.mockResolvedValue({ ...mockSettings, defaultCurrency: 'EUR' })

      const result = await service.updateSettings(payload)

      expect(mockPatch).toHaveBeenCalledWith('/settings', payload)
      expect(result).toEqual({ ...mockSettings, defaultCurrency: 'EUR' })
    })

    it('patches the default salary period', async () => {
      const payload: UpdateUserSettingsPayload = {
        defaultSalaryPeriod: 'ANNUAL',
      }
      mockPatch.mockResolvedValue({
        ...mockSettings,
        defaultSalaryPeriod: 'ANNUAL',
      })

      const result = await service.updateSettings(payload)

      expect(mockPatch).toHaveBeenCalledWith('/settings', payload)
      expect(result).toEqual({
        ...mockSettings,
        defaultSalaryPeriod: 'ANNUAL',
      })
    })
  })

  describe('deleteAllUserData', () => {
    it('requests account deletion confirmation email without a password body', async () => {
      mockDelete.mockResolvedValue({ message: 'Verification email sent' })

      const result = await service.deleteAllUserData()

      expect(mockDelete).toHaveBeenCalledWith('/users/me')
      expect(result).toEqual({ message: 'Verification email sent' })
    })
  })
})
