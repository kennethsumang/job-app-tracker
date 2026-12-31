import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { isSafeStringRecord } from '../validators/work-experience-validators';
import { MAX_WORK_EXPERIENCES_PER_PROFILE, SyncWorkExperiencesDto } from './sync-work-experiences.dto';

async function validateSync(payload: Record<string, unknown>) {
  const instance = plainToInstance(SyncWorkExperiencesDto, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  return { instance, errors };
}

describe('SyncWorkExperiencesDto', () => {
  it('accepts an empty items array to clear all work experiences', async () => {
    const { errors } = await validateSync({ items: [] });
    expect(errors).toHaveLength(0);
  });

  it('accepts valid new and existing items, trimming strings and mapping empty nullable fields to null', async () => {
    const { instance, errors } = await validateSync({
      items: [
        {
          id: '  work-1  ',
          companyName: '  Acme Corp  ',
          jobTitle: '  Senior Engineer  ',
          employmentType: 'FULL_TIME',
          workplaceType: 'REMOTE',
          location: '   ',
          startDate: '2024-01-15',
          endDate: '',
          isCurrent: true,
          summary: '',
          highlights: ['  Cut p95 latency by 40%  '],
          sortOrder: 0,
          metadata: { teamSize: '8' },
        },
        {
          companyName: 'Beta Labs',
          jobTitle: 'Engineer',
          startDate: '2022-01-01',
          endDate: '2023-12-31',
        },
      ],
    });

    expect(errors).toHaveLength(0);
    expect(instance.items[0].id).toBe('work-1');
    expect(instance.items[0].companyName).toBe('Acme Corp');
    expect(instance.items[0].location).toBeNull();
    expect(instance.items[0].endDate).toBeNull();
    expect(instance.items[0].summary).toBeNull();
    expect(instance.items[0].highlights).toEqual(['Cut p95 latency by 40%']);
  });

  it('rejects invalid calendar dates, missing required fields, and non-whitelisted properties', async () => {
    const { errors } = await validateSync({
      items: [
        {
          companyName: '   ',
          jobTitle: '',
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
      items: Array.from({ length: MAX_WORK_EXPERIENCES_PER_PROFILE + 1 }, (_, i) => ({
        companyName: `Co ${i}`,
        jobTitle: 'Engineer',
        startDate: '2024-01-01',
      })),
    });

    expect(errors.map((e) => e.property)).toContain('items');
  });

  it('rejects prototype-polluting metadata keys and non-string metadata values', async () => {
    expect(isSafeStringRecord(JSON.parse('{"__proto__":"bad"}'))).toBe(false);
    expect(isSafeStringRecord({ constructor: 'bad' })).toBe(false);
    expect(isSafeStringRecord({ prototype: 'bad' })).toBe(false);

    const { errors: prototypeErrors } = await validateSync({
      items: [
        {
          companyName: 'Acme Corp',
          jobTitle: 'Engineer',
          startDate: '2024-01-01',
          metadata: { prototype: 'bad' },
        },
      ],
    });
    expect(prototypeErrors).toHaveLength(1);

    const { errors: nonStringErrors } = await validateSync({
      items: [
        {
          companyName: 'Acme Corp',
          jobTitle: 'Engineer',
          startDate: '2024-01-01',
          metadata: { teamSize: 8 },
        },
      ],
    });
    expect(nonStringErrors).toHaveLength(1);
  });
});
