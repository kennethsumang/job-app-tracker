import type { RequestHandler } from 'express';
import helmet from 'helmet';

/**
 * Global security headers middleware using Helmet's strict defaults
 * (including `script-src 'self'` with no `'unsafe-inline'` or external CDNs).
 */
export function createGlobalHelmetMiddleware(): RequestHandler {
  return helmet();
}

/**
 * Relaxed Content-Security-Policy middleware scoped exclusively to the
 * non-production `/docs` Scalar API reference route. Scalar loads its bundle
 * from jsDelivr and injects an inline config script and styles.
 */
export function createDocsCspMiddleware(): RequestHandler {
  return helmet.contentSecurityPolicy({
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'script-src': ["'self'", 'https://cdn.jsdelivr.net', "'unsafe-inline'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      'img-src': ["'self'", 'data:', 'https://cdn.jsdelivr.net'],
      'font-src': ["'self'", 'data:', 'https://cdn.jsdelivr.net', 'https://fonts.scalar.com'],
      'connect-src': ["'self'", 'https://cdn.jsdelivr.net', 'https://api.scalar.com'],
    },
  });
}
