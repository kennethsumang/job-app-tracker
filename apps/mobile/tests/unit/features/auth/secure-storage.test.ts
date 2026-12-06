import * as SecureStore from 'expo-secure-store'
import {
  clearAuthStorage,
  secureStorage,
} from '@/features/auth/lib/secure-storage'

describe('secureStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('reads and writes with WHEN_UNLOCKED_THIS_DEVICE_ONLY keychain policy', () => {
    ;(SecureStore.getItem as jest.Mock).mockReturnValueOnce('cookie-value')

    const value = secureStorage.getItem('jobapptracker_cookie')
    expect(value).toBe('cookie-value')
    expect(SecureStore.getItem).toHaveBeenCalledWith('jobapptracker_cookie', {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    })

    secureStorage.setItem('jobapptracker_cookie', 'next-cookie')
    expect(SecureStore.setItem).toHaveBeenCalledWith(
      'jobapptracker_cookie',
      'next-cookie',
      {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      },
    )
  })

  it('clears persisted cookie and session cache keys on clearAuthStorage', async () => {
    await clearAuthStorage('jobapptracker')

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'jobapptracker_cookie',
      { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
    )
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'jobapptracker_session_data',
      { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
    )
  })
})
