import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { isSafeStringRecord } from '../../work-experiences/validators/work-experience-validators';
import { EDUCATION_LIMITS, SyncEducationsDto } from './sync-educations.dto';

async function validateSync(payload: Record<string, unknown>) {
  const instance = plainToInstance(SyncEducationsDto, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  return { instance, errors };
}

describe('SyncEducationsDto', () => {
  it('accepts an empty items array to clear all educations', async () => {
    const { errors } = await validateSync({ items: [] });
    expect(errors).toHaveLength(0);
  });

  it('accepts valid new and existing items, trimming strings and mapping empty nullable fields to null', async () => {
    const { instance, errors } = await validateSync({
      items: [
        {
          id: '  edu-1  ',
          institution: '  University of the Philippines  ',
          program: '  B.S. in Computer Science  ',
          location: '   ',
          startDate: '2018-08-01',
          endDate: '',
          isCurrent: true,
          achievements: '   ',
          highlights: ['  Dean’s Lister  '],
          sortOrder: 0,
          metadata: { thesisAdvisor: 'Dr. Santos' },
        },
        {
          institution: 'State High School',
          program: 'STEM Track',
          endDate: '2018-04-01',
          achievements: 'With High Honors',
        },
      ],
    });

    expect(errors).toHaveLength(0);
    expect(instance.items[0].id).toBe('edu-1');
    expect(instance.items[0].institution).toBe('University of the Philippines');
    expect(instance.items[0].program).toBe('B.S. in Computer Science');
    expect(instance.items[0].location).toBeNull();
    expect(instance.items[0].endDate).toBeNull();
    expect(instance.items[0].achievements).toBeNull();
    expect(instance.items[0].highlights).toEqual(['Dean’s Lister']);
    expect(instance.items[1].startDate).toBeUndefined();
  });

  it('rejects missing institution, invalid calendar dates, and non-whitelisted fields', async () => {
    const { errors } = await validateSync({
      items: [
        {
          institution: '   ',
          startDate: '2026-02-30',
          endDate: '2026-13-01',
          profileId: 'spoofed',
        },
      ],
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('items');
  });

  it('rejects items exceeding the maximum limit per profile', async () => {
    const { errors } = await validateSync({
      items: Array.from({ length: EDUCATION_LIMITS.maxEducationsPerProfile + 1 }, (_, i) => ({
        institution: `University ${i}`,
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
          institution: 'University',
          metadata: { prototype: 'bad' },
        },
      ],
    });
    expect(prototypeErrors).toHaveLength(1);

    const { errors: nonStringErrors } = await validateSync({
      items: [
        {
          institution: 'University',
          metadata: { rank: 1 },
        },
      ],
    });
    expect(nonStringErrors).toHaveLength(1);
  });
});
