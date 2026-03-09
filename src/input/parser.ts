import { readFileSync } from 'fs';
import type { StatusLineInput } from '../types';

const MAX_INPUT_SIZE = 64 * 1024; // 64KB

/**
 * Sanitizes string by removing control characters and ANSI escapes.
 * Prevents injection via fields like cwd.
 */
function sanitizeString(value: unknown): string {
  if (typeof value !== 'string') return '';
  // Remove control characters (except newline/tab) and ANSI escapes
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '')
    .slice(0, 1024);
}

function safeNumber(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return value;
}

function safeBool(value: unknown, fallback: boolean): boolean {
  if (typeof value !== 'boolean') return fallback;
  return value;
}

function safeObject(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

/**
 * Parses partial stdin input with safe fallbacks for all fields.
 * Never throws -- returns null if the input is not parseable.
 */
export function parseInput(raw: string): StatusLineInput | null {
  if (!raw || raw.length === 0) return null;
  if (raw.length > MAX_INPUT_SIZE) return null;

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;

  const model = safeObject(data.model);
  const workspace = safeObject(data.workspace);
  const cost = safeObject(data.cost);
  const contextWindow = safeObject(data.context_window);
  const currentUsage = safeObject((contextWindow as Record<string, unknown>).current_usage);
  const outputStyle = safeObject(data.output_style);

  const hasCurrentUsage = (contextWindow as Record<string, unknown>).current_usage != null;

  const result: StatusLineInput = {
    cwd: sanitizeString(data.cwd),
    session_id: sanitizeString(data.session_id),
    transcript_path: sanitizeString(data.transcript_path),
    model: {
      id: sanitizeString(model.id),
      display_name: sanitizeString(model.display_name),
    },
    workspace: {
      current_dir: sanitizeString(workspace.current_dir),
      project_dir: sanitizeString(workspace.project_dir),
    },
    version: sanitizeString(data.version),
    output_style: {
      name: sanitizeString(outputStyle.name),
    },
    cost: {
      total_cost_usd: safeNumber(cost.total_cost_usd, 0),
      total_duration_ms: safeNumber(cost.total_duration_ms, 0),
      total_api_duration_ms: safeNumber(cost.total_api_duration_ms, 0),
      total_lines_added: safeNumber(cost.total_lines_added, 0),
      total_lines_removed: safeNumber(cost.total_lines_removed, 0),
    },
    context_window: {
      total_input_tokens: safeNumber(contextWindow.total_input_tokens, 0),
      total_output_tokens: safeNumber(contextWindow.total_output_tokens, 0),
      context_window_size: safeNumber(contextWindow.context_window_size, 0),
      used_percentage:
        typeof contextWindow.used_percentage === 'number'
          ? contextWindow.used_percentage
          : null,
      remaining_percentage:
        typeof contextWindow.remaining_percentage === 'number'
          ? contextWindow.remaining_percentage
          : null,
      current_usage: hasCurrentUsage
        ? {
            input_tokens: safeNumber(currentUsage.input_tokens, 0),
            output_tokens: safeNumber(currentUsage.output_tokens, 0),
            cache_creation_input_tokens: safeNumber(currentUsage.cache_creation_input_tokens, 0),
            cache_read_input_tokens: safeNumber(currentUsage.cache_read_input_tokens, 0),
          }
        : null,
    },
    exceeds_200k_tokens: safeBool(data.exceeds_200k_tokens, false),
  };

  // Optional fields
  if (data.vim && typeof data.vim === 'object') {
    const vim = data.vim as Record<string, unknown>;
    const mode = sanitizeString(vim.mode);
    if (mode === 'NORMAL' || mode === 'INSERT') {
      result.vim = { mode };
    }
  }

  if (data.agent && typeof data.agent === 'object') {
    const agent = data.agent as Record<string, unknown>;
    const name = sanitizeString(agent.name);
    if (name) {
      result.agent = { name };
    }
  }

  if (data.worktree && typeof data.worktree === 'object') {
    const wt = data.worktree as Record<string, unknown>;
    result.worktree = {
      name: sanitizeString(wt.name),
      path: sanitizeString(wt.path),
      branch: wt.branch ? sanitizeString(wt.branch) : undefined,
      original_cwd: sanitizeString(wt.original_cwd),
      original_branch: wt.original_branch ? sanitizeString(wt.original_branch) : undefined,
    };
  }

  return result;
}

/**
 * Reads stdin synchronously via file descriptor.
 * Claude Code passes JSON via stdin on each UI refresh.
 */
export function readStdin(): string {
  try {
    const buffer = readFileSync(0, 'utf-8');
    return buffer.trim();
  } catch {
    return '';
  }
}
