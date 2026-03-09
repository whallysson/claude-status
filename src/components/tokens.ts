import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { formatTokens } from '../utils/format';

/**
 * Shows cumulative session tokens (input + output).
 * Data comes directly from stdin -- zero external I/O.
 */
export const tokensComponent: Component = {
  id: 'tokens',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const { total_input_tokens, total_output_tokens } = input.context_window;

    if (total_input_tokens === 0 && total_output_tokens === 0) return null;

    const icon = ctx.theme.icons.tokens;
    const inStr = fg(ctx.theme.colors.accent, formatTokens(total_input_tokens), ctx.colorMode);
    const outStr = fg(ctx.theme.colors.info, formatTokens(total_output_tokens), ctx.colorMode);

    const m = ctx.theme.colors.muted;
    return `${fg(m, icon, ctx.colorMode)} ${inStr} ${fg(m, 'in', ctx.colorMode)} ${outStr} ${fg(m, 'out', ctx.colorMode)}`;
  },
};
