import { getTableConfig } from 'drizzle-orm/pg-core';
import { account } from './schema';

describe('db schema: account', () => {
  const config = getTableConfig(account);

  // Better Auth 1.7.0-1.7.2 required `account.issuer`; from 1.7.3 it is no longer
  // written. A NOT NULL `issuer` makes every account insert (sign-up) fail, and
  // Better Auth rejects the schema at runtime (SchemaMismatchError).
  it('keeps issuer nullable so Better Auth can insert accounts without it', () => {
    const issuer = config.columns.find((column) => column.name === 'issuer');

    expect(issuer).toBeDefined();
    expect(issuer?.notNull).toBe(false);
  });

  it('does not enforce a unique index on (issuer, account_id)', () => {
    const names = config.indexes.map((index) => index.config.name);

    expect(names).not.toContain('account_issuer_account_id_unique');
  });
});
