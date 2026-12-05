import express from 'express';
import { getThrottlerTracker } from './app.module';

describe('Throttler IP tracking with Express trust proxy (JAT-23)', () => {
  function resolveTrackerWithTrustProxy(
    trustProxy: false | number | string,
    forwardedFor: string,
    remoteAddress = '10.0.0.1',
  ): string {
    const app = express();
    app.set('trust proxy', trustProxy);

    const req = Object.create(app.request) as Record<string, unknown>;
    req.app = app;
    req.headers = { 'x-forwarded-for': forwardedFor };
    req.socket = { remoteAddress };

    return getThrottlerTracker(req);
  }

  it('ignores spoofed left-most X-Forwarded-For when trust proxy is 1 hop', () => {
    const tracker1 = resolveTrackerWithTrustProxy(1, '1.2.3.4, 203.0.113.5');
    const tracker2 = resolveTrackerWithTrustProxy(1, '9.8.7.6, 203.0.113.5');

    expect(tracker1).toBe('203.0.113.5');
    expect(tracker2).toBe('203.0.113.5');
  });

  it('resolves the right-most untrusted client IP when trust proxy is 2 hops', () => {
    const tracker = resolveTrackerWithTrustProxy(2, '1.2.3.4, 203.0.113.5, 198.51.100.2');

    expect(tracker).toBe('203.0.113.5');
  });

  it('trusts only configured proxy CIDRs when trust proxy is a CIDR list', () => {
    const tracker = resolveTrackerWithTrustProxy('10.0.0.0/8', '1.2.3.4, 203.0.113.5', '10.0.0.1');
    const untrustedPeer = resolveTrackerWithTrustProxy('10.0.0.0/8', '1.2.3.4, 203.0.113.5', '192.0.2.9');

    expect(tracker).toBe('203.0.113.5');
    expect(untrustedPeer).toBe('192.0.2.9');
  });

  it('ignores X-Forwarded-For completely when trust proxy is false', () => {
    const tracker = resolveTrackerWithTrustProxy(false, '1.2.3.4, 203.0.113.5', '198.51.100.7');

    expect(tracker).toBe('198.51.100.7');
  });

  it('never parses req.headers["x-forwarded-for"] directly in getThrottlerTracker', () => {
    const tracker = getThrottlerTracker({
      ip: '203.0.113.5',
      headers: { 'x-forwarded-for': '1.2.3.4, 203.0.113.5' },
      socket: { remoteAddress: '10.0.0.1' },
    });

    expect(tracker).toBe('203.0.113.5');
  });

  it('falls back to socket.remoteAddress and then "unknown" when req.ip is absent', () => {
    expect(getThrottlerTracker({ socket: { remoteAddress: '10.0.0.1' } })).toBe('10.0.0.1');
    expect(getThrottlerTracker({})).toBe('unknown');
  });
});
