import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import type { ApplicationStatus } from '../types';

const APPLICATION_STATUSES: ApplicationStatus[] = [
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

/**
 * Custom validator that rejects date strings in the future. Status changes
 * must not be recorded with a `changedAt` timestamp that hasn't happened yet.
 */
@ValidatorConstraint({ name: 'isNotFutureDate', async: false })
class IsNotFutureDateConstraint implements ValidatorConstraintInterface {
  validate(value: string): boolean {
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now();
  }

  defaultMessage(_args: ValidationArguments): string {
    return 'changedAt must not be in the future';
  }
}

function IsNotFutureDate(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsNotFutureDateConstraint,
    });
  };
}

export class UpdateStatusDto {
  @ApiProperty({ enum: APPLICATION_STATUSES, example: 'INTERVIEW' })
  @IsEnum(APPLICATION_STATUSES)
  status!: ApplicationStatus;

  @ApiPropertyOptional({
    description: 'Optional override for the "changed at" timestamp (ISO 8601). When omitted, defaults to now.',
    example: '2026-07-13T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  @IsNotFutureDate()
  changedAt?: string;
}
