import type { RenderContext, StatusLineInput } from '../types';
import { fg } from '../render/ansi';
import { join } from 'path';
import { tmpdir } from 'os';
import { readFileSync, writeFileSync } from 'fs';

// --- Activity detection (hook-based, inspired by masko-code) ---

export const STATE_MARKER = join(tmpdir(), `claude-status-state-${process.getuid?.() ?? 0}`);
const HASH_MARKER = join(tmpdir(), `claude-status-active-${process.getuid?.() ?? 0}`);
const STALE_THRESHOLD_S = 60;
const HASH_WINDOW_MS = 5_000;

const RUNNING_EVENTS = new Set([
  'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure',
]);

/**
 * Hook-based activity detection. Claude Code hooks write EVENT:TIMESTAMP to a
 * marker file in real time. Running events (PreToolUse, UserPromptSubmit, etc.)
 * mean Claude is active. Stop means idle. Falls back to hash heuristic when
 * hooks are not installed.
 */
function detectActivity(input: StatusLineInput): 'active' | 'idle' {
  const hookState = readHookState();
  if (hookState !== null) return hookState;
  return detectActivityFallback(input);
}

function readHookState(): 'active' | 'idle' | null {
  try {
    const raw = readFileSync(STATE_MARKER, 'utf-8').trim();
    const sep = raw.indexOf(':');
    if (sep < 1) return null;

    const event = raw.slice(0, sep);
    const timestamp = parseInt(raw.slice(sep + 1), 10);
    if (isNaN(timestamp)) return null;

    const ageS = Math.floor(Date.now() / 1000) - timestamp;
    if (ageS > STALE_THRESHOLD_S) return 'idle';

    return RUNNING_EVENTS.has(event) ? 'active' : 'idle';
  } catch {
    return null;
  }
}

/** Legacy fallback: hash of output counters, 5s window */
function detectActivityFallback(input: StatusLineInput): 'active' | 'idle' {
  const currentHash =
    input.context_window.total_output_tokens +
    input.cost.total_api_duration_ms;

  let prevHash = -1;
  let lastChangeTime = 0;
  try {
    const raw = readFileSync(HASH_MARKER, 'utf-8');
    const sep = raw.indexOf(':');
    if (sep > 0) {
      prevHash = parseInt(raw.slice(0, sep), 10);
      lastChangeTime = parseInt(raw.slice(sep + 1), 10);
    }
  } catch { /* first run */ }

  const now = Date.now();
  if (prevHash >= 0 && prevHash !== currentHash) {
    lastChangeTime = now;
  }

  try {
    writeFileSync(HASH_MARKER, `${currentHash}:${lastChangeTime}`, { mode: 0o600 });
  } catch { /* best-effort */ }

  return (lastChangeTime > 0 && (now - lastChangeTime) < HASH_WINDOW_MS) ? 'active' : 'idle';
}

// --- Animation frames (all lines exactly 9 chars = MASCOT_WIDTH) ---

export const MASCOT_WIDTH = 9;
const GAP = '  ';

// Mascot color: warm coral/orange (matches Claude branding)
const MASCOT_COLOR = { r: 210, g: 110, b: 80 };

// Idle: static body, eyes blink every ~5.5s for ~200ms
const IDLE_OPEN:  [string, string, string] = [' ▐▛███▜▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '];
const IDLE_BLINK: [string, string, string] = [' ▐▛▀▀▀▜▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '];

const BLINK_CYCLE_MS = 3000;
const BLINK_DURATION_MS = 800; // wide window so blink is visible even with infrequent refreshes

// Active: jumping jacks (arms up/down + feet spread/together)
const ACTIVE_FRAMES: [string, string, string][] = [
  [' ▐▛███▜▌ ', '▗▜█████▛▖', '   ▘▘▝▝  '],  // arms down, feet together
  [' ▐▛███▜▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '],  // arms up, feet normal
  [' ▐▛███▜▌ ', '▝▜█████▛▘', ' ▘▘   ▝▝ '],  // arms up, feet wide (peak)
  [' ▐▛███▜▌ ', '▗▜█████▛▖', '  ▘▘ ▝▝  '],  // arms down, feet normal
];

const ACTIVE_FRAME_MS = 500; // 4 frames * 500ms = 2s per jumping jack cycle

function getFrame(activity: 'active' | 'idle'): [string, string, string] {
  if (activity === 'active') {
    const idx = Math.floor(Date.now() / ACTIVE_FRAME_MS) % ACTIVE_FRAMES.length;
    return ACTIVE_FRAMES[idx];
  }
  const isBlinking = (Date.now() % BLINK_CYCLE_MS) < BLINK_DURATION_MS;
  return isBlinking ? IDLE_BLINK : IDLE_OPEN;
}

// --- Public API ---

export function getMascotLines(ctx: RenderContext, input?: StatusLineInput, activity?: 'active' | 'idle'): string[] {
  const state = activity ?? (input ? detectActivity(input) : 'idle');
  const frame = getFrame(state);

  return [
    fg(MASCOT_COLOR, frame[0], ctx.colorMode),
    fg(MASCOT_COLOR, frame[1], ctx.colorMode),
    fg(MASCOT_COLOR, frame[2], ctx.colorMode),
  ];
}

/**
 * Prepends mascot art to the left of rendered component lines.
 * Lines beyond mascot height get whitespace padding.
 */
export function applyMascotPrefix(output: string, ctx: RenderContext, input: StatusLineInput): string {
  const mascotLines = getMascotLines(ctx, input);
  const infoLines = output.split('\n');
  const maxLines = Math.max(mascotLines.length, infoLines.length);
  const pad = ' '.repeat(MASCOT_WIDTH);

  const result: string[] = [];
  for (let i = 0; i < maxLines; i++) {
    const prefix = i < mascotLines.length ? mascotLines[i] : pad;
    const info = i < infoLines.length ? infoLines[i] : '';
    result.push(prefix + GAP + info);
  }

  return result.join('\n');
}
