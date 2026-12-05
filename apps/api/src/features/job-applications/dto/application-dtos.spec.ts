import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateApplicationDto } from './create-application.dto';
import { UpdateApplicationDto } from './update-application.dto';

const MAX_INT32 = 2_147_483_647;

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
    it('should accept valid salaryMin, salaryMax, and ISO 4217 salaryCurrency', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: 80_000,
        salaryMax: 120_000,
        salaryCurrency: 'USD',
      });
      expect(errors).toHaveLength(0);
    });

    it('should accept boundary values (0 and MAX_INT32) and equal salaryMin === salaryMax', async () => {
      const { errors: zeroErrors } = await validateCreate({
        ...basePayload,
        salaryMin: 0,
        salaryMax: 0,
      });
      expect(zeroErrors).toHaveLength(0);

      const { errors: maxErrors } = await validateCreate({
        ...basePayload,
        salaryMin: MAX_INT32,
        salaryMax: MAX_INT32,
      });
      expect(maxErrors).toHaveLength(0);
    });

    it('should accept when only salaryMin or only salaryMax is provided', async () => {
      const { errors: minOnly } = await validateCreate({ ...basePayload, salaryMin: 100_000 });
      expect(minOnly).toHaveLength(0);

      const { errors: maxOnly } = await validateCreate({ ...basePayload, salaryMax: 150_000 });
      expect(maxOnly).toHaveLength(0);
    });

    it('should reject salaryMin above 2,147,483,647 (32-bit int overflow)', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMin: MAX_INT32 + 1,
      });
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('salaryMin');
      expect(errors[0].constraints).toHaveProperty('max');
    });

    it('should reject salaryMax above 2,147,483,647 (32-bit int overflow)', async () => {
      const { errors } = await validateCreate({
        ...basePayload,
        salaryMax: MAX_INT32 + 1,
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
});

describe('UpdateApplicationDto', () => {
  describe('salary validation', () => {
    it('should accept valid salary bounds and ISO 4217 currency', async () => {
      const { errors } = await validateUpdate({
        salaryMin: 50_000,
        salaryMax: 90_000,
        salaryCurrency: 'PHP',
      });
      expect(errors).toHaveLength(0);
    });

    it('should reject salaryMin or salaryMax exceeding MAX_INT32', async () => {
      const { errors: minOverflow } = await validateUpdate({ salaryMin: MAX_INT32 + 1 });
      expect(minOverflow).toHaveLength(1);
      expect(minOverflow[0].property).toBe('salaryMin');
      expect(minOverflow[0].constraints).toHaveProperty('max');

      const { errors: maxOverflow } = await validateUpdate({ salaryMax: MAX_INT32 + 1 });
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
});
