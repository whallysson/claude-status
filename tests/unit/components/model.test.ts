import { describe, it, expect } from 'vitest';
import { modelComponent } from '../../../src/components/model';
import { createTestContext, createTestInput } from '../../helpers';

describe('modelComponent', () => {
  it('renders model display name', () => {
    const input = createTestInput({ model: { id: 'opus', display_name: 'Claude Opus 4' } });
    const result = modelComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('Claude Opus 4');
  });

  it('returns null for empty display_name', () => {
    const input = createTestInput({ model: { id: '', display_name: '' } });
    const result = modelComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });
});
