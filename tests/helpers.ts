import type { StatusLineInput, RenderContext } from '../src/types';
import { getDefaultConfig } from '../src/config/defaults';
import { defaultTheme } from '../src/render/themes';

/**
 * Creates a test input with sensible defaults.
 * Accepts partial overrides via deep merge.
 */
export function createTestInput(overrides: Record<string, unknown> = {}): StatusLineInput {
  const base: StatusLineInput = {
    cwd: '/tmp/test-project',
    session_id: 'test-session-123',
    transcript_path: '/tmp/transcript.json',
    model: {
      id: 'claude-opus-4-6',
      display_name: 'Claude Opus 4',
    },
    workspace: {
      current_dir: '/tmp/test-project',
      project_dir: '/tmp/test-project',
    },
    version: '2.1.34',
    output_style: { name: 'default' },
    cost: {
      total_cost_usd: 0.12,
      total_duration_ms: 300_000,
      total_api_duration_ms: 200_000,
      total_lines_added: 50,
      total_lines_removed: 10,
    },
    context_window: {
      total_input_tokens: 20000,
      total_output_tokens: 5000,
      context_window_size: 200000,
      used_percentage: 12.5,
      remaining_percentage: 87.5,
      current_usage: {
        input_tokens: 20000,
        output_tokens: 5000,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    },
    exceeds_200k_tokens: false,
  };

  return deepMerge(base, overrides) as StatusLineInput;
}

/**
 * Creates a render context for tests.
 * Uses 'none' color mode by default for easy assertions.
 */
export function createTestContext(overrides: Partial<RenderContext> = {}): RenderContext {
  return {
    theme: overrides.theme || defaultTheme,
    colorMode: overrides.colorMode || 'none',
    config: overrides.config || getDefaultConfig(),
  };
}

function deepMerge(base: unknown, overrides: unknown): unknown {
  if (typeof base !== 'object' || base === null || typeof overrides !== 'object' || overrides === null) {
    return overrides;
  }

  const result = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(overrides as Record<string, unknown>)) {
    const bVal = (base as Record<string, unknown>)[key];
    const oVal = (overrides as Record<string, unknown>)[key];
    if (typeof bVal === 'object' && bVal !== null && typeof oVal === 'object' && oVal !== null && !Array.isArray(oVal)) {
      result[key] = deepMerge(bVal, oVal);
    } else {
      result[key] = oVal;
    }
  }
  return result;
}
