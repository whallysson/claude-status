import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { formatTokens } from '../utils/format';

/**
 * Shows context window usage as "used/total" (e.g. "330k/1M").
 * Uses current_usage input tokens when available, falls back to percentage calculation.
 */
function getUsedTokens(input: StatusLineInput): number | null {
  const cw = input.context_window;

  if (cw.current_usage) {
    return (
      cw.current_usage.input_tokens +
      cw.current_usage.cache_creation_input_tokens +
      cw.current_usage.cache_read_input_tokens
    );
  }

  if (cw.used_percentage !== null && cw.context_window_size > 0) {
    return Math.round((cw.used_percentage / 100) * cw.context_window_size);
  }

  return null;
}

function getUsageColor(percent: number, ctx: RenderContext) {
  if (percent >= 80) return ctx.theme.colors.danger;
  if (percent >= 50) return ctx.theme.colors.warning;
  return ctx.theme.colors.muted;
}

export const contextUsageComponent: Component = {
  id: 'contextUsage',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const used = getUsedTokens(input);
    if (used === null) return null;

    const total = input.context_window.context_window_size;
    if (total <= 0) return null;

    const percent = input.context_window.used_percentage ?? (used / total) * 100;
    const color = getUsageColor(percent, ctx);

    const usedStr = fg(color, formatTokens(used), ctx.colorMode);
    const sep = fg(ctx.theme.colors.muted, '/', ctx.colorMode);
    const totalStr = fg(ctx.theme.colors.muted, formatTokens(total), ctx.colorMode);

    return `${usedStr}${sep}${totalStr}`;
  },
};
