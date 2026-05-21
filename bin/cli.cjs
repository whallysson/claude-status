#!/usr/bin/env node

const { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync, chmodSync } = require('fs');
const { join, resolve } = require('path');
const { homedir } = require('os');
const { spawnSync } = require('child_process');

const CLAUDE_DIR = join(homedir(), '.claude');
const INSTALL_DIR = join(CLAUDE_DIR, 'claude-status');
const SETTINGS_PATH = join(CLAUDE_DIR, 'settings.json');
const DIST_FILE = resolve(__dirname, '..', 'dist', 'index.cjs');
const HOOK_SRC = resolve(__dirname, '..', 'src', 'hooks', 'state-hook.sh');
const HOOK_DEST = join(INSTALL_DIR, 'hooks', 'state-hook.sh');
const CACHE_DIR = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'claude-status');
const CONFIG_DIR = join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'claude-status');

const HOOK_EVENTS = ['UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop'];
const HOOK_IDENTIFIER = 'claude-status/hooks/state-hook.sh';

function log(msg) {
  console.log(`[claude-status] ${msg}`);
}

function error(msg) {
  console.error(`[claude-status] ERROR: ${msg}`);
}

function shellQuote(value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function getStatusLineCommand(file) {
  return `node ${shellQuote(file)}`;
}

function installHooks(settings) {
  // Copy the hook script.
  mkdirSync(join(INSTALL_DIR, 'hooks'), { recursive: true });
  if (existsSync(HOOK_SRC)) {
    copyFileSync(HOOK_SRC, HOOK_DEST);
    chmodSync(HOOK_DEST, 0o755);
    log(`Hook script copied to ${HOOK_DEST}`);
  } else {
    log('Warning: Hook script not found, skipping hook installation');
    return settings;
  }

  // Register hooks in settings.json without touching existing hooks.
  if (!settings.hooks) settings.hooks = {};

  const hookEntry = {
    hooks: [{
      type: 'command',
      command: `bash ${shellQuote(HOOK_DEST)}`,
      timeout: 5,
      async: true,
    }],
  };

  for (const event of HOOK_EVENTS) {
    if (!Array.isArray(settings.hooks[event])) {
      settings.hooks[event] = [];
    }

    // Skip events that already have the hook registered.
    const alreadyInstalled = settings.hooks[event].some((entry) =>
      entry.hooks?.some((h) => h.command?.includes(HOOK_IDENTIFIER))
    );
    if (alreadyInstalled) continue;

    settings.hooks[event].push(hookEntry);
  }

  log(`Hooks registered for: ${HOOK_EVENTS.join(', ')}`);
  return settings;
}

function removeHooks(settings) {
  if (!settings.hooks) return settings;

  for (const event of Object.keys(settings.hooks)) {
    if (!Array.isArray(settings.hooks[event])) continue;

    settings.hooks[event] = settings.hooks[event].filter((entry) =>
      !entry.hooks?.some((h) => h.command?.includes(HOOK_IDENTIFIER))
    );

    // Remove empty arrays.
    if (settings.hooks[event].length === 0) {
      delete settings.hooks[event];
    }
  }

  // Remove the hooks object when it becomes empty.
  if (Object.keys(settings.hooks).length === 0) {
    delete settings.hooks;
  }

  log('Hooks removed from settings.json');
  return settings;
}

function install() {
  log('Installing claude-status...');

  if (!existsSync(DIST_FILE)) {
    error(`Bundle not found at ${DIST_FILE}.`);
    process.exit(1);
  }

  mkdirSync(join(INSTALL_DIR, 'dist'), { recursive: true });

  const destFile = join(INSTALL_DIR, 'dist', 'index.cjs');
  copyFileSync(DIST_FILE, destFile);
  log(`Bundle copied to ${destFile}`);

  log('Using runtime: node');

  // Back up settings.json.
  if (existsSync(SETTINGS_PATH)) {
    const backupPath = `${SETTINGS_PATH}.bak.${Date.now()}`;
    copyFileSync(SETTINGS_PATH, backupPath);
    log(`Settings backup: ${backupPath}`);
  }

  // Read or create settings.json.
  let settings = {};
  if (existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
    } catch {
      settings = {};
    }
  }

  // Inject statusLine config.
  settings.statusLine = { type: 'command', command: getStatusLineCommand(destFile) };

  // Install activity detection hooks for the mascot.
  settings = installHooks(settings);

  writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
  log(`Updated ${SETTINGS_PATH}`);

  // Post-install verification.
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
    log('Verification: OK');
    log('');
    log('Installation complete! Restart Claude Code to see the statusline.');
  } else {
    error('Verification failed. The statusline may not work correctly.');
    if (verify.stderr) error(verify.stderr.toString());
  }
}

function uninstall() {
  log('Uninstalling claude-status...');

  if (existsSync(SETTINGS_PATH)) {
    try {
      let settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
      if (settings.statusLine) {
        delete settings.statusLine;
      }
      settings = removeHooks(settings);
      writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
      log('Removed statusLine and hooks from settings.json');
    } catch {
      log('Warning: Could not update settings.json');
    }
  }

  if (existsSync(INSTALL_DIR)) {
    rmSync(INSTALL_DIR, { recursive: true, force: true });
    log(`Removed ${INSTALL_DIR}`);
  }

  if (existsSync(CACHE_DIR)) {
    rmSync(CACHE_DIR, { recursive: true, force: true });
    log(`Removed cache: ${CACHE_DIR}`);
  }

  if (existsSync(CONFIG_DIR)) {
    rmSync(CONFIG_DIR, { recursive: true, force: true });
    log(`Removed config: ${CONFIG_DIR}`);
  }

  log('Uninstall complete. Restart Claude Code to apply changes.');
}

// CLI entry point.
const args = process.argv.slice(2);

if (args.includes('--uninstall')) {
  uninstall();
} else {
  install();
}
