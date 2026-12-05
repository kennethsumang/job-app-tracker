import { resolveDatabaseSsl } from './database';

describe('resolveDatabaseSsl (JAT-45)', () => {
  it.each([
    'postgres://user:pass@localhost:5432/db',
    'postgres://user:pass@127.0.0.1:5432/db',
    'postgres://user:pass@[::1]:5432/db',
  ])('returns undefined (no forced TLS) for local host %s', (url) => {
    expect(resolveDatabaseSsl(url)).toBeUndefined();
  });

  it.each([
    'postgres://user:pass@db.neon.tech:5432/db',
    'postgresql://user:pass@ep-cool-forest.us-east-2.aws.neon.tech/neondb',
    'postgres://user:pass@10.0.1.25:5432/prod',
  ])('enables verified TLS ({ rejectUnauthorized: true }) for remote host %s', (url) => {
    expect(resolveDatabaseSsl(url)).toEqual({ rejectUnauthorized: true });
  });

  it('honors explicit sslmode=disable even for remote hosts', () => {
    expect(resolveDatabaseSsl('postgres://user:pass@postgres:5432/db?sslmode=disable')).toBe(false);
  });

  it('honors explicit sslmode=no-verify', () => {
    expect(resolveDatabaseSsl('postgres://user:pass@db.example.com:5432/db?sslmode=no-verify')).toEqual({
      rejectUnauthorized: false,
    });
  });

  it.each(['require', 'prefer', 'verify-ca', 'verify-full'])(
    'enables verified TLS when sslmode=%s is set even on localhost',
    (mode) => {
      expect(resolveDatabaseSsl(`postgres://user:pass@localhost:5432/db?sslmode=${mode}`)).toEqual({
        rejectUnauthorized: true,
      });
    },
  );
});
