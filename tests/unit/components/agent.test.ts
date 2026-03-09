import { describe, it, expect } from 'vitest';
import { agentComponent } from '../../../src/components/agent';
import { createTestContext, createTestInput } from '../../helpers';

describe('agentComponent', () => {
  it('renders agent name', () => {
    const input = createTestInput();
    input.agent = { name: 'researcher' };
    const result = agentComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('researcher');
  });

  it('renders worktree with priority over agent', () => {
    const input = createTestInput();
    input.agent = { name: 'researcher' };
    input.worktree = {
      name: 'feature-x',
      path: '/tmp/wt',
      branch: 'feature-x',
      original_cwd: '/tmp',
    };
    const result = agentComponent.render(input, createTestContext());
    expect(result).not.toBeNull();
    expect(result).toContain('feature-x');
    expect(result).not.toContain('researcher');
  });

  it('returns null when neither agent nor worktree present', () => {
    const input = createTestInput();
    const result = agentComponent.render(input, createTestContext());
    expect(result).toBeNull();
  });
});
