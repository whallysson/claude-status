import { describe, it, expect } from 'vitest';
import { contextWarningComponent } from '../../../src/components/context-warning';
import { createTestContext, createTestInput } from '../../helpers';

describe('contextWarningComponent', () => {
  it('shows warning when exceeds_200k_tokens is true', () => {
    const input = createTestInput({ exceeds_200k_tokens: true });
    const result = contextWarningComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('200k+ tokens');
  });

  it('returns null when exceeds_200k_tokens is false', () => {
    const input = createTestInput({ exceeds_200k_tokens: false });
    const result = contextWarningComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });
});
