import * as SecureStore from 'expo-secure-store'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ApiError, apiRequest } from '@/lib/api-client'

const mockGetCookie = jest.fn(() => 'better-auth.session_token=signed-tok')

jest.mock('@/features/auth/lib/auth-client', () => ({
  authClient: {
    getCookie: () => mockGetCookie(),
  },
}))

describe('apiRequest', () => {
  const originalFetch = globalThis.fetch

  beforeEach(() => {
    jest.clearAllMocks()
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'user@example.com',
        name: 'Test User',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      isAuthenticated: true,
      isLoading: false,
    })
  })

  afterAll(() => {
    globalThis.fetch = originalFetch
  })

  it('attaches X-Api-Version, Cookie header, and credentials: omit on native', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: { id: 'user-1' } }),
    }) as unknown as typeof fetch

    const result = await apiRequest<{ data: { id: string } }>('/users/me')

    expect(result).toEqual({ data: { id: 'user-1' } })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/users/me',
      expect.objectContaining({
        credentials: 'omit',
        headers: expect.objectContaining({
          Accept: 'application/json',
          'X-Api-Version': '1',
          Cookie: 'better-auth.session_token=signed-tok',
        }),
      }),
    )
  })

  it('clears local auth state and SecureStore on 401 Unauthorized', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Unauthorized' } }),
    }) as unknown as typeof fetch

    await expect(apiRequest('/users/me')).rejects.toThrow(ApiError)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled()
  })
})
