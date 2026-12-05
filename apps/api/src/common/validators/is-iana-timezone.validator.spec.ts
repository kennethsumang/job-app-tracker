import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { IsIanaTimezone, isValidIanaTimezone } from './is-iana-timezone.validator';

class TestDto {
  @IsIanaTimezone()
  timezone!: string;
}

describe('isValidIanaTimezone', () => {
  it.each(['UTC', 'Etc/UTC', 'America/New_York', 'Asia/Manila', 'Europe/London', 'Asia/Tokyo', 'Pacific/Auckland'])(
    'should return true for valid timezone "%s"',
    (tz) => {
      expect(isValidIanaTimezone(tz)).toBe(true);
    },
  );

  it.each(['', '   ', 'Invalid/Zone', 'FOO', 'Mars/Olympus_Mons', 'America/Not_A_City', ' America/New_York '])(
    'should return false for invalid timezone string "%s"',
    (tz) => {
      expect(isValidIanaTimezone(tz)).toBe(false);
    },
  );

  it.each([undefined, null, 123, true, {}, []])('should return false for non-string value %p', (value) => {
    expect(isValidIanaTimezone(value)).toBe(false);
  });
});

describe('@IsIanaTimezone()', () => {
  it('should pass validation for a valid IANA timezone', async () => {
    const dto = plainToInstance(TestDto, { timezone: 'America/New_York' });
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation with a clear message for an invalid timezone', async () => {
    const dto = plainToInstance(TestDto, { timezone: 'Invalid/Zone' });
    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('timezone');
    expect(errors[0].constraints).toEqual({
      isIanaTimezone: 'timezone must be a valid IANA timezone',
    });
  });
});
