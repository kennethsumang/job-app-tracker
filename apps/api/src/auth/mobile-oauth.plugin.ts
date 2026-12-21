import { createHash, randomBytes } from 'node:crypto';
import type { BetterAuthPlugin } from 'better-auth';
import { createAuthEndpoint, generateGenericState, sessionMiddleware } from 'better-auth/api';
import { deleteSessionCookie } from 'better-auth/cookies';
import { generateIdTokenNonce, getOAuthCallbackPath } from 'better-auth/oauth2';

export interface MobileOAuthPluginOptions {
  /** Custom URI scheme registered by the mobile app (e.g. `jobapptracker`). */
  mobileScheme: string;
  /** Lifetime in seconds for the single-use handoff token (default: 60s). */
  oneTimeTokenTtlSeconds?: number;
}

const DEFAULT_OTT_TTL_SECONDS = 60;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

/**
 * Hashes a one-time token identically to Better Auth's `oneTimeToken` plugin
 * (`storeToken: 'hashed'`): SHA-256 encoded as base64url without padding.
 */
export function hashOneTimeToken(token: string): string {
  return createHash('sha256').update(token).digest('base64url');
}

/**
 * Better Auth plugin enabling secure System Browser OAuth 2.0 sign-in
 * (`ASWebAuthenticationSession` / Chrome Custom Tabs) for native mobile clients:
 *
 * 1. `GET /api/auth/mobile/google` runs inside the system browser so Better Auth's
 *    signed `better-auth.state` CSRF cookie is persisted in the browser context
 *    before redirecting to Google.
 * 2. After Google redirects to `/api/auth/callback/google`, Better Auth redirects
 *    to `GET /api/auth/mobile/callback` inside the same system browser.
 * 3. `/api/auth/mobile/callback` mints a hashed 60-second single-use one-time
 *    token (`ott`), clears the ephemeral browser session cookie, and redirects to
 *    `<mobileScheme>://auth/callback?ott=<token>`.
 * 4. The mobile app exchanges `ott` via `POST /api/auth/one-time-token/verify`
 *    and receives the signed bearer token in the `set-auth-token` header.
 */
export function mobileOAuthPlugin(options: MobileOAuthPluginOptions): BetterAuthPlugin {
  const scheme = options.mobileScheme.trim().toLowerCase();
  const callbackDeepLink = `${scheme}://auth/callback`;
  const ottTtlMs = (options.oneTimeTokenTtlSeconds ?? DEFAULT_OTT_TTL_SECONDS) * 1000;

  return {
    id: 'mobile-oauth',
    endpoints: {
      mobileGoogleSignIn: createAuthEndpoint(
        '/mobile/google',
        {
          method: 'GET',
        },
        async (ctx) => {
          const providers = ctx.context.socialProviders;
          const googleProvider = providers.find((provider) => provider.id === 'google');
          if (!googleProvider) {
            throw ctx.redirect(`${callbackDeepLink}?error=provider_not_found`);
          }

          const codeVerifier = randomBytes(32).toString('base64url');
          const idTokenNonce = generateIdTokenNonce(googleProvider);
          const baseUrl = ctx.context.baseURL.replace(/\/$/, '');

          const { state } = await generateGenericState(ctx, {
            callbackURL: `${baseUrl}/mobile/callback`,
            errorURL: callbackDeepLink,
            codeVerifier,
            expiresAt: Date.now() + OAUTH_STATE_TTL_MS,
            idTokenNonce,
          });

          const authUrl = await googleProvider.createAuthorizationURL({
            state,
            codeVerifier,
            idTokenNonce,
            redirectURI: `${baseUrl}${getOAuthCallbackPath(googleProvider)}`,
          });

          throw ctx.redirect(authUrl.toString());
        },
      ),
      mobileOAuthCallback: createAuthEndpoint(
        '/mobile/callback',
        {
          method: 'GET',
          use: [sessionMiddleware],
        },
        async (ctx) => {
          const session = ctx.context.session;
          if (!session) {
            throw ctx.redirect(`${callbackDeepLink}?error=session_not_found`);
          }

          const rawToken = randomBytes(32).toString('base64url');
          const hashedToken = hashOneTimeToken(rawToken);
          const expiresAt = new Date(Date.now() + ottTtlMs);

          const created = await ctx.context.internalAdapter.createVerificationValue({
            identifier: `one-time-token:${hashedToken}`,
            value: session.session.token,
            expiresAt,
          });

          // Clear the ephemeral system-browser cookie so no residual session
          // remains inside Chrome Custom Tabs / ASWebAuthenticationSession.
          deleteSessionCookie(ctx);

          if (!created) {
            throw ctx.redirect(`${callbackDeepLink}?error=token_generation_failed`);
          }

          const redirectUrl = new URL(callbackDeepLink);
          redirectUrl.searchParams.set('ott', rawToken);
          throw ctx.redirect(redirectUrl.toString());
        },
      ),
    },
  };
}
