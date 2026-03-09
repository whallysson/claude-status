import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';

export const agentComponent: Component = {
  id: 'agent',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    // Worktree takes priority (contains more info)
    if (input.worktree) {
      const parts = [input.worktree.name];
      if (input.worktree.branch) {
        parts.push(`(${input.worktree.branch})`);
      }
      return fg(ctx.theme.colors.accent, parts.join(' '), ctx.colorMode);
    }

    if (input.agent) {
      return fg(ctx.theme.colors.accent, input.agent.name, ctx.colorMode);
    }

    return null;
  },
};
