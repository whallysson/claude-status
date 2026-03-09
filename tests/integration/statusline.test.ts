import { describe, it, expect } from 'vitest';
import { parseInput } from '../../src/input/parser';
import { loadConfig } from '../../src/config/loader';
import { getTheme } from '../../src/render/themes';
import { buildComponentMap } from '../../src/components/registry';
import { renderStatusLine } from '../../src/render/layout';
import type { RenderContext, Config } from '../../src/types';
import { getDefaultConfig } from '../../src/config/defaults';

// Builds a full RenderContext with colorMode 'none' for assertion simplicity
function buildTestContext(config: Config): RenderContext {
  return {
    theme: getTheme(config.theme),
    colorMode: 'none',
    config,
  };
}

describe('statusline integration', () => {
  it('generates output with all sections from complete input', () => {
    const raw = JSON.stringify({
      cwd: '/home/user/project',
      session_id: 'sess-abc-123',
      transcript_path: '/tmp/transcript.json',
      model: { id: 'claude-opus-4-6', display_name: 'Claude Opus 4' },
      workspace: { current_dir: '/home/user/project', project_dir: '/home/user/project' },
      version: '2.1.34',
      output_style: { name: 'default' },
      cost: {
        total_cost_usd: 0.25,
        total_duration_ms: 600_000,
        total_api_duration_ms: 400_000,
        total_lines_added: 120,
        total_lines_removed: 30,
      },
      context_window: {
        total_input_tokens: 50000,
        total_output_tokens: 10000,
        context_window_size: 200000,
        used_percentage: 30,
        remaining_percentage: 70,
        current_usage: {
          input_tokens: 50000,
          output_tokens: 10000,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
      exceeds_200k_tokens: false,
    });

    const input = parseInput(raw);
    expect(input).not.toBeNull();

    const config = getDefaultConfig();
    const ctx = buildTestContext(config);
    const components = buildComponentMap(config);
    const output = renderStatusLine(config.layout.lines, components, input!, ctx);

    // Should contain model name
    expect(output).toContain('Claude Opus 4');
    // Should contain cost info
    expect(output).toContain('$0.25');
    // Should contain context percentage
    expect(output).toContain('30%');
    // Should contain lines changed info
    expect(output).toContain('+120');
    expect(output).toContain('-30');
    // Output should be non-empty
    expect(output.length).toBeGreaterThan(0);
  });

  it('generates partial output from minimal input', () => {
    const raw = JSON.stringify({
      model: { id: 'claude-sonnet-4-20250514', display_name: 'Claude Sonnet 4' },
      context_window: {
        total_input_tokens: 1000,
        total_output_tokens: 200,
        context_window_size: 200000,
        used_percentage: 0.6,
        remaining_percentage: 99.4,
        current_usage: {
          input_tokens: 1000,
          output_tokens: 200,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
      cost: {
        total_cost_usd: 0,
        total_duration_ms: 0,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });

    const input = parseInput(raw);
    expect(input).not.toBeNull();

    const config = getDefaultConfig();
    const ctx = buildTestContext(config);
    const components = buildComponentMap(config);
    const output = renderStatusLine(config.layout.lines, components, input!, ctx);

    expect(output).toContain('Claude Sonnet 4');
    expect(output.length).toBeGreaterThan(0);
  });

  it('handles input with null context fields gracefully', () => {
    const raw = JSON.stringify({
      model: { id: 'claude-opus-4-6', display_name: 'Claude Opus 4' },
      context_window: {
        total_input_tokens: 0,
        total_output_tokens: 0,
        context_window_size: 200000,
        used_percentage: null,
        remaining_percentage: null,
        current_usage: null,
      },
      cost: {
        total_cost_usd: 0,
        total_duration_ms: 0,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
    });

    const input = parseInput(raw);
    expect(input).not.toBeNull();

    const config = getDefaultConfig();
    const ctx = buildTestContext(config);
    const components = buildComponentMap(config);

    // Should not throw
    const output = renderStatusLine(config.layout.lines, components, input!, ctx);
    expect(typeof output).toBe('string');
    expect(output).toContain('Claude Opus 4');
  });

  it('respects component enabled/disabled config', () => {
    const raw = JSON.stringify({
      model: { id: 'claude-opus-4-6', display_name: 'Claude Opus 4' },
      context_window: {
        total_input_tokens: 50000,
        total_output_tokens: 10000,
        context_window_size: 200000,
        used_percentage: 30,
        remaining_percentage: 70,
        current_usage: {
          input_tokens: 50000,
          output_tokens: 10000,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
      cost: {
        total_cost_usd: 0.5,
        total_duration_ms: 120_000,
        total_api_duration_ms: 80_000,
        total_lines_added: 10,
        total_lines_removed: 5,
      },
    });

    const input = parseInput(raw);
    expect(input).not.toBeNull();

    const config = getDefaultConfig();
    // Disable model component
    config.components.model.enabled = false;

    const ctx = buildTestContext(config);
    const components = buildComponentMap(config);
    const output = renderStatusLine(config.layout.lines, components, input!, ctx);

    // Model should NOT be in output
    expect(output).not.toContain('Claude Opus 4');
    // Other sections should still render
    expect(output.length).toBeGreaterThan(0);
  });

  it('renders vim mode and agent when provided', () => {
    const raw = JSON.stringify({
      model: { id: 'claude-opus-4-6', display_name: 'Claude Opus 4' },
      context_window: {
        total_input_tokens: 5000,
        total_output_tokens: 1000,
        context_window_size: 200000,
        used_percentage: 3,
        remaining_percentage: 97,
        current_usage: {
          input_tokens: 5000,
          output_tokens: 1000,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
      cost: {
        total_cost_usd: 0.01,
        total_duration_ms: 10_000,
        total_api_duration_ms: 5_000,
        total_lines_added: 0,
        total_lines_removed: 0,
      },
      vim: { mode: 'NORMAL' },
      agent: { name: 'test-agent' },
    });

    const input = parseInput(raw);
    expect(input).not.toBeNull();

    const config = getDefaultConfig();
    const ctx = buildTestContext(config);
    const components = buildComponentMap(config);
    const output = renderStatusLine(config.layout.lines, components, input!, ctx);

    expect(output).toContain('NORMAL');
    expect(output).toContain('test-agent');
  });
});
