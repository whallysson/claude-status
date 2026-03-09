import { describe, it, expect } from 'vitest';
import { validateConfig } from '../../../src/config/schema';
import { getDefaultConfig } from '../../../src/config/defaults';

describe('validateConfig', () => {
  it('returns defaults for empty object', () => {
    const result = validateConfig({});
    expect(result).toEqual(getDefaultConfig());
  });

  it('returns defaults for null', () => {
    const result = validateConfig(null);
    expect(result).toEqual(getDefaultConfig());
  });

  it('returns defaults for undefined', () => {
    const result = validateConfig(undefined);
    expect(result).toEqual(getDefaultConfig());
  });

  it('returns defaults for an array', () => {
    const result = validateConfig([1, 2, 3]);
    expect(result).toEqual(getDefaultConfig());
  });

  it('returns defaults for a primitive', () => {
    const result = validateConfig('string');
    expect(result).toEqual(getDefaultConfig());
  });

  it('merges partial config with defaults', () => {
    const result = validateConfig({ theme: 'neon' });
    expect(result.theme).toBe('neon');
    // Rest should be defaults
    expect(result.components).toEqual(getDefaultConfig().components);
    expect(result.cache).toEqual(getDefaultConfig().cache);
  });

  it('preserves theme type for invalid theme value', () => {
    // deepMerge simply assigns the value -- validation of theme enum is not enforced
    const result = validateConfig({ theme: 'fantasy' });
    expect(result.theme).toBe('fantasy');
  });

  it('ignores null values in partial config', () => {
    const result = validateConfig({ theme: null });
    expect(result.theme).toBe(getDefaultConfig().theme);
  });

  it('ignores undefined values in partial config', () => {
    const result = validateConfig({ theme: undefined });
    expect(result.theme).toBe(getDefaultConfig().theme);
  });

  it('does not merge arrays as objects', () => {
    const customLines = [
      { components: ['model'], separator: ' - ' },
    ];
    const result = validateConfig({ layout: { lines: customLines } });
    // Arrays should be replaced, not merged element-by-element
    expect(result.layout.lines).toEqual(customLines);
  });

  it('deep merges nested objects (2 levels)', () => {
    const result = validateConfig({
      components: { model: { enabled: false } },
    });

    expect(result.components.model.enabled).toBe(false);
    // Other components should remain at defaults
    expect(result.components.context.enabled).toBe(true);
    expect(result.components.workspace.enabled).toBe(true);
  });

  it('deep merges nested objects (3+ levels)', () => {
    const result = validateConfig({
      components: {
        context: {
          thresholds: { warning: 70 },
        },
      },
    });

    // Changed value
    expect(result.components.context.thresholds.warning).toBe(70);
    // Sibling value preserved from defaults
    expect(result.components.context.thresholds.danger).toBe(80);
    // Parent sibling preserved
    expect(result.components.context.bar).toEqual(getDefaultConfig().components.context.bar);
  });

  it('merges terminal config', () => {
    const result = validateConfig({ terminal: { forceColor: 'truecolor' } });
    expect(result.terminal.forceColor).toBe('truecolor');
  });

  it('merges cache config partially', () => {
    const result = validateConfig({ cache: { usageTtl: 30_000 } });
    expect(result.cache.usageTtl).toBe(30_000);
    expect(result.cache.gitTtl).toBe(getDefaultConfig().cache.gitTtl);
  });
});
