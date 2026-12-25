import { getTableConfig } from 'drizzle-orm/pg-core';
import { account, applicantProfiles } from './schema';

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

describe('db schema: applicant_profiles', () => {
  const config = getTableConfig(applicantProfiles);

  it('defines all expected columns with proper nullability and defaults', () => {
    const byName = new Map(config.columns.map((column) => [column.name, column]));

    expect(byName.get('id')?.notNull).toBe(true);
    expect(byName.get('user_id')?.notNull).toBe(true);
    expect(byName.get('user_id')?.isUnique).toBe(true);

    for (const nullableCol of ['full_name', 'headline', 'summary', 'email', 'phone', 'location']) {
      expect(byName.get(nullableCol)).toBeDefined();
      expect(byName.get(nullableCol)?.notNull).toBe(false);
    }

    expect(byName.get('links')?.notNull).toBe(true);
    expect(byName.get('links')?.default).toEqual([]);
    expect(byName.get('custom_fields')?.notNull).toBe(true);
    expect(byName.get('custom_fields')?.default).toEqual([]);
    expect(byName.get('created_at')?.notNull).toBe(true);
    expect(byName.get('updated_at')?.notNull).toBe(true);
  });

  it('cascades deletion when the owning user is deleted', () => {
    const userFk = config.foreignKeys.find((fk) => fk.reference().columns.some((c) => c.name === 'user_id'));

    expect(userFk).toBeDefined();
    expect(userFk?.onDelete).toBe('cascade');
    expect(userFk?.reference().foreignTable).toBeDefined();
    expect(userFk?.reference().foreignColumns.map((c) => c.name)).toEqual(['id']);
  });
});
