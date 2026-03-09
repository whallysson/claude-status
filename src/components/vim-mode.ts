import type { Component, StatusLineInput, RenderContext } from '../types';
import { fgBold } from '../render/ansi';

export const vimModeComponent: Component = {
  id: 'vimMode',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    if (!input.vim) return null;

    const { mode } = input.vim;
    const color = mode === 'INSERT' ? ctx.theme.colors.success : ctx.theme.colors.info;
    return fgBold(color, mode, ctx.colorMode);
  },
};
