import type { RenderContext, StatusLineInput, Component, LayoutLine } from '../types';
import { fg } from './ansi';

/**
 * Renders a visual progress bar using theme characters.
 */
export function progressBar(
  percent: number,
  width: number,
  filledChar: string,
  emptyChar: string,
  filledColorFn: (text: string) => string,
  emptyColorFn: (text: string) => string,
): string {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * width);
  const empty = width - filled;

  return filledColorFn(filledChar.repeat(filled)) + emptyColorFn(emptyChar.repeat(empty));
}

/**
 * Renders a statusline row. Components returning null are omitted.
 */
export function renderLine(
  line: LayoutLine,
  components: Map<string, Component>,
  input: StatusLineInput,
  ctx: RenderContext,
): string | null {
  const segments: string[] = [];

  for (const componentId of line.components) {
    const component = components.get(componentId);
    if (!component) continue;

    const result = component.render(input, ctx);
    if (result !== null) {
      segments.push(result);
    }
  }

  if (segments.length === 0) return null;

  const separator = fg(ctx.theme.colors.muted, line.separator, ctx.colorMode);
  return segments.join(separator);
}

/**
 * Renders all statusline rows. Empty rows are omitted.
 */
export function renderStatusLine(
  lines: LayoutLine[],
  components: Map<string, Component>,
  input: StatusLineInput,
  ctx: RenderContext,
): string {
  const rendered: string[] = [];

  for (const line of lines) {
    const result = renderLine(line, components, input, ctx);
    if (result !== null) {
      rendered.push(result);
    }
  }

  return rendered.join('\n');
}
