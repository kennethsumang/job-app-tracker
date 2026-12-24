import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useApiServerReset } from '@/app/providers/use-api-server-reset'
import { useApplicationFiltersStore } from '@/features/app/features/applications/store/application-filters.store'
import {
  refreshAuthClientSession,
  signOutFromApiServer,
} from '@/features/auth/lib/auth-client'
import { useAuthStore } from '@/features/auth/store/auth.store'
import {
  API_SERVER_STORAGE_KEY,
  clearStoredApiServerUrl,
  setStoredApiServerUrl,
} from '@/lib/api-server'

jest.mock('@/features/auth/lib/auth-client', () => ({
  refreshAuthClientSession: jest.fn(),
  signOutFromApiServer: jest.fn().mockResolvedValue(undefined),
}))

const mockRefreshAuthClientSession =
  refreshAuthClientSession as unknown as jest.Mock
const mockSignOutFromApiServer = signOutFromApiServer as unknown as jest.Mock

const mockUser = {
  id: 'user-a',
  email: 'alice@server-a.example.com',
  name: 'Alice',
  emailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  defaultCurrency: 'USD',
}

describe('useApiServerReset', () => {
  let queryClient: QueryClient

  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  beforeEach(() => {
    jest.clearAllMocks()
    window.localStorage.clear()
    clearStoredApiServerUrl()
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
    useApplicationFiltersStore.getState().resetFilters()
    queryClient = new QueryClient()
  })

  afterEach(() => {
    queryClient.clear()
  })

  it('signs out of previous server and clears query cache, auth store, and filters when server changes', () => {
    setStoredApiServerUrl('https://server-a.example.com')
    useAuthStore.getState().setUser(mockUser)
    useApplicationFiltersStore
      .getState()
      .setFilters({ search: 'Acme', statuses: ['APPLIED'] })
    queryClient.setQueryData(['applications', 'list', {}], {
      data: [{ id: 'app-1', companyName: 'Server A Corp' }],
      count: 1,
    })

    const cancelQueriesSpy = jest.spyOn(queryClient, 'cancelQueries')
    const clearSpy = jest.spyOn(queryClient, 'clear')

    renderHook(() => useApiServerReset(), { wrapper })

    act(() => {
      setStoredApiServerUrl('https://server-b.example.com')
    })

    expect(mockSignOutFromApiServer).toHaveBeenCalledTimes(1)
    expect(mockSignOutFromApiServer).toHaveBeenCalledWith(
      'https://server-a.example.com',
    )
    expect(cancelQueriesSpy).toHaveBeenCalledTimes(1)
    expect(clearSpy).toHaveBeenCalledTimes(1)
    expect(
      queryClient.getQueryData(['applications', 'list', {}]),
    ).toBeUndefined()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useApplicationFiltersStore.getState().filters).toEqual({})
    expect(mockRefreshAuthClientSession).toHaveBeenCalledTimes(1)
  })

  it('skips server sign-out request when unauthenticated but still clears caches on server switch', () => {
    queryClient.setQueryData(['settings'], { language: 'es' })

    renderHook(() => useApiServerReset(), { wrapper })

    act(() => {
      setStoredApiServerUrl('https://server-b.example.com')
    })

    expect(mockSignOutFromApiServer).not.toHaveBeenCalled()
    expect(queryClient.getQueryData(['settings'])).toBeUndefined()
    expect(mockRefreshAuthClientSession).toHaveBeenCalledTimes(1)
  })

  it('does nothing when saving the same server URL', () => {
    setStoredApiServerUrl('https://server-a.example.com')
    useAuthStore.getState().setUser(mockUser)
    queryClient.setQueryData(['applications'], ['keep-me'])

    renderHook(() => useApiServerReset(), { wrapper })

    act(() => {
      setStoredApiServerUrl('https://server-a.example.com/api/')
    })

    expect(mockSignOutFromApiServer).not.toHaveBeenCalled()
    expect(queryClient.getQueryData(['applications'])).toEqual(['keep-me'])
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(mockRefreshAuthClientSession).not.toHaveBeenCalled()
  })

  it('resets state and signs out of default server (null) when another tab switches server via storage event', () => {
    useAuthStore.getState().setUser(mockUser)
    useApplicationFiltersStore.getState().setFilters({ search: 'Globex' })
    queryClient.setQueryData(['applications'], ['server-a-data'])

    renderHook(() => useApiServerReset(), { wrapper })

    act(() => {
      window.localStorage.setItem(
        API_SERVER_STORAGE_KEY,
        'https://server-b.example.com',
      )
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: API_SERVER_STORAGE_KEY,
          oldValue: null,
          newValue: 'https://server-b.example.com',
        }),
      )
    })

    expect(mockSignOutFromApiServer).toHaveBeenCalledTimes(1)
    expect(mockSignOutFromApiServer).toHaveBeenCalledWith(null)
    expect(queryClient.getQueryData(['applications'])).toBeUndefined()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useApplicationFiltersStore.getState().filters).toEqual({})
    expect(mockRefreshAuthClientSession).toHaveBeenCalledTimes(1)
  })

  it('resets state when clearing a custom server back to default', () => {
    setStoredApiServerUrl('https://server-a.example.com')
    useAuthStore.getState().setUser(mockUser)
    queryClient.setQueryData(['applications'], ['server-a-data'])

    renderHook(() => useApiServerReset(), { wrapper })

    act(() => {
      clearStoredApiServerUrl()
    })

    expect(mockSignOutFromApiServer).toHaveBeenCalledWith(
      'https://server-a.example.com',
    )
    expect(queryClient.getQueryData(['applications'])).toBeUndefined()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(mockRefreshAuthClientSession).toHaveBeenCalledTimes(1)
  })
})
