import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'fs';
import { join, resolve } from 'path';
import { homedir } from 'os';
import { spawnSync } from 'child_process';

const CLAUDE_DIR = join(homedir(), '.claude');
const INSTALL_DIR = join(CLAUDE_DIR, 'claude-status');
const SETTINGS_PATH = join(CLAUDE_DIR, 'settings.json');
const PROJECT_ROOT = resolve(import.meta.dir, '..');
const DIST_FILE = join(PROJECT_ROOT, 'dist', 'index.js');

function log(msg: string): void {
  console.log(`[claude-status] ${msg}`);
}

function error(msg: string): void {
  console.error(`[claude-status] ERROR: ${msg}`);
}

function detectRuntime(): 'bun' | 'node' {
  // Check if bun is available
  const result = spawnSync('bun', ['--version'], { stdio: 'pipe' });
  if (result.status === 0) return 'bun';

  const nodeResult = spawnSync('node', ['--version'], { stdio: 'pipe' });
  if (nodeResult.status === 0) return 'node';

  throw new Error('Neither bun nor node found in PATH');
}

function install(): void {
  log('Installing claude-status...');

  // 1. Check if bundle exists
  if (!existsSync(DIST_FILE)) {
    error(`Bundle not found at ${DIST_FILE}. Run 'bun run build' first.`);
    process.exit(1);
  }

  // 2. Create install directory
  if (!existsSync(INSTALL_DIR)) {
    mkdirSync(INSTALL_DIR, { recursive: true });
  }
  mkdirSync(join(INSTALL_DIR, 'dist'), { recursive: true });

  // 3. Copy bundle
  const destFile = join(INSTALL_DIR, 'dist', 'index.js');
  copyFileSync(DIST_FILE, destFile);
  log(`Bundle copied to ${destFile}`);

  // 4. Detect runtime
  const runtime = detectRuntime();
  log(`Using runtime: ${runtime}`);

  // 5. Atomic backup of settings.json
  if (existsSync(SETTINGS_PATH)) {
    const backupPath = `${SETTINGS_PATH}.bak.${Date.now()}`;
    copyFileSync(SETTINGS_PATH, backupPath);
    log(`Settings backup: ${backupPath}`);
  }

  // 6. Read/create settings.json
  let settings: Record<string, unknown> = {};
  if (existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
    } catch {
      error('Failed to parse settings.json. Creating new one.');
      settings = {};
    }
  }

  // 7. Inject statusLine config
  const command = runtime === 'bun'
    ? `bun run ${destFile}`
    : `node ${destFile}`;

  settings.statusLine = {
    type: 'command',
    command,
  };

  // 8. Write settings.json
  writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
  log(`Updated ${SETTINGS_PATH}`);

  // 9. Post-install verification
  const testInput = JSON.stringify({
    model: { id: 'test', display_name: 'Test' },
    cwd: process.cwd(),
    context_window: { context_window_size: 200000, used_percentage: 10 },
    cost: { total_cost_usd: 0, total_duration_ms: 0, total_api_duration_ms: 0, total_lines_added: 0, total_lines_removed: 0 },
  });

  const verify = spawnSync(runtime, ['run', destFile], {
    input: testInput,
    timeout: 5000,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  if (verify.status === 0) {
    log('Post-install verification: OK');
    log('');
    log('Installation complete! Restart Claude Code to see the new statusline.');
  } else {
    error('Post-install verification failed. The statusline may not work correctly.');
    if (verify.stderr) {
      error(verify.stderr.toString());
    }
  }
}

install();
