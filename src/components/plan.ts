import type { Component, StatusLineInput, RenderContext } from '../types';
import { fgBold } from '../render/ansi';

type PlanTier = 'Max' | 'Pro' | 'Free';

/**
 * Infers the user's plan tier from stdin data.
 *
 * Heuristics (no plan field exists in Claude Code stdin as of v2.1.81):
 *   1. context_window_size >= 1_000_000 -> Max (1M context is Max-exclusive)
 *   2. rate_limits present -> Pro or Max (Free/API don't get rate_limits)
 *   3. Otherwise -> Free (conservative default)
 */
export function inferPlan(input: StatusLineInput): PlanTier {
  if (input.context_window.context_window_size >= 1_000_000) {
    return 'Max';
  }

  if (input.rate_limits) {
    return 'Pro';
  }

  return 'Free';
}

export const planComponent: Component = {
  id: 'plan',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const plan = inferPlan(input);
    const { colors } = ctx.theme;

    const color = plan === 'Max' ? colors.accent
      : plan === 'Pro' ? colors.info
      : colors.muted;

    return fgBold(color, `Claude ${plan}`, ctx.colorMode);
  },
};
