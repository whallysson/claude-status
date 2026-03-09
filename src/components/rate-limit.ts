import type { Component, StatusLineInput, RenderContext, UsageResponse } from '../types';
import { fg } from '../render/ansi';
import { progressBar } from '../render/layout';
import { formatPercent, formatResetTime, formatCost } from '../utils/format';

/**
 * Renders a single rate limit bar.
 */
function renderUsageBar(
  label: string,
  utilization: number,
  resetTime: string,
  ctx: RenderContext,
): string {
  // API returns utilization as integer percentage (0-100)
  const percent = utilization;
  const { colors } = ctx.theme;
  const barWidth = ctx.config.components.rateLimit.bar.width;

  const color = percent >= 90 ? colors.danger
    : percent >= 70 ? colors.warning
    : percent >= 50 ? colors.warning
    : colors.success;

  const bar = progressBar(
    percent,
    barWidth,
    ctx.theme.bar.filled,
    ctx.theme.bar.empty,
    (t) => fg(color, t, ctx.colorMode),
    (t) => fg(ctx.theme.colors.muted, t, ctx.colorMode),
  );

  const pctStr = fg(color, formatPercent(percent), ctx.colorMode);
  const resetStr = formatResetTime(resetTime);
  const resetIcon = ctx.theme.icons.reset;
  const resetLabel = resetStr ? fg(ctx.theme.colors.muted, ` ${resetIcon} ${resetStr}`, ctx.colorMode) : '';

  return `${fg(ctx.theme.colors.muted, label, ctx.colorMode)} ${bar} ${pctStr}${resetLabel}`;
}

export const rateLimitComponent: Component = {
  id: 'rateLimit',
  render(_input: StatusLineInput, ctx: RenderContext): string | null {
    const usage = getCurrentUsageData();
    if (!usage) return null;

    const config = ctx.config.components.rateLimit;
    const { labels } = config;
    const parts: string[] = [];

    if (config.showFiveHour && usage.five_hour) {
      parts.push(renderUsageBar(labels.fiveHour, usage.five_hour.utilization, usage.five_hour.resets_at, ctx));
    }

    if (config.showWeekly && usage.seven_day) {
      parts.push(renderUsageBar(labels.weekly, usage.seven_day.utilization, usage.seven_day.resets_at, ctx));
    }

    // Per-model breakdown
    if (config.showSonnet && usage.seven_day_sonnet) {
      parts.push(renderUsageBar('sonnet', usage.seven_day_sonnet.utilization, usage.seven_day_sonnet.resets_at, ctx));
    }

    if (config.showOpus && usage.seven_day_opus) {
      parts.push(renderUsageBar('opus', usage.seven_day_opus.utilization, usage.seven_day_opus.resets_at, ctx));
    }

    if (config.showExtra && usage.extra_usage?.is_enabled) {
      const extra = usage.extra_usage;
      if (extra.used_credits != null && extra.monthly_limit != null) {
        const usedUsd = extra.used_credits / 100;
        const limitUsd = extra.monthly_limit / 100;
        const extraStr = `${fg(ctx.theme.colors.muted, labels.extra, ctx.colorMode)} ${fg(ctx.theme.colors.warning, `${formatCost(usedUsd)}/${formatCost(limitUsd)}`, ctx.colorMode)}`;
        parts.push(extraStr);
      }
    }

    if (parts.length === 0) return null;

    const separator = fg(ctx.theme.colors.muted, ctx.theme.separator, ctx.colorMode);
    return parts.join(separator);
  },
};

// Usage data injected externally (async fetch in index.ts)
let usageData: UsageResponse | null = null;

export function setUsageData(data: UsageResponse | null): void {
  usageData = data;
}

function getCurrentUsageData(): UsageResponse | null {
  return usageData;
}
