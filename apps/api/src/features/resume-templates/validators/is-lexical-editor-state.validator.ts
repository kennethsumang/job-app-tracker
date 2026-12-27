import { registerDecorator, type ValidationOptions } from 'class-validator';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_NESTING_DEPTH = 20;
const MAX_SERIALIZED_BYTES = 80_000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeJsonStructure(value: unknown, depth: number): boolean {
  if (depth > MAX_NESTING_DEPTH) {
    return false;
  }

  if (Array.isArray(value)) {
    return value.every((item) => isSafeJsonStructure(item, depth + 1));
  }

  if (isPlainObject(value)) {
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        return false;
      }
      if (!isSafeJsonStructure(value[key], depth + 1)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Validates that a value is a safe, bounded serialized Lexical editor state
 * JSON object (`{ root: { type: 'root', children: [...] } }`).
 */
export function isValidLexicalEditorState(value: unknown): boolean {
  if (!isPlainObject(value)) {
    return false;
  }

  const root = value.root;
  if (!isPlainObject(root)) {
    return false;
  }

  if (root.type !== 'root' || !Array.isArray(root.children)) {
    return false;
  }

  if (!isSafeJsonStructure(value, 0)) {
    return false;
  }

  try {
    const serializedBytes = Buffer.byteLength(JSON.stringify(value), 'utf8');
    if (serializedBytes > MAX_SERIALIZED_BYTES) {
      return false;
    }
  } catch {
    return false;
  }

  return true;
}

/**
 * Custom `class-validator` decorator verifying a Lexical editor state JSON payload.
 */
export function IsLexicalEditorState(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isLexicalEditorState',
      target: object.constructor,
      propertyName,
      options: {
        message:
          'Content must be a valid serialized Lexical editor state JSON object (with a root node and size at most 80 KB)',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown): boolean {
          return isValidLexicalEditorState(value);
        },
      },
    });
  };
}
