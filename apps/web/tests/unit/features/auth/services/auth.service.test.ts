import { authClient } from '@/features/auth/lib/auth-client'
import { AuthService } from '@/features/auth/services/auth.service'

jest.mock('@/features/auth/lib/auth-client', () => ({
  authClient: {
    signIn: { social: jest.fn() },
    signOut: jest.fn(),
    getSession: jest.fn(),
  },
}))

const mockSignInSocial = authClient.signIn.social as unknown as jest.Mock
const mockSignOut = authClient.signOut as unknown as jest.Mock
const mockGetSession = authClient.getSession as unknown as jest.Mock

const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  emailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  defaultCurrency: 'PHP',
}

describe('authService', () => {
  let authService: AuthService

  beforeEach(() => {
    jest.clearAllMocks()
    authService = new AuthService()
  })

  describe('signInWithGoogle', () => {
    it('calls authClient.signIn.social with google provider and callback URLs', async () => {
      mockSignInSocial.mockResolvedValue({
        data: {
          url: 'https://accounts.google.com/o/oauth2/v2/auth',
          redirect: true,
        },
        error: null,
      })

      await authService.signInWithGoogle({
        callbackURL: '/app/calendar',
        errorCallbackURL: '/',
      })

      expect(mockSignInSocial).toHaveBeenCalledWith({
        provider: 'google',
        callbackURL: '/app/calendar',
        errorCallbackURL: '/',
      })
    })

    it('calls authClient.signIn.social with defaults when no payload is provided', async () => {
      mockSignInSocial.mockResolvedValue({
        data: {
          url: 'https://accounts.google.com/o/oauth2/v2/auth',
          redirect: true,
        },
        error: null,
      })

      await authService.signInWithGoogle()

      expect(mockSignInSocial).toHaveBeenCalledWith({
        provider: 'google',
        callbackURL: undefined,
        errorCallbackURL: undefined,
      })
    })

    it('throws unwrapped Error on failure', async () => {
      mockSignInSocial.mockResolvedValue({
        data: null,
        error: { message: 'Too many requests' },
      })

      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'Too many requests',
      )
    })

    it('throws api_unreachable when network fetch fails or gateway is unavailable', async () => {
      mockSignInSocial.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'api_unreachable',
      )

      mockSignInSocial.mockResolvedValueOnce({
        data: null,
        error: { status: 503, message: 'Service Unavailable' },
      })
      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'api_unreachable',
      )
    })

    it('throws invalid_api_server on 401/404/405 or non-API 200 payload', async () => {
      mockSignInSocial.mockResolvedValueOnce({
        data: null,
        error: { status: 401, message: 'Unauthorized' },
      })
      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'invalid_api_server',
      )

      mockSignInSocial.mockResolvedValueOnce({
        data: null,
        error: { status: 404, message: 'Not Found' },
      })
      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'invalid_api_server',
      )

      mockSignInSocial.mockResolvedValueOnce({
        data: '<!doctype html><html><body>Not an API</body></html>',
        error: null,
      })
      await expect(authService.signInWithGoogle()).rejects.toThrow(
        'invalid_api_server',
      )
    })
  })

  describe('signOut', () => {
    it('calls authClient.signOut', async () => {
      mockSignOut.mockResolvedValue({ data: { success: true }, error: null })

      await authService.signOut()

      expect(mockSignOut).toHaveBeenCalled()
    })
  })

  describe('getCurrentUser', () => {
    it('calls authClient.getSession and returns user', async () => {
      mockGetSession.mockResolvedValue({
        data: { user: mockUser, session: {} },
        error: null,
      })

      const result = await authService.getCurrentUser()

      expect(mockGetSession).toHaveBeenCalled()
      expect(result).toEqual(mockUser)
    })

    it('returns null when not authenticated', async () => {
      mockGetSession.mockResolvedValue({ data: null, error: null })

      const result = await authService.getCurrentUser()

      expect(result).toBeNull()
    })
  })
})
