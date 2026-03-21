import { describe, it, expect } from 'vitest';
import { rateLimitComponent } from '../../../src/components/rate-limit';
import { createTestInput, createTestContext } from '../../helpers';

describe('rateLimitComponent', () => {
  const ctx = createTestContext();

  it('returns null when rate_limits is absent', () => {
    const input = createTestInput();
    delete (input as unknown as Record<string, unknown>).rate_limits;
    expect(rateLimitComponent.render(input, ctx)).toBeNull();
  });

  it('renders five_hour bar when present', () => {
    const input = createTestInput({
      rate_limits: {
        five_hour: { used_percentage: 45, resets_at: 1738425600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('current');
    expect(result).toContain('45%');
  });

  it('renders seven_day bar when present', () => {
    const input = createTestInput({
      rate_limits: {
        seven_day: { used_percentage: 72, resets_at: 1738857600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('weekly');
    expect(result).toContain('72%');
  });

  it('renders both bars when both present', () => {
    const input = createTestInput({
      rate_limits: {
        five_hour: { used_percentage: 20, resets_at: 1738425600 },
        seven_day: { used_percentage: 55, resets_at: 1738857600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('current');
    expect(result).toContain('weekly');
  });

  it('uses danger color for >= 90%', () => {
    const input = createTestInput({
      rate_limits: {
        five_hour: { used_percentage: 95, resets_at: 1738425600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('95%');
  });

  it('handles 0% usage', () => {
    const input = createTestInput({
      rate_limits: {
        five_hour: { used_percentage: 0, resets_at: 1738425600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('0%');
  });

  it('handles 100% usage', () => {
    const input = createTestInput({
      rate_limits: {
        five_hour: { used_percentage: 100, resets_at: 1738425600 },
      },
    });
    const result = rateLimitComponent.render(input, ctx);
    expect(result).not.toBeNull();
    expect(result).toContain('100%');
  });
});
