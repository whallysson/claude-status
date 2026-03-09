import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { getClaudeSettingsPath } from '../utils/platform';
import { readFileSync } from 'fs';

let cachedThinkingState: boolean | null = null;
let lastSettingsCheck = 0;
const SETTINGS_CACHE_TTL = 30_000; // 30s -- settings change rarely

function isThinkingEnabled(): boolean {
  const now = Date.now();
  if (cachedThinkingState !== null && now - lastSettingsCheck < SETTINGS_CACHE_TTL) {
    return cachedThinkingState;
  }

  try {
    const settingsPath = getClaudeSettingsPath();
    const content = readFileSync(settingsPath, 'utf-8');
    const settings = JSON.parse(content);
    cachedThinkingState = settings.alwaysThinkingEnabled === true;
  } catch {
    cachedThinkingState = false;
  }

  lastSettingsCheck = now;
  return cachedThinkingState;
}

export const thinkingComponent: Component = {
  id: 'thinking',
  render(_input: StatusLineInput, ctx: RenderContext): string | null {
    if (!isThinkingEnabled()) return null;
    const icon = ctx.theme.icons.thinking;
    return `${fg(ctx.theme.colors.info, icon, ctx.colorMode)} ${fg(ctx.theme.colors.info, 'thinking', ctx.colorMode)}`;
  },
};

// For tests -- resets internal cache
export function _resetThinkingCache(): void {
  cachedThinkingState = null;
  lastSettingsCheck = 0;
}
