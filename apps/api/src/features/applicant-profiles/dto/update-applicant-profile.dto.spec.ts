import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateApplicantProfileDto } from './update-applicant-profile.dto';

async function validateDto(payload: Record<string, unknown>) {
  const instance = plainToInstance(UpdateApplicantProfileDto, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  return { instance, errors };
}

describe('UpdateApplicantProfileDto', () => {
  it('accepts an empty payload for partial updates', async () => {
    const { errors } = await validateDto({});
    expect(errors).toHaveLength(0);
  });

  it('accepts a fully populated valid payload and trims strings', async () => {
    const { instance, errors } = await validateDto({
      fullName: '  Jane Doe  ',
      headline: '  Senior Full-Stack Engineer  ',
      summary: '  Builds reliable web systems.  ',
      email: '  jane.doe@example.com  ',
      phone: '  +63 (917) 123-4567  ',
      location: '  Manila, Philippines  ',
      links: [
        { label: '  GitHub  ', url: '  https://github.com/janedoe  ', type: '  github  ' },
        { label: 'Portfolio', url: 'http://janedoe.dev' },
      ],
      customFields: [{ label: '  Work Authorization  ', value: '  PH Citizen  ' }],
    });

    expect(errors).toHaveLength(0);
    expect(instance.fullName).toBe('Jane Doe');
    expect(instance.headline).toBe('Senior Full-Stack Engineer');
    expect(instance.email).toBe('jane.doe@example.com');
    expect(instance.phone).toBe('+63 (917) 123-4567');
    expect(instance.links?.[0]).toEqual({
      label: 'GitHub',
      url: 'https://github.com/janedoe',
      type: 'github',
    });
    expect(instance.customFields?.[0]).toEqual({
      label: 'Work Authorization',
      value: 'PH Citizen',
    });
  });

  it('allows explicit null values on nullable scalar fields to clear PII', async () => {
    const { instance, errors } = await validateDto({
      fullName: null,
      headline: null,
      summary: null,
      email: null,
      phone: null,
      location: null,
    });

    expect(errors).toHaveLength(0);
    expect(instance.fullName).toBeNull();
    expect(instance.email).toBeNull();
    expect(instance.phone).toBeNull();
  });

  it('maps empty and whitespace-only strings on nullable scalar fields to null', async () => {
    const { instance, errors } = await validateDto({
      fullName: '',
      headline: '   ',
      summary: '\t\n',
      email: '',
      phone: '   ',
      location: '',
    });

    expect(errors).toHaveLength(0);
    expect(instance.fullName).toBeNull();
    expect(instance.headline).toBeNull();
    expect(instance.summary).toBeNull();
    expect(instance.email).toBeNull();
    expect(instance.phone).toBeNull();
    expect(instance.location).toBeNull();
  });

  it('rejects invalid email addresses', async () => {
    const { errors } = await validateDto({ email: 'not-an-email' });
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('rejects invalid phone numbers', async () => {
    for (const badPhone of ['123', 'abc-def-ghij', '+63 917 123 4567; DROP TABLE users;', '1'.repeat(35)]) {
      const { errors } = await validateDto({ phone: badPhone });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('phone');
    }
  });

  it('rejects unsafe URL protocols (javascript:, data:, file:) and protocol-less URLs', async () => {
    for (const badUrl of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///etc/passwd',
      'github.com/janedoe',
    ]) {
      const { errors } = await validateDto({
        links: [{ label: 'Bad Link', url: badUrl }],
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('links');
    }
  });

  it('rejects links without an accessible non-empty label', async () => {
    const { errors } = await validateDto({
      links: [{ label: '   ', url: 'https://example.com' }],
    });
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('links');
  });

  it('rejects links array exceeding 20 items and customFields exceeding 30 items', async () => {
    const tooManyLinks = Array.from({ length: 21 }, (_, i) => ({
      label: `Link ${i}`,
      url: `https://example.com/${i}`,
    }));
    const tooManyFields = Array.from({ length: 31 }, (_, i) => ({
      label: `Field ${i}`,
      value: `Value ${i}`,
    }));

    const { errors } = await validateDto({
      links: tooManyLinks,
      customFields: tooManyFields,
    });
    expect(errors.map((e) => e.property)).toEqual(expect.arrayContaining(['links', 'customFields']));
  });

  it('rejects non-whitelisted top-level and nested properties (e.g. userId, id)', async () => {
    const { errors: topErrors } = await validateDto({
      userId: 'other-user',
      fullName: 'Jane Doe',
    });
    expect(topErrors.map((e) => e.property)).toContain('userId');

    const { errors: nestedErrors } = await validateDto({
      links: [{ label: 'Site', url: 'https://example.com', injected: true }],
    });
    expect(nestedErrors).toHaveLength(1);
    expect(nestedErrors[0].property).toBe('links');
  });

  it('rejects scalar fields exceeding maximum length', async () => {
    const { errors } = await validateDto({
      fullName: 'a'.repeat(121),
      headline: 'a'.repeat(201),
      summary: 'a'.repeat(5001),
      location: 'a'.repeat(201),
    });

    expect(errors.map((e) => e.property)).toEqual(
      expect.arrayContaining(['fullName', 'headline', 'summary', 'location']),
    );
  });
});
