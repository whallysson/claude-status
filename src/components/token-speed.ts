import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg, dim } from '../render/ansi';

/**
 * Shows average output token generation speed (tok/s).
 * Calculated from total_output_tokens / total_api_duration_ms.
 * Only appears after first API response (both values > 0).
 */
export const tokenSpeedComponent: Component = {
  id: 'tokenSpeed',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const tokens = input.context_window.total_output_tokens;
    const apiMs = input.cost.total_api_duration_ms;

    if (tokens <= 0 || apiMs <= 0) return null;

    const tokPerSec = tokens / (apiMs / 1000);
    const formatted = tokPerSec >= 100
      ? Math.round(tokPerSec).toString()
      : tokPerSec.toFixed(1);

    const color = tokPerSec >= 80
      ? ctx.theme.colors.success
      : tokPerSec >= 40
        ? ctx.theme.colors.warning
        : ctx.theme.colors.danger;

    const value = fg(color, formatted, ctx.colorMode);
    const label = dim('tok/s', ctx.colorMode);

    return `${value} ${label}`;
  },
};
