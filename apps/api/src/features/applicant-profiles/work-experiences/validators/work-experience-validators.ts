import { registerDecorator, type ValidationOptions } from 'class-validator';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const FORBIDDEN_METADATA_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const WORK_EXPERIENCE_LIMITS = {
  companyNameMax: 160,
  jobTitleMax: 160,
  locationMax: 200,
  summaryMax: 5000,
  maxHighlights: 30,
  highlightMax: 500,
  maxSortOrder: 10_000,
  maxMetadataEntries: 20,
  metadataKeyMax: 60,
  metadataValueMax: 300,
} as const;

export function isValidIsoDateOnly(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function IsIsoDateOnly(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isIsoDateOnly',
      target: object.constructor,
      propertyName,
      options: {
        message: `${propertyName} must be a valid calendar date in YYYY-MM-DD format`,
        ...validationOptions,
      },
      validator: {
        validate(value: unknown) {
          return isValidIsoDateOnly(value);
        },
      },
    });
  };
}

export function isSafeStringRecord(value: unknown): value is Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > WORK_EXPERIENCE_LIMITS.maxMetadataEntries) {
    return false;
  }

  for (const [key, val] of entries) {
    if (FORBIDDEN_METADATA_KEYS.has(key)) return false;
    const trimmedKey = key.trim();
    if (trimmedKey.length === 0 || trimmedKey.length > WORK_EXPERIENCE_LIMITS.metadataKeyMax) {
      return false;
    }
    if (typeof val !== 'string') return false;
    const trimmedVal = val.trim();
    if (trimmedVal.length === 0 || trimmedVal.length > WORK_EXPERIENCE_LIMITS.metadataValueMax) {
      return false;
    }
  }

  return true;
}

export function IsSafeStringRecord(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isSafeStringRecord',
      target: object.constructor,
      propertyName,
      options: {
        message:
          'metadata must be a plain object with at most 20 string key/value pairs (keys 1-60 chars, values 1-300 chars)',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown) {
          return isSafeStringRecord(value);
        },
      },
    });
  };
}

export function sanitizeMetadata(metadata: Record<string, string>): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (FORBIDDEN_METADATA_KEYS.has(key)) continue;
    sanitized[key.trim()] = value.trim();
  }
  return sanitized;
}

export function trimHighlightsArray({ value }: { value: unknown }): unknown {
  if (!Array.isArray(value)) return value;
  return value.map((item) => (typeof item === 'string' ? item.trim() : item));
}
