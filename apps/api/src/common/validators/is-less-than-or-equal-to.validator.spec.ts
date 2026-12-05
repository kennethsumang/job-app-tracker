import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { IsOptional, validate } from 'class-validator';
import { IsLessThanOrEqualTo } from './is-less-than-or-equal-to.validator';

class RangeDto {
  @IsOptional()
  @IsLessThanOrEqualTo('max')
  min?: number;

  @IsOptional()
  max?: number;
}

describe('IsLessThanOrEqualTo', () => {
  it('should pass when min is less than max', async () => {
    const errors = await validate(plainToInstance(RangeDto, { min: 10, max: 20 }));
    expect(errors).toHaveLength(0);
  });

  it('should pass when min equals max', async () => {
    const errors = await validate(plainToInstance(RangeDto, { min: 10, max: 10 }));
    expect(errors).toHaveLength(0);
  });

  it('should pass when min or max is omitted', async () => {
    expect(await validate(plainToInstance(RangeDto, { min: 10 }))).toHaveLength(0);
    expect(await validate(plainToInstance(RangeDto, { max: 10 }))).toHaveLength(0);
    expect(await validate(plainToInstance(RangeDto, {}))).toHaveLength(0);
  });

  it('should fail when min exceeds max', async () => {
    const errors = await validate(plainToInstance(RangeDto, { min: 25, max: 20 }));
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('min');
    expect(errors[0].constraints).toEqual({
      isLessThanOrEqualTo: 'min must not exceed max',
    });
  });
});
