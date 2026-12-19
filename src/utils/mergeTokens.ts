import type { DeepPartial } from '../theme/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** Only known own keys are merged. Arrays are unsupported by the token contract. */
export function mergeTokens<T extends object>(
  base: T,
  overrides?: DeepPartial<T>,
): T;
export function mergeTokens(base: object, overrides: unknown = {}): object {
  const patch = isRecord(overrides) ? overrides : {};
  return Object.fromEntries(
    Object.entries(base).map(([key, value]: [string, unknown]) => {
      const candidate: unknown = Object.hasOwn(patch, key)
        ? patch[key]
        : undefined;
      return [
        key,
        isRecord(value)
          ? mergeTokens(value, isRecord(candidate) ? candidate : {})
          : candidate !== undefined && typeof candidate === typeof value
            ? candidate
            : value,
      ];
    }),
  );
}
