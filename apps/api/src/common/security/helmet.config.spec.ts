import type { Request, Response } from 'express';
import { createDocsCspMiddleware, createGlobalHelmetMiddleware } from './helmet.config';

/**
 * Invoke a chain of Express middleware functions in-process without opening a
 * TCP socket, collecting the response headers they set.
 */
function runMiddleware(middlewares: ReturnType<typeof createGlobalHelmetMiddleware>[]): Record<string, string> {
  const headers: Record<string, string> = {};
  const req = {} as Request;
  const res = {
    setHeader(name: string, value: string | number | readonly string[]) {
      headers[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value);
      return this;
    },
    getHeader(name: string) {
      return headers[name.toLowerCase()];
    },
    removeHeader(name: string) {
      delete headers[name.toLowerCase()];
    },
  } as unknown as Response;

  for (const middleware of middlewares) {
    let nextCalled = false;
    middleware(req, res, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(true);
  }

  return headers;
}

describe('Helmet CSP configuration', () => {
  it('applies strict default CSP without unsafe-inline or jsdelivr globally', () => {
    const headers = runMiddleware([createGlobalHelmetMiddleware()]);

    const csp = headers['content-security-policy'];
    expect(csp).toBeDefined();
    expect(csp).toContain("script-src 'self';");
    expect(csp).not.toContain('cdn.jsdelivr.net');
    expect(csp).not.toContain('scalar.com');
    expect(headers['x-content-type-options']).toBe('nosniff');
  });

  it('overrides only CSP with the relaxed Scalar policy when /docs middleware runs after global helmet', () => {
    const headers = runMiddleware([createGlobalHelmetMiddleware(), createDocsCspMiddleware()]);

    const csp = headers['content-security-policy'];
    expect(csp).toBeDefined();
    expect(csp).toContain("script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net");
    expect(csp).toContain('https://fonts.scalar.com');
    expect(csp).toContain('https://api.scalar.com');
    // Other global Helmet security headers remain intact
    expect(headers['x-content-type-options']).toBe('nosniff');
  });
});
