import { describe, it, expect } from 'vitest';
import { linesChangedComponent } from '../../../src/components/lines-changed';
import { createTestContext, createTestInput } from '../../helpers';

describe('linesChangedComponent', () => {
  it('renders lines added and removed', () => {
    const input = createTestInput({
      cost: { total_lines_added: 156, total_lines_removed: 23 },
    });
    const result = linesChangedComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('+156');
    expect(result).toContain('-23');
  });

  it('returns null when both are zero', () => {
    const input = createTestInput({
      cost: { total_lines_added: 0, total_lines_removed: 0 },
    });
    const result = linesChangedComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });

  it('shows only added when removed is zero', () => {
    const input = createTestInput({
      cost: { total_lines_added: 50, total_lines_removed: 0 },
    });
    const result = linesChangedComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('+50');
    expect(result).not.toContain('-');
  });
});
