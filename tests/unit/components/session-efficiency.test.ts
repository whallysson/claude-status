import { describe, it, expect } from 'vitest';
import { sessionComponent } from '../../../src/components/session';
import { createTestContext, createTestInput } from '../../helpers';

describe('sessionComponent -- efficiency', () => {
  it('shows API efficiency ratio when enabled', () => {
    const input = createTestInput({
      cost: {
        total_cost_usd: 0.10,
        total_duration_ms: 100_000,
        total_api_duration_ms: 67_000,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });
    const result = sessionComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // 67000/100000 = 67%
    expect(result).toContain('67%');
  });

  it('omits efficiency when api_duration_ms is zero', () => {
    const input = createTestInput({
      cost: {
        total_cost_usd: 0.10,
        total_duration_ms: 100_000,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });
    const result = sessionComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).not.toContain('eff');
  });
});
