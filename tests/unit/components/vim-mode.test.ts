import { describe, it, expect } from 'vitest';
import { vimModeComponent } from '../../../src/components/vim-mode';
import { createTestContext, createTestInput } from '../../helpers';

describe('vimModeComponent', () => {
  it('renders NORMAL mode', () => {
    const input = createTestInput();
    input.vim = { mode: 'NORMAL' };
    const result = vimModeComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('NORMAL');
  });

  it('renders INSERT mode', () => {
    const input = createTestInput();
    input.vim = { mode: 'INSERT' };
    const result = vimModeComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('INSERT');
  });

  it('returns null when vim is not present', () => {
    const input = createTestInput();
    const result = vimModeComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });
});
