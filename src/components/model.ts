import type { Component, StatusLineInput, RenderContext } from '../types';
import { fgBold } from '../render/ansi';

export const modelComponent: Component = {
  id: 'model',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const name = input.model.display_name;
    if (!name) return null;
    return fgBold(ctx.theme.colors.primary, name, ctx.colorMode);
  },
};
