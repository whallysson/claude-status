import { existsSync, readFileSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { getCacheDir, getConfigDir } from '../src/utils/platform';

const CLAUDE_DIR = join(homedir(), '.claude');
const INSTALL_DIR = join(CLAUDE_DIR, 'claude-status');
const SETTINGS_PATH = join(CLAUDE_DIR, 'settings.json');

function log(msg: string): void {
  console.log(`[claude-status] ${msg}`);
}

function uninstall(): void {
  log('Uninstalling claude-status...');

  // 1. Remove statusLine from settings.json
  if (existsSync(SETTINGS_PATH)) {
    try {
      const settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
      if (settings.statusLine) {
        delete settings.statusLine;
        writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
        log('Removed statusLine from settings.json');
      }
    } catch {
      log('Warning: Could not update settings.json');
    }
  }

  // 2. Remove install directory
  if (existsSync(INSTALL_DIR)) {
    rmSync(INSTALL_DIR, { recursive: true, force: true });
    log(`Removed ${INSTALL_DIR}`);
  }

  // 3. Remove cache directory
  const cacheDir = getCacheDir();
  if (existsSync(cacheDir)) {
    rmSync(cacheDir, { recursive: true, force: true });
    log(`Removed cache: ${cacheDir}`);
  }

  // 4. Remove config directory
  const configDir = getConfigDir();
  if (existsSync(configDir)) {
    rmSync(configDir, { recursive: true, force: true });
    log(`Removed config: ${configDir}`);
  }

  log('Uninstall complete. Restart Claude Code to apply changes.');
}

uninstall();
