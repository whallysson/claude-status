import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, chmodSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { homedir } from 'os';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const CLAUDE_DIR = join(homedir(), '.claude');
const INSTALL_DIR = join(CLAUDE_DIR, 'claude-status');
const SETTINGS_PATH = join(CLAUDE_DIR, 'settings.json');
const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_FILE = join(PROJECT_ROOT, 'dist', 'index.cjs');
const HOOK_SRC = join(PROJECT_ROOT, 'src', 'hooks', 'state-hook.sh');
const HOOK_DEST = join(INSTALL_DIR, 'hooks', 'state-hook.sh');
const HOOK_EVENTS = ['UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop'];
const HOOK_IDENTIFIER = 'claude-status/hooks/state-hook.sh';

function log(msg: string): void {
  console.log(`[claude-status] ${msg}`);
}

function error(msg: string): void {
  console.error(`[claude-status] ERROR: ${msg}`);
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function getStatusLineCommand(file: string): string {
  return `node ${shellQuote(file)}`;
}

function installHooks(settings: Record<string, unknown>): Record<string, unknown> {
  mkdirSync(join(INSTALL_DIR, 'hooks'), { recursive: true });
  if (existsSync(HOOK_SRC)) {
    copyFileSync(HOOK_SRC, HOOK_DEST);
    chmodSync(HOOK_DEST, 0o755);
    log(`Hook script copied to ${HOOK_DEST}`);
  } else {
    log('Warning: Hook script not found, skipping hook installation');
    return settings;
  }

  const hooks = (settings.hooks ?? {}) as Record<string, unknown[]>;

  const hookEntry = {
    hooks: [{
      type: 'command',
      command: `bash ${shellQuote(HOOK_DEST)}`,
      timeout: 5,
      async: true,
    }],
  };

  for (const event of HOOK_EVENTS) {
    if (!Array.isArray(hooks[event])) {
      hooks[event] = [];
    }
    const alreadyInstalled = hooks[event].some((entry: any) =>
      entry.hooks?.some((h: any) => h.command?.includes(HOOK_IDENTIFIER))
    );
    if (alreadyInstalled) continue;
    hooks[event].push(hookEntry);
  }

  settings.hooks = hooks;
  log(`Hooks registered for: ${HOOK_EVENTS.join(', ')}`);
  return settings;
}

function install(): void {
  log('Installing claude-status...');

  // 1. Check if the bundle exists.
  if (!existsSync(DIST_FILE)) {
    error(`Bundle not found at ${DIST_FILE}. Run your package manager's build script first.`);
    process.exit(1);
  }

  // 2. Create the install directory.
  if (!existsSync(INSTALL_DIR)) {
    mkdirSync(INSTALL_DIR, { recursive: true });
  }
  mkdirSync(join(INSTALL_DIR, 'dist'), { recursive: true });

  // 3. Copy the bundle.
  const destFile = join(INSTALL_DIR, 'dist', 'index.cjs');
  copyFileSync(DIST_FILE, destFile);
  log(`Bundle copied to ${destFile}`);

  // 4. Use Node as the published runtime.
  log('Using runtime: node');

  // 5. Back up settings.json.
  if (existsSync(SETTINGS_PATH)) {
    const backupPath = `${SETTINGS_PATH}.bak.${Date.now()}`;
    copyFileSync(SETTINGS_PATH, backupPath);
    log(`Settings backup: ${backupPath}`);
  }

  // 6. Read or create settings.json.
  let settings: Record<string, unknown> = {};
  if (existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
    } catch {
      error('Failed to parse settings.json. Creating new one.');
      settings = {};
    }
  }

  // 7. Inject statusLine config.
  settings.statusLine = {
    type: 'command',
    command: getStatusLineCommand(destFile),
  };

  // 8. Install activity detection hooks for the mascot.
  settings = installHooks(settings);

  // 9. Write settings.json.
  writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
  log(`Updated ${SETTINGS_PATH}`);

  // 10. Post-install verification.
  const testInput = JSON.stringify({
    model: { id: 'test', display_name: 'Test' },
    cwd: process.cwd(),
    context_window: { context_window_size: 200000, used_percentage: 10 },
    cost: { total_cost_usd: 0, total_duration_ms: 0, total_api_duration_ms: 0, total_lines_added: 0, total_lines_removed: 0 },
  });

  const verify = spawnSync('node', [destFile], {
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
