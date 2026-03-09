import { describe, it, expect } from 'vitest';
import { sessionComponent } from '../../../src/components/session';
import { createTestContext, createTestInput } from '../../helpers';

describe('sessionComponent', () => {
  it('renders cost and duration', () => {
    const input = createTestInput({
      cost: {
        total_cost_usd: 0.45,
        total_duration_ms: 2700000,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });
    const result = sessionComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('$0.45');
    expect(result).toContain('45m');
  });

  it('returns null when cost and duration are zero', () => {
    const input = createTestInput({
      cost: {
        total_cost_usd: 0,
        total_duration_ms: 0,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });
    const result = sessionComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('shows only duration when cost is zero', () => {
    const input = createTestInput({
      cost: {
        total_cost_usd: 0,
        total_duration_ms: 300000,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });
    const result = sessionComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('5m');
    expect(result).not.toContain('$');
  });
});
