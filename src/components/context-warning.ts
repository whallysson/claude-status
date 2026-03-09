import type { Component, StatusLineInput, RenderContext } from '../types';
import { fgBold } from '../render/ansi';

/**
 * Shows a visual warning when exceeds_200k_tokens is true.
 * Indicates that context is getting too large and compaction may occur.
 */
export const contextWarningComponent: Component = {
  id: 'contextWarning',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    if (!input.exceeds_200k_tokens) return null;

    const icon = ctx.theme.icons.warning;
    return fgBold(ctx.theme.colors.danger, `${icon} 200k+ tokens`, ctx.colorMode);
  },
};
