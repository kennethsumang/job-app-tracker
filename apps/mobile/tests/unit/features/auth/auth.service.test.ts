import * as SecureStore from 'expo-secure-store'
import { AuthService } from '@/features/auth/services/auth.service'

const mockSocialSignIn = jest.fn()
const mockSignOut = jest.fn()
const mockGetSession = jest.fn()

jest.mock('@/features/auth/lib/auth-client', () => ({
  authClient: {
    signIn: {
      social: (...args: unknown[]) => mockSocialSignIn(...args),
    },
    signOut: (...args: unknown[]) => mockSignOut(...args),
    getSession: (...args: unknown[]) => mockGetSession(...args),
  },
}))

describe('AuthService', () => {
  const service = new AuthService()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns "authenticated" when Google sign-in succeeds and session is established', async () => {
    mockSocialSignIn.mockResolvedValueOnce({
      data: { url: 'https://accounts.google.com' },
      error: null,
    })
    mockGetSession.mockResolvedValueOnce({
      data: { user: { id: 'u1', email: 'user@example.com', name: 'Jane' } },
      error: null,
    })

    const outcome = await service.signInWithGoogle()

    expect(outcome).toBe('authenticated')
    expect(mockSocialSignIn).toHaveBeenCalledWith({
      provider: 'google',
      callbackURL: '/(tabs)',
      errorCallbackURL: '/(auth)/sign-in',
    })
  })

  it('returns "cancelled" when the user dismisses the system browser without a session', async () => {
    mockSocialSignIn.mockResolvedValueOnce({ data: null, error: null })
    mockGetSession.mockResolvedValueOnce({ data: null, error: null })

    const outcome = await service.signInWithGoogle()
    expect(outcome).toBe('cancelled')
  })

  it('throws an Error when Better Auth returns an OAuth error', async () => {
    mockSocialSignIn.mockResolvedValueOnce({
      data: null,
      error: { message: 'access_denied' },
    })

    await expect(service.signInWithGoogle()).rejects.toThrow('access_denied')
  })

  it('calls authClient.signOut and clears SecureStore keys', async () => {
    mockSignOut.mockResolvedValueOnce({ data: { success: true }, error: null })

    await service.signOut()

    expect(mockSignOut).toHaveBeenCalledTimes(1)
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'jobapptracker_cookie',
      expect.any(Object),
    )
  })
})
