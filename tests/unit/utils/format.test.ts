import { describe, it, expect } from 'vitest';
import { formatDuration, formatCost, formatTokens, formatPercent, formatResetTime } from '../../../src/utils/format';

describe('formatDuration', () => {
  it('formats seconds', () => {
    expect(formatDuration(45_000)).toBe('45s');
  });

  it('formats minutes', () => {
    expect(formatDuration(300_000)).toBe('5m');
  });

  it('formats hours', () => {
    expect(formatDuration(7_200_000)).toBe('2h');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(5_400_000)).toBe('1h30m');
  });

  it('returns 0s for zero or negative', () => {
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(-1000)).toBe('0s');
  });
});

describe('formatCost', () => {
  it('formats normal cost', () => {
    expect(formatCost(0.05)).toBe('$0.05');
    expect(formatCost(1.234)).toBe('$1.23');
  });

  it('returns $0.00 for zero or negative', () => {
    expect(formatCost(0)).toBe('$0.00');
    expect(formatCost(-1)).toBe('$0.00');
  });
});

describe('formatTokens', () => {
  it('formats tokens under 1k', () => {
    expect(formatTokens(500)).toBe('500');
  });

  it('formats tokens in thousands', () => {
    expect(formatTokens(1500)).toBe('1.5k');
  });

  it('formats large token counts', () => {
    expect(formatTokens(200_000)).toBe('200k');
  });
});

describe('formatPercent', () => {
  it('formats normal percent', () => {
    expect(formatPercent(22.5)).toBe('23%');
    expect(formatPercent(50)).toBe('50%');
  });

  it('clamps to 0-100', () => {
    expect(formatPercent(-10)).toBe('0%');
    expect(formatPercent(150)).toBe('100%');
  });
});

describe('formatResetTime', () => {
  it('returns empty string for invalid input', () => {
    expect(formatResetTime('')).toBe('');
    expect(formatResetTime('not-a-date')).toBe('');
  });

  it('formats valid date', () => {
    const result = formatResetTime('2026-03-09T15:30:00Z');
    expect(result).toBeTruthy();
    expect(result.length).toBeGreaterThan(0);
  });
});
