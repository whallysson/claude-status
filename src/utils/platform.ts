import { homedir } from 'os';
import path from 'path';

export type Platform = 'darwin' | 'linux';

export function getPlatform(): Platform {
  const p = process.platform;
  if (p === 'darwin') return 'darwin';
  return 'linux'; // Fallback to Linux on any Unix-like
}

/**
 * Returns cache directory following XDG Base Directory spec.
 */
export function getCacheDir(): string {
  const xdg = process.env.XDG_CACHE_HOME;
  const base = xdg || path.join(homedir(), '.cache');
  return path.join(base, 'claude-status');
}

/**
 * Returns config directory following XDG Base Directory spec.
 */
export function getConfigDir(): string {
  const xdg = process.env.XDG_CONFIG_HOME;
  const base = xdg || path.join(homedir(), '.config');
  return path.join(base, 'claude-status');
}

/**
 * Returns path to Claude Code settings.json.
 */
export function getClaudeSettingsPath(): string {
  return path.join(homedir(), '.claude', 'settings.json');
}

/**
 * Returns path to the .claude directory.
 */
export function getClaudeDir(): string {
  return path.join(homedir(), '.claude');
}
