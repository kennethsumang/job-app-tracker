import { hashOneTimeToken, mobileOAuthPlugin } from './mobile-oauth.plugin';

describe('mobileOAuthPlugin', () => {
  it('registers /mobile/google and /mobile/callback endpoints', () => {
    const plugin = mobileOAuthPlugin({ mobileScheme: 'jobapptracker' });

    expect(plugin.id).toBe('mobile-oauth');
    expect(plugin.endpoints?.mobileGoogleSignIn.path).toBe('/mobile/google');
    expect(plugin.endpoints?.mobileGoogleSignIn.options.method).toBe('GET');
    expect(plugin.endpoints?.mobileOAuthCallback.path).toBe('/mobile/callback');
    expect(plugin.endpoints?.mobileOAuthCallback.options.method).toBe('GET');
  });

  it('produces base64url SHA-256 digests without padding matching Better Auth oneTimeToken', () => {
    const digest = hashOneTimeToken('sample-mobile-ott-token');

    expect(digest).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(digest).not.toContain('=');
    expect(digest).toBe(hashOneTimeToken('sample-mobile-ott-token'));
    expect(digest).not.toBe(hashOneTimeToken('different-token'));
  });
});
