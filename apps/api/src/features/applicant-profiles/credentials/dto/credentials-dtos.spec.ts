import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { isSafeStringRecord } from '../../work-experiences/validators/work-experience-validators';
import { CREDENTIAL_LIMITS, SyncCredentialsDto } from './sync-credentials.dto';

async function validateSync(payload: Record<string, unknown>) {
  const instance = plainToInstance(SyncCredentialsDto, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  return { instance, errors };
}

describe('SyncCredentialsDto', () => {
  it('accepts an empty items array to clear all credentials', async () => {
    const { errors } = await validateSync({ items: [] });
    expect(errors).toHaveLength(0);
  });

  it('accepts valid certifications and licenses, trimming strings and mapping empty nullable fields to null', async () => {
    const { instance, errors } = await validateSync({
      items: [
        {
          id: '  cred-1  ',
          type: 'CERTIFICATION',
          name: '  AWS Solutions Architect  ',
          issuingOrganization: '  Amazon Web Services  ',
          credentialId: '   ',
          credentialUrl: '  https://www.credly.com/badges/example  ',
          issuedAt: '2024-03-15',
          expiresAt: '',
          doesNotExpire: true,
          sortOrder: 0,
          metadata: { badgeTier: 'Associate' },
        },
        {
          type: 'LICENSE',
          name: 'Registered Electrical Engineer',
          issuingOrganization: 'PRC',
          credentialId: 'REE-98765',
          credentialUrl: '',
          issuedAt: '2020-05-01',
          expiresAt: '2027-05-01',
        },
      ],
    });

    expect(errors).toHaveLength(0);
    expect(instance.items[0].id).toBe('cred-1');
    expect(instance.items[0].name).toBe('AWS Solutions Architect');
    expect(instance.items[0].credentialId).toBeNull();
    expect(instance.items[0].credentialUrl).toBe('https://www.credly.com/badges/example');
    expect(instance.items[0].expiresAt).toBeNull();
    expect(instance.items[1].credentialUrl).toBeNull();
  });

  it('rejects invalid credential types, missing required fields, invalid calendar dates, and non-whitelisted fields', async () => {
    const { errors } = await validateSync({
      items: [
        {
          type: 'INVALID_TYPE',
          name: '   ',
          issuingOrganization: '',
          issuedAt: '2026-02-30',
          expiresAt: '2026-13-01',
          profileId: 'spoofed',
        },
      ],
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('items');
  });

  it('rejects unsafe URL protocols (javascript:, data:, file:) and protocol-less URLs', async () => {
    for (const badUrl of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///etc/passwd',
      'credly.com/badges/123',
    ]) {
      const { errors } = await validateSync({
        items: [
          {
            type: 'CERTIFICATION',
            name: 'Cert',
            issuingOrganization: 'Org',
            credentialUrl: badUrl,
          },
        ],
      });
      expect(errors).toHaveLength(1);
    }
  });

  it('rejects items exceeding the maximum limit per profile', async () => {
    const { errors } = await validateSync({
      items: Array.from({ length: CREDENTIAL_LIMITS.maxCredentialsPerProfile + 1 }, (_, i) => ({
        type: 'CERTIFICATION',
        name: `Cert ${i}`,
        issuingOrganization: 'Org',
      })),
    });

    expect(errors.map((e) => e.property)).toContain('items');
  });

  it('rejects prototype-polluting metadata keys and non-string metadata values', async () => {
    expect(isSafeStringRecord(JSON.parse('{"__proto__":"bad"}'))).toBe(false);
    expect(isSafeStringRecord({ constructor: 'bad' })).toBe(false);

    const { errors: prototypeErrors } = await validateSync({
      items: [
        {
          type: 'LICENSE',
          name: 'License',
          issuingOrganization: 'Org',
          metadata: { prototype: 'bad' },
        },
      ],
    });
    expect(prototypeErrors).toHaveLength(1);

    const { errors: nonStringErrors } = await validateSync({
      items: [
        {
          type: 'LICENSE',
          name: 'License',
          issuingOrganization: 'Org',
          metadata: { ceu: 12 },
        },
      ],
    });
    expect(nonStringErrors).toHaveLength(1);
  });
});
