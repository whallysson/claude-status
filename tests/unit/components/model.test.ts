import { describe, it, expect } from 'vitest';
import { modelComponent } from '../../../src/components/model';
import { createTestContext, createTestInput } from '../../helpers';

describe('modelComponent', () => {
  const ctx = createTestContext();

  it('renders model name with plan', () => {
    const input = createTestInput({
      model: { id: 'opus', display_name: 'Opus 4.6' },
      context_window: { context_window_size: 1_000_000 },
    });
    const result = modelComponent.render(input, ctx);
    expect(result).toContain('Opus 4.6');
    expect(result).toContain('Max');
  });

  it('shows Pro for 200K context with rate_limits', () => {
    const input = createTestInput({
      model: { id: 'sonnet', display_name: 'Sonnet 4' },
      context_window: { context_window_size: 200_000 },
      rate_limits: { five_hour: { used_percentage: 10, resets_at: 1738425600 } },
    });
    const result = modelComponent.render(input, ctx);
    expect(result).toContain('Sonnet 4');
    expect(result).toContain('Pro');
    expect(result).not.toContain('1M context');
  });

  it('shows Free when no rate_limits and standard context', () => {
    const input = createTestInput({
      model: { id: 'sonnet', display_name: 'Sonnet 4' },
      context_window: { context_window_size: 200_000 },
    });
    delete (input as unknown as Record<string, unknown>).rate_limits;
    const result = modelComponent.render(input, ctx);
    expect(result).toContain('Free');
  });

  it('returns null for empty display_name', () => {
    const input = createTestInput({ model: { id: '', display_name: '' } });
    expect(modelComponent.render(input, ctx)).toBeNull();
  });
});
