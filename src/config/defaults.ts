import type { Config } from '../types';

export function getDefaultConfig(): Config {
  return {
    theme: 'default',
    layout: {
      lines: [
        {
          components: ['model', 'context', 'workspace', 'session', 'linesChanged', 'vimMode', 'agent'],
          separator: ' \u2502 ',
        },
        {
          components: ['rateLimit', 'thinking'],
          separator: ' \u2502 ',
        },
        {
          components: ['tokens', 'tokenSpeed', 'contextUsage', 'contextWarning'],
          separator: ' \u2502 ',
        },
      ],
    },
    components: {
      model: { enabled: true },
      context: {
        enabled: true,
        bar: { width: 10, filled: '', empty: '' },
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
        bar: { width: 10 },
      },
      mascot: { enabled: true },
      vimMode: { enabled: true },
      agent: { enabled: true },
      linesChanged: { enabled: true },
      tokens: { enabled: true },
      tokenSpeed: { enabled: true },
      contextUsage: { enabled: true },
      contextWarning: { enabled: true },
    },
    cache: {
      gitTtl: 5_000,
    },
    terminal: {
      forceColor: 'auto',
    },
  };
}
