import { describe, it, expect } from 'vitest';
import { fg, bold, dim, fgBold } from '../../../src/render/ansi';

const red = { r: 255, g: 0, b: 0 };

describe('fg', () => {
  it('applies truecolor foreground', () => {
    const result = fg(red, 'test', 'truecolor');
    expect(result).toContain('\x1b[38;2;255;0;0m');
    expect(result).toContain('test');
    expect(result).toContain('\x1b[0m');
  });

  it('applies 256-color foreground', () => {
    const result = fg(red, 'test', '256');
    expect(result).toContain('\x1b[38;5;');
    expect(result).toContain('test');
  });

  it('applies 16-color foreground', () => {
    const result = fg(red, 'test', '16');
    expect(result).toContain('\x1b[');
    expect(result).toContain('test');
  });

  it('returns plain text in none mode', () => {
    const result = fg(red, 'test', 'none');
    expect(result).toBe('test');
  });
});

describe('bold', () => {
  it('applies bold with color support', () => {
    const result = bold('test', 'truecolor');
    expect(result).toContain('\x1b[1m');
    expect(result).toContain('test');
  });

  it('returns plain text in none mode', () => {
    expect(bold('test', 'none')).toBe('test');
  });
});

describe('dim', () => {
  it('applies dim with color support', () => {
    const result = dim('test', 'truecolor');
    expect(result).toContain('\x1b[2m');
    expect(result).toContain('test');
  });

  it('returns plain text in none mode', () => {
    expect(dim('test', 'none')).toBe('test');
  });
});

describe('fgBold', () => {
  it('combines color and bold', () => {
    const result = fgBold(red, 'test', 'truecolor');
    expect(result).toContain('\x1b[1;38;2;255;0;0m');
    expect(result).toContain('test');
  });
});
