import { describe, it, expect } from 'vitest';
import { parseInput } from '../../../src/input/parser';
import fullInput from '../../fixtures/input-full.json';
import minimalInput from '../../fixtures/input-minimal.json';
import nullInput from '../../fixtures/input-null.json';

describe('parseInput', () => {
  it('parses complete input correctly', () => {
    const result = parseInput(JSON.stringify(fullInput));
    expect(result).not.toBeNull();
    expect(result!.model.display_name).toBe('Claude Opus 4');
    expect(result!.model.id).toBe('claude-opus-4-6');
    expect(result!.cwd).toBe('/Users/dev/projects/my-app');
    expect(result!.cost.total_cost_usd).toBe(0.45);
    expect(result!.cost.total_lines_added).toBe(156);
    expect(result!.cost.total_lines_removed).toBe(23);
    expect(result!.context_window.used_percentage).toBe(22.5);
    expect(result!.context_window.current_usage).not.toBeNull();
    expect(result!.context_window.current_usage!.input_tokens).toBe(40000);
    expect(result!.vim).toEqual({ mode: 'NORMAL' });
    expect(result!.agent).toEqual({ name: 'researcher' });
  });

  it('parses minimal input with fallback defaults', () => {
    const result = parseInput(JSON.stringify(minimalInput));
    expect(result).not.toBeNull();
    expect(result!.model.display_name).toBe('Claude Sonnet 4');
    expect(result!.model.id).toBe('');
    expect(result!.session_id).toBe('');
    expect(result!.cost.total_cost_usd).toBe(0);
    expect(result!.vim).toBeUndefined();
    expect(result!.agent).toBeUndefined();
  });

  it('parses input with null fields', () => {
    const result = parseInput(JSON.stringify(nullInput));
    expect(result).not.toBeNull();
    expect(result!.context_window.used_percentage).toBeNull();
    expect(result!.context_window.remaining_percentage).toBeNull();
    expect(result!.context_window.current_usage).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(parseInput('')).toBeNull();
  });

  it('returns null for invalid JSON', () => {
    expect(parseInput('not json')).toBeNull();
    expect(parseInput('{broken')).toBeNull();
  });

  it('returns null for oversized input', () => {
    const huge = JSON.stringify({ data: 'x'.repeat(100_000) });
    expect(parseInput(huge)).toBeNull();
  });

  it('returns null for JSON array', () => {
    expect(parseInput('[1,2,3]')).toBeNull();
  });

  it('returns null for JSON primitive', () => {
    expect(parseInput('"hello"')).toBeNull();
    expect(parseInput('42')).toBeNull();
  });

  it('sanitizes control characters in cwd', () => {
    const input = { ...fullInput, cwd: '/tmp/\x00evil\x1B[31mred' };
    const result = parseInput(JSON.stringify(input));
    expect(result).not.toBeNull();
    expect(result!.cwd).not.toContain('\x00');
    expect(result!.cwd).not.toContain('\x1B');
  });

  it('accepts INSERT vim mode', () => {
    const input = { ...fullInput, vim: { mode: 'INSERT' } };
    const result = parseInput(JSON.stringify(input));
    expect(result!.vim).toEqual({ mode: 'INSERT' });
  });

  it('rejects invalid vim mode', () => {
    const input = { ...fullInput, vim: { mode: 'VISUAL' } };
    const result = parseInput(JSON.stringify(input));
    expect(result!.vim).toBeUndefined();
  });

  it('parses worktree fields', () => {
    const input = {
      ...fullInput,
      worktree: {
        name: 'feature-x',
        path: '/tmp/worktree',
        branch: 'feature-x',
        original_cwd: '/Users/dev/projects/my-app',
      },
    };
    const result = parseInput(JSON.stringify(input));
    expect(result!.worktree).toBeDefined();
    expect(result!.worktree!.name).toBe('feature-x');
    expect(result!.worktree!.branch).toBe('feature-x');
  });

  it('handles non-finite numbers with fallback', () => {
    const input = {
      ...fullInput,
      cost: { ...fullInput.cost, total_cost_usd: Infinity },
    };
    // JSON.stringify converts Infinity to null
    const result = parseInput(JSON.stringify(input));
    expect(result!.cost.total_cost_usd).toBe(0);
  });
});
