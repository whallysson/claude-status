import { describe, it, expect } from 'vitest';
import { sanitizePath, sanitizeDisplay } from '../../../src/utils/sanitize';

describe('sanitizePath', () => {
  it('preserves valid paths', () => {
    expect(sanitizePath('/Users/dev/projects/my-app')).toBe('/Users/dev/projects/my-app');
    expect(sanitizePath('/tmp/test_dir')).toBe('/tmp/test_dir');
  });

  it('removes dangerous characters', () => {
    expect(sanitizePath('/tmp/$(rm -rf /)')).toBe('/tmp/rm -rf /');
    expect(sanitizePath('/tmp/;evil')).toBe('/tmp/evil');
    expect(sanitizePath('/tmp/|pipe')).toBe('/tmp/pipe');
    expect(sanitizePath('/tmp/`cmd`')).toBe('/tmp/cmd');
  });

  it('limits length', () => {
    const long = '/'.repeat(5000);
    expect(sanitizePath(long).length).toBeLessThanOrEqual(4096);
  });

  it('allows spaces and tilde', () => {
    expect(sanitizePath('~/my project')).toBe('~/my project');
  });
});

describe('sanitizeDisplay', () => {
  it('removes ANSI escape codes', () => {
    expect(sanitizeDisplay('\x1B[31mred\x1B[0m')).toBe('red');
  });

  it('removes control characters', () => {
    expect(sanitizeDisplay('hello\x00world')).toBe('helloworld');
  });

  it('preserves normal text', () => {
    expect(sanitizeDisplay('hello world')).toBe('hello world');
  });

  it('limits length', () => {
    const long = 'a'.repeat(500);
    expect(sanitizeDisplay(long).length).toBeLessThanOrEqual(256);
  });
});
