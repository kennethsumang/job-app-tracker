import { SignInAccountLimiter } from './sign-in-account-limiter';

describe('SignInAccountLimiter (JAT-20)', () => {
  it('locks an account after reaching maxFailures and applies exponential backoff', () => {
    const limiter = new SignInAccountLimiter({
      maxFailures: 3,
      baseLockoutMs: 60_000,
      maxLockoutMs: 180_000,
      failureWindowMs: 600_000,
    });
    const t0 = 1_000_000;

    limiter.recordFailure('User@Example.com', t0);
    limiter.recordFailure('user@example.com ', t0 + 1_000);
    expect(limiter.checkLocked('user@example.com', t0 + 2_000).locked).toBe(false);

    // 3rd failure triggers 60s lockout
    limiter.recordFailure('USER@example.com', t0 + 2_000);
    expect(limiter.checkLocked('user@example.com', t0 + 3_000)).toEqual({
      locked: true,
      retryAfterSeconds: 59,
    });

    // Unlocked after 60s
    expect(limiter.checkLocked('user@example.com', t0 + 62_000).locked).toBe(false);

    // 4th failure triggers 120s lockout
    limiter.recordFailure('user@example.com', t0 + 62_000);
    expect(limiter.checkLocked('user@example.com', t0 + 62_000)).toEqual({
      locked: true,
      retryAfterSeconds: 120,
    });

    // 5th failure is capped at maxLockoutMs (180s)
    limiter.recordFailure('user@example.com', t0 + 200_000);
    expect(limiter.checkLocked('user@example.com', t0 + 200_000)).toEqual({
      locked: true,
      retryAfterSeconds: 180,
    });
  });

  it('clears failure history on successful sign-in without affecting other accounts', () => {
    const limiter = new SignInAccountLimiter({ maxFailures: 2, baseLockoutMs: 60_000 });
    const t0 = 1_000_000;

    limiter.recordFailure('alice@example.com', t0);
    limiter.recordFailure('alice@example.com', t0 + 1_000);
    limiter.recordFailure('bob@example.com', t0);
    limiter.recordFailure('bob@example.com', t0 + 1_000);

    limiter.recordSuccess('alice@example.com');

    expect(limiter.checkLocked('alice@example.com', t0 + 2_000).locked).toBe(false);
    expect(limiter.checkLocked('bob@example.com', t0 + 2_000).locked).toBe(true);
  });

  it('resets failure count after failureWindowMs elapses', () => {
    const limiter = new SignInAccountLimiter({
      maxFailures: 2,
      baseLockoutMs: 60_000,
      failureWindowMs: 120_000,
    });
    const t0 = 1_000_000;

    limiter.recordFailure('alice@example.com', t0);
    limiter.recordFailure('alice@example.com', t0 + 125_000);

    expect(limiter.checkLocked('alice@example.com', t0 + 126_000).locked).toBe(false);
  });
});
