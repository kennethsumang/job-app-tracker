import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateApplicationDto } from './create-application.dto';
import { UpdateApplicationDto } from './update-application.dto';

const MAX_SALARY = 9_999_999_999.99;

async function validateCreate(plain: Record<string, unknown>) {
  const dto = plainToInstance(CreateApplicationDto, plain);
  return { dto, errors: await validate(dto) };
}

async function validateUpdate(plain: Record<string, unknown>) {
  const dto = plainToInstance(UpdateApplicationDto, plain);
  return { dto, errors: await validate(dto) };
}

describe('CreateApplicationDto', () => {
  const basePayload = {
    companyName: 'Acme Corp',
    positionTitle: 'Software Engineer',
  };

  describe('salary validation', () => {
    it('should accept valid salaryMin, salaryMax, salaryCurrency, and salaryPeriod', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: 80_000,
        salaryMax: 120_000,
        salaryCurrency: 'USD',
        salaryPeriod: 'ANNUAL',
      });
      expect(errors).toHaveLength(0);
    });

    it('should accept decimal salary values up to 2 decimal places for hourly/daily rates', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: 22.5,
        salaryMax: 35.75,
        salaryCurrency: 'USD',
        salaryPeriod: 'HOURLY',
      });
      expect(errors).toHaveLength(0);
    });

    it('should reject salary values with more than 2 decimal places', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: 22.555,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMin');
      expect(errors[0].constraints).toHaveProperty('isNumber');
    });

    it('should reject invalid salaryPeriod values', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryPeriod: 'BIWEEKLY',
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryPeriod');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should accept boundary values (0 and MAX_SALARY) and equal salaryMin === salaryMax', async () => {
      const { errors: zeroErrors } = await validateCreate({
        ...basePayload,
        salaryMin: 0,
        salaryMax: 0,
      });
      expect(zeroErrors).toHaveLength(0);

      const { errors: maxErrors } = await validateCreate({
        ...basePayload,
        salaryMin: MAX_SALARY,
        salaryMax: MAX_SALARY,
      });
      expect(maxErrors).toHaveLength(0);
    });

    it('should accept when only salaryMin or only salaryMax is provided', async () => {
      const { errors: minOnly } = await validateCreate({ ...basePayload, salaryMin: 100_000 });
      expect(minOnly).toHaveLength(0);

      const { errors: maxOnly } = await validateCreate({ ...basePayload, salaryMax: 150_000 });
      expect(maxOnly).toHaveLength(0);
    });

    it('should reject salaryMin above MAX_SALARY (numeric(12,2) overflow)', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: MAX_SALARY + 1,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMin');
      expect(errors[0].constraints).toHaveProperty('max');
    });

    it('should reject salaryMax above MAX_SALARY (numeric(12,2) overflow)', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMax: MAX_SALARY + 1,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMax');
      expect(errors[0].constraints).toHaveProperty('max');
    });

    it('should reject when salaryMin is greater than salaryMax', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: 150_000,
        salaryMax: 100_000,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMin');
      expect(errors[0].constraints).toHaveProperty('isLessThanOrEqualTo');
    });

    it('should reject non-ISO 4217 salaryCurrency values', async () => {
      const { errors: invalidCode } = await validateCreate({
        ...basePayload,
        salaryCurrency: 'NOT_A_CURRENCY',
      });
      expect(invalidCode).toHaveLength(1);
      expect(invalidCode[0].property).toBe('salaryCurrency');
      expect(invalidCode[0].constraints).toHaveProperty('isISO4217CurrencyCode');

      const { errors: numericCode } = await validateCreate({
        ...basePayload,
        salaryCurrency: '123',
      });
      expect(numericCode).toHaveLength(1);
      expect(numericCode[0].property).toBe('salaryCurrency');
      expect(numericCode[0].constraints).toHaveProperty('isISO4217CurrencyCode');
    });
  });

  describe('jobDescription validation', () => {
    it('should accept a valid jobDescription string', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        jobDescription: 'Build and maintain TypeScript services.',
      });
      expect(errors).toHaveLength(0);
    });

    it('should reject a jobDescription exceeding 25,000 characters', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        jobDescription: 'a'.repeat(25_001),
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('jobDescription');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });
  });
});

describe('UpdateApplicationDto', () => {
  describe('salary validation', () => {
    it('should accept valid salary bounds, currency, and salaryPeriod', async () => {
      const { errors } = await validateUpdate({
        salaryMin: 50_000,
        salaryMax: 90_000,
        salaryCurrency: 'PHP',
        salaryPeriod: 'MONTHLY',
      });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid salaryPeriod on update', async () => {
      const { errors } = await validateUpdate({ salaryPeriod: 'WEEKLY' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryPeriod');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should reject salaryMin or salaryMax exceeding MAX_SALARY', async () => {
      const { errors: minOverflow } = await validateUpdate({ salaryMin: MAX_SALARY + 1 });
      expect(minOverflow).toHaveLength(1);
      expect(minOverflow[0].property).toBe('salaryMin');
      expect(minOverflow[0].constraints).toHaveProperty('max');

      const { errors: maxOverflow } = await validateUpdate({ salaryMax: MAX_SALARY + 1 });
      expect(maxOverflow).toHaveLength(1);
      expect(maxOverflow[0].property).toBe('salaryMax');
      expect(maxOverflow[0].constraints).toHaveProperty('max');
    });

    it('should reject when salaryMin exceeds salaryMax', async () => {
      const { errors } = await validateUpdate({
        salaryMin: 200_000,
        salaryMax: 100_000,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMin');
      expect(errors[0].constraints).toHaveProperty('isLessThanOrEqualTo');
    });

    it('should reject invalid salaryCurrency', async () => {
      const { errors } = await validateUpdate({ salaryCurrency: 'FAKE' });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryCurrency');
      expect(errors[0].constraints).toHaveProperty('isISO4217CurrencyCode');
    });
  });

  describe('jobDescription validation', () => {
    it('should accept a valid jobDescription string or null to clear it', async () => {
      const { errors: stringErrors } = await validateUpdate({
        jobDescription: 'Responsibilities include API design and code reviews.',
      });
      expect(stringErrors).toHaveLength(0);

      const { errors: nullErrors } = await validateUpdate({
        jobDescription: null,
      });
      expect(nullErrors).toHaveLength(0);
    });

    it('should reject a jobDescription exceeding 25,000 characters', async () => {
      const { errors } = await validateUpdate({
        jobDescription: 'a'.repeat(25_001),
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('jobDescription');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });
  });
});
