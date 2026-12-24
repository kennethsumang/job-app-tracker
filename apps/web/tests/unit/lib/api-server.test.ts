import {
  API_SERVER_STORAGE_KEY,
  ApiServerConnectionError,
  ApiServerUrlValidationError,
  clearStoredApiServerUrl,
  getDisplayApiServerUrl,
  getStoredApiServerUrl,
  resolveEffectiveApiBaseUrl,
  resolveEffectiveAuthUrl,
  setStoredApiServerUrl,
  subscribeApiServerUrl,
  testApiServerConnection,
  validateAndNormalizeApiServerUrl,
} from '@/lib/api-server'

const originalFetch = global.fetch

function createResponse(
  status: number,
  body: string,
  headers?: HeadersInit,
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: new Headers(headers),
    text: () => Promise.resolve(body),
  } as unknown as Response
}

describe('api-server', () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearStoredApiServerUrl()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  describe('validateAndNormalizeApiServerUrl', () => {
    it('accepts valid HTTPS origins and normalizes trailing slashes and /api suffix', () => {
      expect(
        validateAndNormalizeApiServerUrl('https://api.example.com'),
      ).toEqual({
        valid: true,
        normalizedUrl: 'https://api.example.com',
        errorCode: null,
      })

      expect(
        validateAndNormalizeApiServerUrl(
          '  https://API.Example.COM:8443/api/ ',
        ),
      ).toEqual({
        valid: true,
        normalizedUrl: 'https://api.example.com:8443',
        errorCode: null,
      })

      expect(
        validateAndNormalizeApiServerUrl('https://api.example.com:443/'),
      ).toEqual({
        valid: true,
        normalizedUrl: 'https://api.example.com',
        errorCode: null,
      })
    })

    it('allows HTTP strictly for local/loopback hosts', () => {
      for (const candidate of [
        'http://localhost:3000',
        'http://127.0.0.1:3000/api',
        'http://[::1]:3000/',
        'http://10.0.2.2:3000',
      ]) {
        const result = validateAndNormalizeApiServerUrl(candidate)
        expect(result.valid).toBe(true)
      }
    })

    it('rejects insecure HTTP for remote hosts', () => {
      expect(
        validateAndNormalizeApiServerUrl('http://api.example.com'),
      ).toEqual({
        valid: false,
        normalizedUrl: null,
        errorCode: 'insecure_http',
      })
    })

    it('rejects empty, malformed, oversized, non-HTTP(S), credentialed, query/hash, and subpath URLs', () => {
      expect(validateAndNormalizeApiServerUrl('   ').errorCode).toBe('empty')
      expect(
        validateAndNormalizeApiServerUrl(`https://${'a'.repeat(510)}.com`)
          .errorCode,
      ).toBe('too_long')
      expect(validateAndNormalizeApiServerUrl('not a url').errorCode).toBe(
        'invalid_url',
      )
      expect(
        validateAndNormalizeApiServerUrl('javascript:alert(1)').errorCode,
      ).toBe('invalid_protocol')
      expect(
        validateAndNormalizeApiServerUrl('ftp://files.example.com').errorCode,
      ).toBe('invalid_protocol')
      expect(
        validateAndNormalizeApiServerUrl('https://user:pass@api.example.com')
          .errorCode,
      ).toBe('credentials_not_allowed')
      expect(
        validateAndNormalizeApiServerUrl('https://api.example.com?foo=bar')
          .errorCode,
      ).toBe('query_or_hash_not_allowed')
      expect(
        validateAndNormalizeApiServerUrl('https://api.example.com#section')
          .errorCode,
      ).toBe('query_or_hash_not_allowed')
      expect(
        validateAndNormalizeApiServerUrl(
          'https://api.example.com/api/applications',
        ).errorCode,
      ).toBe('path_not_allowed')
    })
  })

  describe('persistence and effective URL resolution', () => {
    it('defaults to same-origin /api and relative auth paths when unset', () => {
      expect(getStoredApiServerUrl()).toBeNull()
      expect(resolveEffectiveApiBaseUrl()).toBe('/api')
      expect(getDisplayApiServerUrl()).toBe(`${window.location.origin}/api`)
      expect(resolveEffectiveAuthUrl('/api/auth/get-session')).toBe(
        '/api/auth/get-session',
      )
    })

    it('persists normalized URL in localStorage and resolves API and auth URLs', () => {
      const listener = jest.fn()
      const unsubscribe = subscribeApiServerUrl(listener)

      const saved = setStoredApiServerUrl('https://staging.example.com/api/')
      expect(saved).toBe('https://staging.example.com')
      expect(window.localStorage.getItem(API_SERVER_STORAGE_KEY)).toBe(
        'https://staging.example.com',
      )
      expect(getStoredApiServerUrl()).toBe('https://staging.example.com')
      expect(getDisplayApiServerUrl()).toBe('https://staging.example.com')
      expect(resolveEffectiveApiBaseUrl()).toBe(
        'https://staging.example.com/api',
      )
      expect(resolveEffectiveAuthUrl('/api/auth/sign-in/social')).toBe(
        'https://staging.example.com/api/auth/sign-in/social',
      )
      expect(
        resolveEffectiveAuthUrl(
          `${window.location.origin}/api/auth/get-session?fresh=1`,
        ),
      ).toBe('https://staging.example.com/api/auth/get-session?fresh=1')
      expect(
        resolveEffectiveAuthUrl('https://other.example.com/api/auth/session'),
      ).toBe('https://other.example.com/api/auth/session')
      expect(listener).toHaveBeenCalledTimes(1)

      clearStoredApiServerUrl()
      expect(getStoredApiServerUrl()).toBeNull()
      expect(window.localStorage.getItem(API_SERVER_STORAGE_KEY)).toBeNull()
      expect(resolveEffectiveApiBaseUrl()).toBe('/api')
      expect(listener).toHaveBeenCalledTimes(2)

      unsubscribe()
    })

    it('ignores tampered insecure or invalid values in localStorage', () => {
      window.localStorage.setItem(
        API_SERVER_STORAGE_KEY,
        'http://evil.example.com',
      )
      expect(getStoredApiServerUrl()).toBeNull()
      expect(resolveEffectiveApiBaseUrl()).toBe('/api')

      window.localStorage.setItem(API_SERVER_STORAGE_KEY, 'javascript:alert(1)')
      expect(getStoredApiServerUrl()).toBeNull()
    })

    it('throws ApiServerUrlValidationError when persisting an invalid URL', () => {
      expect(() => setStoredApiServerUrl('http://remote.example.com')).toThrow(
        ApiServerUrlValidationError,
      )
    })
  })

  describe('testApiServerConnection', () => {
    it('probes GET <origin>/api without credentials or redirects and verifies envelope', async () => {
      const fetchMock = jest.fn().mockResolvedValue(
        createResponse(
          200,
          JSON.stringify({
            data: 'Hello World!',
            meta: { timestamp: '2026-01-01T00:00:00.000Z' },
          }),
        ),
      )
      global.fetch = fetchMock as unknown as typeof fetch

      const result = await testApiServerConnection(
        'https://api.example.com/api/',
      )

      expect(result).toBe('https://api.example.com')
      expect(fetchMock).toHaveBeenCalledTimes(1)
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
      expect(url).toBe('https://api.example.com/api')
      expect(init.method).toBe('GET')
      expect(init.credentials).toBe('omit')
      expect(init.cache).toBe('no-store')
      expect(init.redirect).toBe('error')
    })

    it('rejects non-API HTML or non-envelope responses with invalid_response', async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValue(
          createResponse(200, '<!doctype html><html><body>SPA</body></html>'),
        ) as unknown as typeof fetch

      await expect(
        testApiServerConnection('https://frontend.example.com'),
      ).rejects.toMatchObject({
        name: 'ApiServerConnectionError',
        code: 'invalid_response',
      })
    })

    it('wraps network failures in ApiServerConnectionError(unreachable)', async () => {
      global.fetch = jest
        .fn()
        .mockRejectedValue(
          new TypeError('Failed to fetch'),
        ) as unknown as typeof fetch

      await expect(
        testApiServerConnection('https://api.example.com'),
      ).rejects.toBeInstanceOf(ApiServerConnectionError)
      await expect(
        testApiServerConnection('https://api.example.com'),
      ).rejects.toMatchObject({ code: 'unreachable' })
    })
  })
})
