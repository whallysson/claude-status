import { describe, it, expect } from 'vitest';
import { tokenSpeedComponent } from '../../../src/components/token-speed';
import { createTestContext, createTestInput } from '../../helpers';

describe('tokenSpeedComponent', () => {
  it('calculates output speed from tokens and api duration', () => {
    const input = createTestInput({
      context_window: { total_output_tokens: 5000 },
      cost: { total_api_duration_ms: 100_000 },
    });
    const result = tokenSpeedComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // 5000 / (100000 / 1000) = 50 tok/s
    expect(result).toContain('50.0');
    expect(result).toContain('tok/s');
  });

  it('returns null when no output tokens', () => {
    const input = createTestInput({
      context_window: { total_output_tokens: 0 },
      cost: { total_api_duration_ms: 5000 },
    });
    const result = tokenSpeedComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('returns null when no api duration', () => {
    const input = createTestInput({
      context_window: { total_output_tokens: 1000 },
      cost: { total_api_duration_ms: 0 },
    });
    const result = tokenSpeedComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('rounds high speeds to integer', () => {
    const input = createTestInput({
      context_window: { total_output_tokens: 10_000 },
      cost: { total_api_duration_ms: 50_000 },
    });
    const result = tokenSpeedComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // 10000 / (50000 / 1000) = 200 tok/s
    expect(result).toContain('200');
    expect(result).toContain('tok/s');
  });
});
