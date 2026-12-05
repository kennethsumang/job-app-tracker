import { registerDecorator, type ValidationArguments, type ValidationOptions } from 'class-validator';

/**
 * Property decorator that validates a numeric property is less than or equal
 * to another numeric property on the same object. Passes when either value is
 * not a number (e.g. omitted/optional), letting other decorators validate type.
 */
export function IsLessThanOrEqualTo(
  relatedPropertyName: string,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return (object: object, propertyName: string | symbol) => {
    registerDecorator({
      name: 'isLessThanOrEqualTo',
      target: object.constructor,
      propertyName: String(propertyName),
      constraints: [relatedPropertyName],
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          const [relatedProp] = args.constraints as [string];
          const relatedValue = (args.object as Record<string, unknown>)[relatedProp];
          if (typeof value !== 'number' || typeof relatedValue !== 'number') {
            return true;
          }
          return value <= relatedValue;
        },
        defaultMessage(args: ValidationArguments): string {
          const [relatedProp] = args.constraints as [string];
          return `${args.property} must not exceed ${relatedProp}`;
        },
      },
    });
  };
}
