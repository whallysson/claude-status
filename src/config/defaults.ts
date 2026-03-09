import type { Config } from '../types';
import { getCacheDir } from '../utils/platform';

export function getDefaultConfig(): Config {
  return {
    theme: 'default',
    layout: {
      lines: [
        {
          components: ['model', 'context', 'workspace', 'session', 'linesChanged', 'thinking', 'vimMode', 'agent'],
          separator: ' \u2502 ',
        },
        {
          components: ['rateLimit'],
          separator: ' \u2502 ',
        },
        {
          components: ['tokens', 'contextWarning'],
          separator: ' \u2502 ',
        },
      ],
    },
    components: {
      model: { enabled: true },
      context: {
        enabled: true,
        bar: { width: 10, filled: '', empty: '' }, // empty = use theme defaults
        thresholds: { warning: 50, danger: 80 },
      },
      workspace: {
        enabled: true,
        git: { enabled: true, showDirty: true, showStaged: false },
      },
      session: {
        enabled: true,
        showCost: true,
        showDuration: true,
        showEfficiency: true,
      },
      thinking: { enabled: true },
      rateLimit: {
        enabled: true,
        showFiveHour: true,
        showWeekly: true,
        showExtra: true,
        showSonnet: true,
        showOpus: true,
        bar: { width: 10 },
        labels: {
          fiveHour: 'current',
          weekly: 'weekly',
          extra: 'extra',
        },
      },
      vimMode: { enabled: true },
      agent: { enabled: true },
      linesChanged: { enabled: true },
      tokens: { enabled: true },
      contextWarning: { enabled: true },
    },
    cache: {
      usageTtl: 60_000,  // 60s
      gitTtl: 5_000,     // 5s
      dir: getCacheDir(),
    },
    terminal: {
      forceColor: 'auto',
    },
  };
}
