#!/usr/bin/env node

const { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } = require('fs');
const { join, resolve } = require('path');
const { homedir } = require('os');
const { spawnSync } = require('child_process');

const CLAUDE_DIR = join(homedir(), '.claude');
const INSTALL_DIR = join(CLAUDE_DIR, 'claude-status');
const SETTINGS_PATH = join(CLAUDE_DIR, 'settings.json');
const DIST_FILE = resolve(__dirname, '..', 'dist', 'index.js');
const CACHE_DIR = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'claude-status');
const CONFIG_DIR = join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'claude-status');

function log(msg) {
  console.log(`[claude-status] ${msg}`);
}

function error(msg) {
  console.error(`[claude-status] ERROR: ${msg}`);
}

function detectRuntime() {
  const bun = spawnSync('bun', ['--version'], { stdio: 'pipe' });
  if (bun.status === 0) return 'bun';

  const node = spawnSync('node', ['--version'], { stdio: 'pipe' });
  if (node.status === 0) return 'node';

  throw new Error('Neither bun nor node found in PATH');
}

function install() {
  log('Installing claude-status...');

  if (!existsSync(DIST_FILE)) {
    error(`Bundle not found at ${DIST_FILE}.`);
    process.exit(1);
  }

  mkdirSync(join(INSTALL_DIR, 'dist'), { recursive: true });

  const destFile = join(INSTALL_DIR, 'dist', 'index.js');
  copyFileSync(DIST_FILE, destFile);
  log(`Bundle copied to ${destFile}`);

  const runtime = detectRuntime();
  log(`Using runtime: ${runtime}`);

  // Backup settings.json
  if (existsSync(SETTINGS_PATH)) {
    const backupPath = `${SETTINGS_PATH}.bak.${Date.now()}`;
    copyFileSync(SETTINGS_PATH, backupPath);
    log(`Settings backup: ${backupPath}`);
  }

  // Read or create settings.json
  let settings = {};
  if (existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(readFileSync(SETTINGS_PATH, 'utf-8'));
    } catch {
      settings = {};
    }
  }

  // Inject statusLine config
  const command = runtime === 'bun'
    ? `bun run ${destFile}`
    : `node ${destFile}`;

  settings.statusLine = { type: 'command', command };

  writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n');
  log(`Updated ${SETTINGS_PATH}`);

  // Post-install verification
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

// CLI entry point
const args = process.argv.slice(2);

if (args.includes('--uninstall')) {
  uninstall();
} else {
  install();
}
