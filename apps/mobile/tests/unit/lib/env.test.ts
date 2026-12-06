import { resolveMobileEnv } from '@/lib/env'

describe('resolveMobileEnv', () => {
  it('defaults to localhost:3000 and jobapptracker in development', () => {
    expect(resolveMobileEnv({}, true)).toEqual({
      apiUrl: 'http://localhost:3000',
      appScheme: 'jobapptracker',
    })
  })

  it('strips trailing slashes from EXPO_PUBLIC_API_URL', () => {
    expect(
      resolveMobileEnv(
        {
          EXPO_PUBLIC_API_URL: 'https://api.example.com///',
          EXPO_PUBLIC_APP_SCHEME: 'JobAppTracker',
        },
        false,
      ),
    ).toEqual({
      apiUrl: 'https://api.example.com',
      appScheme: 'jobapptracker',
    })
  })

  it('requires EXPO_PUBLIC_API_URL in production builds', () => {
    expect(() => resolveMobileEnv({}, false)).toThrow(/EXPO_PUBLIC_API_URL/)
  })

  it('rejects non-HTTPS API URLs in production builds', () => {
    expect(() =>
      resolveMobileEnv(
        { EXPO_PUBLIC_API_URL: 'http://api.example.com' },
        false,
      ),
    ).toThrow(/https:\/\//)
  })

  it('rejects malformed URLs and non-HTTP protocols', () => {
    expect(() =>
      resolveMobileEnv({ EXPO_PUBLIC_API_URL: 'not-a-url' }, true),
    ).toThrow(/EXPO_PUBLIC_API_URL/)
    expect(() =>
      resolveMobileEnv({ EXPO_PUBLIC_API_URL: 'ftp://example.com' }, true),
    ).toThrow(/EXPO_PUBLIC_API_URL/)
  })

  it.each(['http', 'https', 'exp', 'javascript', '123app', 'bad_scheme'])(
    'rejects invalid or reserved EXPO_PUBLIC_APP_SCHEME=%j',
    (scheme) => {
      expect(() =>
        resolveMobileEnv({ EXPO_PUBLIC_APP_SCHEME: scheme }, true),
      ).toThrow(/EXPO_PUBLIC_APP_SCHEME/)
    },
  )
})
