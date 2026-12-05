import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';

describe('UpdateUserDto (JAT-36)', () => {
  async function validateDto(payload: Record<string, unknown>) {
    const dto = plainToInstance(UpdateUserDto, payload);
    return validate(dto);
  }

  it('accepts an empty payload', async () => {
    expect(await validateDto({})).toHaveLength(0);
  });

  it('accepts valid name, ISO 4217 defaultCurrency, and https image URL', async () => {
    const errors = await validateDto({
      name: 'Jane Doe',
      defaultCurrency: 'USD',
      image: 'https://lh3.googleusercontent.com/a/ACg8ocK123456=s96-c',
    });

    expect(errors).toHaveLength(0);
  });

  it('accepts name up to 100 characters and rejects name exceeding 100 characters', async () => {
    expect(await validateDto({ name: 'a'.repeat(100) })).toHaveLength(0);

    const errors = await validateDto({ name: 'a'.repeat(101) });
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('name');
    expect(errors[0].constraints).toHaveProperty('maxLength');
  });

  it.each(['PHP', 'USD', 'EUR', 'JPY', 'GBP'])('accepts valid ISO 4217 currency %s', async (currency) => {
    expect(await validateDto({ defaultCurrency: currency })).toHaveLength(0);
  });

  it.each(['INVALID', 'ZZZ', 'US', '123', '', 'DROP TABLE users'])(
    'rejects invalid defaultCurrency %j',
    async (bad) => {
      const errors = await validateDto({ defaultCurrency: bad });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('defaultCurrency');
      expect(errors[0].constraints).toHaveProperty('isISO4217CurrencyCode');
    },
  );

  it.each([
    'javascript:alert(1)',
    'data:image/svg+xml,<svg onload=alert(1)>',
    'http://example.com/avatar.png',
    'ftp://example.com/avatar.png',
    'example.com/avatar.png',
    '//example.com/avatar.png',
    'not-a-url',
  ])('rejects unsafe or non-https image URL %j', async (badImage) => {
    const errors = await validateDto({ image: badImage });
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('image');
    expect(errors[0].constraints).toHaveProperty('isUrl');
  });

  it('rejects image URL exceeding 2048 characters', async () => {
    const longUrl = `https://example.com/${'a'.repeat(2040)}`;
    const errors = await validateDto({ image: longUrl });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('image');
    expect(errors[0].constraints).toHaveProperty('maxLength');
  });
});
