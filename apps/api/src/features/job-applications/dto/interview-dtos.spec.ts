import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateInterviewDto } from './create-interview.dto';
import { GetUpcomingInterviewsDto } from './get-upcoming-interviews.dto';
import { GetUserInterviewsDto } from './get-user-interviews.dto';
import { UpdateInterviewDto } from './update-interview.dto';

describe('Interview DTOs timezone validation', () => {
  describe('CreateInterviewDto', () => {
    const validBase = {
      type: 'TECHNICAL',
      scheduledAt: '2026-07-20T14:00:00.000Z',
    };

    it('should accept valid IANA timezones', async () => {
      for (const timezone of ['America/New_York', 'Asia/Manila', 'UTC', 'Etc/UTC']) {
        const dto = plainToInstance(CreateInterviewDto, { ...validBase, timezone });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should reject invalid timezone values', async () => {
      for (const timezone of ['Invalid/Zone', 'FOO', '', '   ']) {
        const dto = plainToInstance(CreateInterviewDto, { ...validBase, timezone });
        const errors = await validate(dto);
        expect(errors.some((e) => e.property === 'timezone')).toBe(true);
      }
    });
  });

  describe('UpdateInterviewDto', () => {
    it('should accept omitted timezone', async () => {
      const dto = plainToInstance(UpdateInterviewDto, {});
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept valid IANA timezone', async () => {
      const dto = plainToInstance(UpdateInterviewDto, { timezone: 'Europe/London' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid timezone', async () => {
      const dto = plainToInstance(UpdateInterviewDto, { timezone: 'Mars/Olympus_Mons' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('timezone');
    });
  });

  describe('GetUserInterviewsDto', () => {
    const validBase = {
      from: '2026-07-01T00:00:00',
      to: '2026-07-31T23:59:59',
    };

    it('should accept valid IANA timezone', async () => {
      const dto = plainToInstance(GetUserInterviewsDto, { ...validBase, timezone: 'Asia/Tokyo' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid timezone', async () => {
      const dto = plainToInstance(GetUserInterviewsDto, { ...validBase, timezone: 'Not/A_Timezone' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('timezone');
    });
  });

  describe('GetUpcomingInterviewsDto', () => {
    const validBase = {
      from: '2026-07-01T00:00:00',
      top: 5,
    };

    it('should accept valid IANA timezone', async () => {
      const dto = plainToInstance(GetUpcomingInterviewsDto, { ...validBase, timezone: 'America/Los_Angeles' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid timezone', async () => {
      const dto = plainToInstance(GetUpcomingInterviewsDto, { ...validBase, timezone: 'Bogus/Zone' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('timezone');
    });
  });
});
