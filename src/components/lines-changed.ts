import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';

export const linesChangedComponent: Component = {
  id: 'linesChanged',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const { total_lines_added, total_lines_removed } = input.cost;

    if (total_lines_added === 0 && total_lines_removed === 0) return null;

    const parts: string[] = [];

    if (total_lines_added > 0) {
      parts.push(fg(ctx.theme.colors.success, `+${total_lines_added}`, ctx.colorMode));
    }
    if (total_lines_removed > 0) {
      parts.push(fg(ctx.theme.colors.danger, `-${total_lines_removed}`, ctx.colorMode));
    }

    return parts.join(' ');
  },
};
