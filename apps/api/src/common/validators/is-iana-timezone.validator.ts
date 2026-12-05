import { registerDecorator, type ValidationArguments, type ValidationOptions } from 'class-validator';

/**
 * Returns `true` if `value` is a non-empty string recognized as a valid IANA
 * timezone by the runtime's `Intl.DateTimeFormat` API (including `UTC`,
 * `Etc/UTC`, canonical IANA names, and supported link names).
 */
export function isValidIanaTimezone(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0) {
    return false;
  }

  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/**
 * Property decorator that validates the value is a valid IANA timezone.
 */
export function IsIanaTimezone(validationOptions?: ValidationOptions): PropertyDecorator {
  return (object: object, propertyName: string | symbol) => {
    registerDecorator({
      name: 'isIanaTimezone',
      target: object.constructor,
      propertyName: String(propertyName),
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return isValidIanaTimezone(value);
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be a valid IANA timezone`;
        },
      },
    });
  };
}
