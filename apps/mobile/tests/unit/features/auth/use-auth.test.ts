import { act, renderHook } from '@testing-library/react-native'
import { useGoogleSignIn, useSignOut } from '@/features/auth/hooks/use-auth'
import type { AuthService } from '@/features/auth/services/auth.service'
import { useAuthStore } from '@/features/auth/store/auth.store'

jest.mock('@/features/auth/lib/auth-client', () => ({
  authClient: {
    signIn: { social: jest.fn() },
    signOut: jest.fn(),
    getSession: jest.fn(),
  },
}))

describe('auth hooks', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  })

  it('prevents concurrent Google sign-in invocations on rapid double-taps', async () => {
    let resolveSignIn!: (value: 'authenticated') => void
    const mockService = {
      signInWithGoogle: jest.fn(
        () =>
          new Promise<'authenticated'>((resolve) => {
            resolveSignIn = resolve
          }),
      ),
      getCurrentUser: jest.fn(async () => ({
        id: 'u1',
        email: 'user@example.com',
        name: 'Jane',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      signOut: jest.fn(async () => undefined),
    } as unknown as AuthService

    const { result } = await renderHook(() => useGoogleSignIn(mockService))

    let firstPromise!: Promise<string>
    let secondResult!: string
    await act(async () => {
      firstPromise = result.current.signIn()
      secondResult = await result.current.signIn()
    })

    expect(secondResult).toBe('cancelled')
    expect(mockService.signInWithGoogle).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveSignIn('authenticated')
      await firstPromise
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().user?.email).toBe('user@example.com')
  })

  it('clears AuthStore session on useSignOut', async () => {
    useAuthStore.setState({
      user: {
        id: 'u1',
        email: 'user@example.com',
        name: 'Jane',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      isAuthenticated: true,
      isLoading: false,
    })

    const mockService = {
      signOut: jest.fn(async () => undefined),
    } as unknown as AuthService

    const { result } = await renderHook(() => useSignOut(mockService))

    await act(async () => {
      await result.current.signOut()
    })

    expect(mockService.signOut).toHaveBeenCalledTimes(1)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })
})
