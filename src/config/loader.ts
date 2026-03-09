import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import type { Config } from '../types';
import { getDefaultConfig } from './defaults';
import { getConfigDir } from '../utils/platform';
import { validateConfig } from './schema';

/**
 * Loads config from the first file found:
 *   1. $XDG_CONFIG_HOME/claude-status/config.json
 *   2. ~/.config/claude-status/config.json
 *   3. ~/.claude-status.json
 *   4. Defaults
 *
 * Partial config is accepted -- missing fields use defaults.
 */
export function loadConfig(): Config {
  const candidates = [
    join(getConfigDir(), 'config.json'),
    join(homedir(), '.claude-status.json'),
  ];

  for (const path of candidates) {
    if (existsSync(path)) {
      try {
        const content = readFileSync(path, 'utf-8');
        const partial = JSON.parse(content);
        return validateConfig(partial);
      } catch {
        // Corrupted config -- use defaults
        continue;
      }
    }
  }

  return getDefaultConfig();
}
