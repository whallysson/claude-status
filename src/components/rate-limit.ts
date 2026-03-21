import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { progressBar } from '../render/layout';
import { formatPercent } from '../utils/format';

/**
 * Renders a rate limit bar from stdin data (provided by Claude Code since v2.1.80).
 * Only renders for Pro/Max subscribers -- field is absent on Free/API plans.
 */
function renderBar(
  label: string,
  usedPercent: number,
  resetsAt: number,
  ctx: RenderContext,
): string {
  const { colors } = ctx.theme;
  const barWidth = ctx.config.components.rateLimit.bar.width;

  const color = usedPercent >= 90 ? colors.danger
    : usedPercent >= 50 ? colors.warning
    : colors.success;

  const bar = progressBar(
    usedPercent,
    barWidth,
    ctx.theme.bar.filled,
    ctx.theme.bar.empty,
    (t) => fg(color, t, ctx.colorMode),
    (t) => fg(colors.muted, t, ctx.colorMode),
  );

  const pctStr = fg(color, formatPercent(usedPercent), ctx.colorMode);
  const resetStr = formatResetEpoch(resetsAt);
  const resetLabel = resetStr
    ? fg(colors.muted, ` ${ctx.theme.icons.reset} ${resetStr}`, ctx.colorMode)
    : '';

  return `${fg(colors.muted, label, ctx.colorMode)} ${bar} ${pctStr}${resetLabel}`;
}

function formatResetEpoch(epochSeconds: number): string {
  if (!epochSeconds) return '';
  try {
    const date = new Date(epochSeconds * 1000);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    const h = hours % 12 || 12;
    const m = minutes > 0 ? `:${String(minutes).padStart(2, '0')}` : '';

    if (isToday) return `${h}${m}${ampm}`;

    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${h}${m}${ampm}`;
  } catch {
    return '';
  }
}

export const rateLimitComponent: Component = {
  id: 'rateLimit',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const rl = input.rate_limits;
    if (!rl) return null;

    const parts: string[] = [];

    if (rl.five_hour) {
      parts.push(renderBar('current', rl.five_hour.used_percentage, rl.five_hour.resets_at, ctx));
    }

    if (rl.seven_day) {
      parts.push(renderBar('weekly', rl.seven_day.used_percentage, rl.seven_day.resets_at, ctx));
    }

    if (parts.length === 0) return null;

    const separator = fg(ctx.theme.colors.muted, ctx.theme.separator, ctx.colorMode);
    return parts.join(separator);
  },
};
