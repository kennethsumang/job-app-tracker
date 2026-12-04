export interface SignInAccountLimiterOptions {
  /** Number of consecutive failed sign-ins before temporary lockout begins. */
  maxFailures?: number;
  /** Initial lockout duration in ms after hitting `maxFailures`. Doubles per subsequent failure. */
  baseLockoutMs?: number;
  /** Maximum lockout duration in ms. */
  maxLockoutMs?: number;
  /** Window in ms after which stale failure counts reset. */
  failureWindowMs?: number;
  /** Maximum entries retained in memory to bound heap usage. */
  maxEntries?: number;
}

interface AccountAttemptRecord {
  failures: number;
  lastFailureAt: number;
  lockedUntil: number;
}

/**
 * In-memory per-account failed sign-in tracker with exponential backoff.
 *
 * Complements IP-based rate limiting by throttling distributed credential
 * stuffing aimed at a single email address from rotating IPs.
 */
export class SignInAccountLimiter {
  private readonly maxFailures: number;
  private readonly baseLockoutMs: number;
  private readonly maxLockoutMs: number;
  private readonly failureWindowMs: number;
  private readonly maxEntries: number;
  private readonly records = new Map<string, AccountAttemptRecord>();

  constructor(options: SignInAccountLimiterOptions = {}) {
    this.maxFailures = options.maxFailures ?? 5;
    this.baseLockoutMs = options.baseLockoutMs ?? 60_000;
    this.maxLockoutMs = options.maxLockoutMs ?? 15 * 60_000;
    this.failureWindowMs = options.failureWindowMs ?? 15 * 60_000;
    this.maxEntries = options.maxEntries ?? 10_000;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private prune(now: number): void {
    for (const [key, record] of this.records) {
      const expiredLock = record.lockedUntil <= now;
      const expiredWindow = now - record.lastFailureAt >= this.failureWindowMs;
      if (expiredLock && expiredWindow) {
        this.records.delete(key);
      }
    }

    if (this.records.size <= this.maxEntries) {
      return;
    }

    const overflow = this.records.size - this.maxEntries;
    let removed = 0;
    for (const key of this.records.keys()) {
      this.records.delete(key);
      if (++removed >= overflow) {
        break;
      }
    }
  }

  checkLocked(email: string, now = Date.now()): { locked: boolean; retryAfterSeconds: number } {
    const key = this.normalizeEmail(email);
    if (!key) {
      return { locked: false, retryAfterSeconds: 0 };
    }

    const record = this.records.get(key);
    if (!record) {
      return { locked: false, retryAfterSeconds: 0 };
    }

    if (record.lockedUntil > now) {
      return {
        locked: true,
        retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
      };
    }

    if (now - record.lastFailureAt >= this.failureWindowMs) {
      this.records.delete(key);
    }

    return { locked: false, retryAfterSeconds: 0 };
  }

  recordFailure(email: string, now = Date.now()): void {
    const key = this.normalizeEmail(email);
    if (!key) {
      return;
    }

    this.prune(now);

    const existing = this.records.get(key);
    const resetWindow = !existing || now - existing.lastFailureAt >= this.failureWindowMs;
    const failures = resetWindow ? 1 : existing.failures + 1;

    let lockedUntil = 0;
    if (failures >= this.maxFailures) {
      const exponent = failures - this.maxFailures;
      const duration = Math.min(this.baseLockoutMs * 2 ** exponent, this.maxLockoutMs);
      lockedUntil = now + duration;
    }

    this.records.set(key, {
      failures,
      lastFailureAt: now,
      lockedUntil,
    });
  }

  recordSuccess(email: string): void {
    const key = this.normalizeEmail(email);
    if (!key) {
      return;
    }
    this.records.delete(key);
  }
}
