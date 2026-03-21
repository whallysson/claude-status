import type { Component, StatusLineInput, RenderContext } from '../types';
import { fgBold, fg } from '../render/ansi';
import { inferPlan } from './plan';

export const modelComponent: Component = {
  id: 'model',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const name = input.model.display_name;
    if (!name) return null;

    const plan = inferPlan(input);
    const { colors } = ctx.theme;
    const planColor = plan === 'Max' ? colors.accent
      : plan === 'Pro' ? colors.info
      : colors.muted;

    return fgBold(colors.primary, name, ctx.colorMode) +
      fg(colors.muted, ' - ', ctx.colorMode) +
      fgBold(planColor, plan, ctx.colorMode);
  },
};
