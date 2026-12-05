import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListApplicationsQueryDto } from './list-applications-query.dto';

async function validateQuery(plain: Record<string, unknown>) {
  const dto = plainToInstance(ListApplicationsQueryDto, plain);
  return { dto, errors: await validate(dto) };
}

describe('ListApplicationsQueryDto', () => {
  describe('statuses', () => {
    it('should accept omitted statuses', async () => {
      const { errors } = await validateQuery({});
      expect(errors).toHaveLength(0);
    });

    it('should accept a single valid status string', async () => {
      const { dto, errors } = await validateQuery({ statuses: 'APPLIED' });
      expect(errors).toHaveLength(0);
      expect(dto.statuses).toEqual(['APPLIED']);
    });

    it('should accept comma-separated valid statuses', async () => {
      const { dto, errors } = await validateQuery({ statuses: 'APPLIED, INTERVIEW , OFFER' });
      expect(errors).toHaveLength(0);
      expect(dto.statuses).toEqual(['APPLIED', 'INTERVIEW', 'OFFER']);
    });

    it('should accept an array of valid statuses', async () => {
      const { dto, errors } = await validateQuery({ statuses: ['DRAFT', 'SCREENING,TECHNICAL_INTERVIEW'] });
      expect(errors).toHaveLength(0);
      expect(dto.statuses).toEqual(['DRAFT', 'SCREENING', 'TECHNICAL_INTERVIEW']);
    });

    it('should accept all 10 valid statuses', async () => {
      const allStatuses = [
        'DRAFT',
        'APPLIED',
        'SCREENING',
        'INTERVIEW',
        'TECHNICAL_INTERVIEW',
        'FINAL_INTERVIEW',
        'OFFER',
        'ACCEPTED',
        'REJECTED',
        'WITHDRAWN',
      ];
      const { dto, errors } = await validateQuery({ statuses: allStatuses.join(',') });
      expect(errors).toHaveLength(0);
      expect(dto.statuses).toEqual(allStatuses);
    });

    it('should accept an empty statuses string as an empty array', async () => {
      const { dto, errors } = await validateQuery({ statuses: '' });
      expect(errors).toHaveLength(0);
      expect(dto.statuses).toEqual([]);
    });

    it('should reject unknown status values', async () => {
      const { errors } = await validateQuery({ statuses: 'FOO' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('statuses');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should reject when one of multiple statuses is invalid', async () => {
      const { errors } = await validateQuery({ statuses: 'APPLIED,UNKNOWN_STATUS' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('statuses');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should reject more than 10 statuses', async () => {
      const elevenStatuses = Array.from({ length: 11 }, () => 'APPLIED').join(',');
      const { errors } = await validateQuery({ statuses: elevenStatuses });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('statuses');
      expect(errors[0].constraints).toHaveProperty('arrayMaxSize');
    });

    it('should reject non-string elements in statuses array without throwing', async () => {
      const { errors } = await validateQuery({ statuses: [{ invalid: 'object' }] });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('statuses');
    });
  });

  describe('timezone', () => {
    it('should accept omitted timezone', async () => {
      const { errors } = await validateQuery({});
      expect(errors).toHaveLength(0);
    });

    it('should accept a valid IANA timezone', async () => {
      const { errors } = await validateQuery({ timezone: 'America/New_York' });
      expect(errors).toHaveLength(0);
    });

    it('should accept UTC', async () => {
      const { errors } = await validateQuery({ timezone: 'UTC' });
      expect(errors).toHaveLength(0);
    });

    it('should reject an invalid timezone', async () => {
      const { errors } = await validateQuery({ timezone: 'Invalid/Timezone' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('timezone');
    });

    it('should reject an empty timezone string', async () => {
      const { errors } = await validateQuery({ timezone: '' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('timezone');
    });
  });

  describe('search', () => {
    it('should accept search terms up to 200 characters', async () => {
      const { errors } = await validateQuery({ search: 'a'.repeat(200) });
      expect(errors).toHaveLength(0);
    });

    it('should reject search terms longer than 200 characters', async () => {
      const { errors } = await validateQuery({ search: 'a'.repeat(201) });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('search');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });
  });
});
