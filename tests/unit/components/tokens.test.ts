import { describe, it, expect } from 'vitest';
import { tokensComponent } from '../../../src/components/tokens';
import { createTestContext, createTestInput } from '../../helpers';

describe('tokensComponent', () => {
  it('renders cumulative token counts', () => {
    const input = createTestInput({
      context_window: {
        total_input_tokens: 45000,
        total_output_tokens: 12000,
      },
    });
    const result = tokensComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('45.0k');
    expect(result).toContain('12.0k');
    expect(result).toContain('in');
    expect(result).toContain('out');
  });

  it('returns null when both counts are zero', () => {
    const input = createTestInput({
      context_window: {
        total_input_tokens: 0,
        total_output_tokens: 0,
      },
    });
    const result = tokensComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('formats small token counts without k suffix', () => {
    const input = createTestInput({
      context_window: {
        total_input_tokens: 500,
        total_output_tokens: 200,
      },
    });
    const result = tokensComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('500');
    expect(result).toContain('200');
  });
});
