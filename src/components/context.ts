import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { progressBar } from '../render/layout';
import { formatPercent } from '../utils/format';

/**
 * Calculates context window usage percentage.
 * Uses native used_percentage if available, otherwise calculates manually.
 */
function getUsagePercent(input: StatusLineInput): number | null {
  if (input.context_window.used_percentage !== null) {
    return input.context_window.used_percentage;
  }

  const usage = input.context_window.current_usage;
  const size = input.context_window.context_window_size;
  if (!usage || size <= 0) return null;

  const total =
    usage.input_tokens +
    usage.cache_creation_input_tokens +
    usage.cache_read_input_tokens;

  return (total / size) * 100;
}

/**
 * Returns the color based on usage thresholds.
 */
function getUsageColor(percent: number, ctx: RenderContext) {
  const { warning, danger } = ctx.config.components.context.thresholds;
  if (percent >= danger) return ctx.theme.colors.danger;
  if (percent >= warning) return ctx.theme.colors.warning;
  return ctx.theme.colors.success;
}

/**
 * Returns a dynamic context icon based on usage level.
 * Uses theme icon as default, overrides with fire at critical usage.
 */
function getContextIcon(percent: number, themeIcon: string): string {
  if (percent >= 80) return '\uD83D\uDD25'; // 🔥
  return themeIcon;
}

export const contextComponent: Component = {
  id: 'context',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const percent = getUsagePercent(input);
    if (percent === null) return null;

    const color = getUsageColor(percent, ctx);
    const barConfig = ctx.config.components.context.bar;

    const icon = getContextIcon(percent, ctx.theme.icons.context);

    const bar = progressBar(
      percent,
      barConfig.width,
      barConfig.filled || ctx.theme.bar.filled,
      barConfig.empty || ctx.theme.bar.empty,
      (t) => fg(color, t, ctx.colorMode),
      (t) => fg(ctx.theme.colors.muted, t, ctx.colorMode),
    );

    const label = fg(color, formatPercent(percent), ctx.colorMode);

    return `${icon} ${bar} ${label}`;
  },
};
