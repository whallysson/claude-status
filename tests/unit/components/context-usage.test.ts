import { describe, it, expect } from 'vitest';
import { contextUsageComponent } from '../../../src/components/context-usage';
import { createTestContext, createTestInput } from '../../helpers';

describe('contextUsageComponent', () => {
  it('renders used/total from current_usage', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 1_000_000,
        used_percentage: 33,
        remaining_percentage: 67,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: {
          input_tokens: 300_000,
          output_tokens: 10_000,
          cache_creation_input_tokens: 20_000,
          cache_read_input_tokens: 10_000,
        },
      },
    });
    const result = contextUsageComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // 300k + 20k + 10k = 330k used, 1M total
    expect(result).toContain('330k');
    expect(result).toContain('1000k');
  });

  it('falls back to percentage calculation when current_usage is null', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200_000,
        used_percentage: 50,
        remaining_percentage: 50,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: null,
      },
    });
    const result = contextUsageComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    // 50% of 200k = 100k
    expect(result).toContain('100k');
    expect(result).toContain('200k');
  });

  it('returns null when no usage data available', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200_000,
        used_percentage: null,
        remaining_percentage: null,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: null,
      },
    });
    const result = contextUsageComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('returns null when context_window_size is 0', () => {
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
    const result = contextUsageComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('shows separator between used and total', () => {
    const input = createTestInput({
      context_window: {
        context_window_size: 200_000,
        used_percentage: 10,
        remaining_percentage: 90,
        total_input_tokens: 0,
        total_output_tokens: 0,
        current_usage: {
          input_tokens: 20_000,
          output_tokens: 1_000,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
    });
    const result = contextUsageComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('/');
  });
});
