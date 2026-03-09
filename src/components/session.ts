import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { formatDuration, formatCost } from '../utils/format';

/**
 * Formats efficiency ratio (API time / total time).
 * Shows how much session time was effectively spent on API calls.
 */
function formatEfficiency(apiMs: number, totalMs: number): string | null {
  if (totalMs <= 0 || apiMs <= 0) return null;
  const ratio = Math.round((apiMs / totalMs) * 100);
  return `${ratio}%`;
}

export const sessionComponent: Component = {
  id: 'session',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const { showCost, showDuration, showEfficiency } = ctx.config.components.session;
    const parts: string[] = [];

    if (showCost && input.cost.total_cost_usd > 0) {
      parts.push(fg(ctx.theme.colors.info, formatCost(input.cost.total_cost_usd), ctx.colorMode));
    }

    if (showDuration && input.cost.total_duration_ms > 0) {
      const duration = formatDuration(input.cost.total_duration_ms);
      parts.push(fg(ctx.theme.colors.muted, duration, ctx.colorMode));
    }

    if (showEfficiency) {
      const eff = formatEfficiency(input.cost.total_api_duration_ms, input.cost.total_duration_ms);
      if (eff) {
        const icon = ctx.theme.icons.efficiency;
        parts.push(fg(ctx.theme.colors.muted, `${icon}${eff}`, ctx.colorMode));
      }
    }

    if (parts.length === 0) return null;
    return parts.join(' ');
  },
};
