import type { Config } from '../types';
import { getDefaultConfig } from './defaults';

/**
 * Deep merge of two objects.
 * Values from `partial` override values from `base`.
 * undefined/null values in partial are ignored.
 */
function deepMerge<T extends Record<string, unknown>>(base: T, partial: Record<string, unknown>): T {
  const result = { ...base };

  for (const key of Object.keys(partial)) {
    const baseVal = (base as Record<string, unknown>)[key];
    const partialVal = partial[key];

    if (partialVal === undefined || partialVal === null) continue;

    if (
      typeof baseVal === 'object' && baseVal !== null && !Array.isArray(baseVal) &&
      typeof partialVal === 'object' && partialVal !== null && !Array.isArray(partialVal)
    ) {
      (result as Record<string, unknown>)[key] = deepMerge(
        baseVal as Record<string, unknown>,
        partialVal as Record<string, unknown>,
      );
    } else {
      (result as Record<string, unknown>)[key] = partialVal;
    }
  }

  return result;
}

/**
 * Validates and completes partial config with defaults.
 * Accepts partial config -- missing fields use defaults.
 */
export function validateConfig(partial: unknown): Config {
  const defaults = getDefaultConfig();

  if (typeof partial !== 'object' || partial === null || Array.isArray(partial)) {
    return defaults;
  }

  return deepMerge(defaults as unknown as Record<string, unknown>, partial as Record<string, unknown>) as unknown as Config;
}
