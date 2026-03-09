import { describe, it, expect } from 'vitest';
import { contextComponent } from '../../../src/components/context';
import { createTestContext, createTestInput } from '../../helpers';

describe('contextComponent', () => {
  it('renders context bar with used_percentage', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200000,
        used_percentage: 45,
        remaining_percentage: 55,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: null,
      },
    });
    const result = contextComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('45%');
  });

  it('calculates percentage from current_usage when used_percentage is null', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200000,
        used_percentage: null,
        remaining_percentage: null,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: {
          input_tokens: 40000,
          output_tokens: 0,
          cache_creation_input_tokens: 5000,
          cache_read_input_tokens: 5000,
        },
      },
    });
    const result = contextComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // (40000 + 5000 + 5000) / 200000 * 100 = 25%
    expect(result).toContain('25%');
  });

  it('returns null when no context data available', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 0,
        used_percentage: null,
        remaining_percentage: null,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: null,
      },
    });
    const result = contextComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('shows fire icon when usage exceeds 80%', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200000,
        used_percentage: 85,
        remaining_percentage: 15,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: null,
      },
    });
    const result = contextComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('\uD83D\uDD25'); // 🔥
  });
});
