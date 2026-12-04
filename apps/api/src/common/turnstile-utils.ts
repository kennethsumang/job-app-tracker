/**
 * Cloudflare's published dummy Turnstile secret keys (always pass, always fail,
 * and token-already-spent). Permitted in development/test, rejected in production.
 */
export const CLOUDFLARE_TURNSTILE_TEST_SECRET_KEYS = new Set<string>([
  '1x0000000000000000000000000000000AA',
  '2x0000000000000000000000000000000AA',
  '3x0000000000000000000000000000000AA',
]);

/**
 * Returns true if the given key matches one of Cloudflare's published dummy
 * Turnstile test secret keys.
 */
export function isCloudflareTurnstileTestKey(key: string): boolean {
  return CLOUDFLARE_TURNSTILE_TEST_SECRET_KEYS.has(key.trim());
}

/**
 * Validate and normalize TURNSTILE_SECRET_KEY.
 *
 * In production, a non-empty real secret key is required and Cloudflare's
 * published dummy test keys are rejected so CAPTCHA cannot be silently disabled
 * or bypassed. Outside production, empty values and test keys are allowed.
 */
export function validateTurnstileSecretKey(raw: unknown, opts: { isProduction: boolean }): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';

  if (trimmed === '') {
    if (opts.isProduction) {
      throw new Error(
        'Required environment variable "TURNSTILE_SECRET_KEY" is missing or empty. ' +
          'Expected type: Cloudflare Turnstile secret key (required in production).',
      );
    }
    return '';
  }

  if (opts.isProduction && isCloudflareTurnstileTestKey(trimmed)) {
    throw new Error(
      'Environment variable "TURNSTILE_SECRET_KEY" cannot use a Cloudflare Turnstile test key in production.',
    );
  }

  return trimmed;
}
