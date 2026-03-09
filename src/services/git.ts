import { spawnSync } from 'child_process';
import type { GitInfo } from '../types';
import { sanitizePath } from '../utils/sanitize';

const GIT_TIMEOUT = 1000; // 1s max por comando git

// In-memory cache (process lives for a single invocation but may have multiple calls)
let cachedGitInfo: GitInfo | null = null;
let cachedCwd: string = '';
let lastGitCheck = 0;
let gitCacheTtl = 5000; // 5s default, can be overridden

/**
 * Sets the git cache TTL (called from config).
 */
export function setGitCacheTtl(ttl: number): void {
  gitCacheTtl = ttl;
}

/**
 * Returns git info for the given directory.
 * Uses in-memory cache with configurable TTL.
 */
export function getGitInfo(cwd: string): GitInfo | null {
  const safeCwd = sanitizePath(cwd);
  if (!safeCwd) return null;

  const now = Date.now();
  if (cachedGitInfo && cachedCwd === safeCwd && now - lastGitCheck < gitCacheTtl) {
    return cachedGitInfo;
  }

  const info = fetchGitInfo(safeCwd);
  if (info) {
    cachedGitInfo = info;
    cachedCwd = safeCwd;
    lastGitCheck = now;
  }

  return info;
}

function fetchGitInfo(cwd: string): GitInfo | null {
  // Check if it's a git repository
  const checkResult = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], {
    cwd,
    timeout: GIT_TIMEOUT,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  if (checkResult.status !== 0) return null;

  // Branch
  const branchResult = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], {
    cwd,
    timeout: GIT_TIMEOUT,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let branch: string | null = null;
  if (branchResult.status === 0 && branchResult.stdout) {
    branch = branchResult.stdout.toString().trim();
  } else {
    // Detached HEAD -- show short hash
    const hashResult = spawnSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd,
      timeout: GIT_TIMEOUT,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    if (hashResult.status === 0 && hashResult.stdout) {
      branch = hashResult.stdout.toString().trim();
    }
  }

  // Status (dirty + staged)
  const statusResult = spawnSync('git', ['status', '--porcelain'], {
    cwd,
    timeout: GIT_TIMEOUT,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let dirty = false;
  let staged = 0;
  let modified = 0;

  if (statusResult.status === 0 && statusResult.stdout) {
    const lines = statusResult.stdout.toString().trim().split('\n').filter(Boolean);
    dirty = lines.length > 0;

    for (const line of lines) {
      const indexChar = line[0];
      const workChar = line[1];
      if (indexChar && indexChar !== ' ' && indexChar !== '?') staged++;
      if (workChar && workChar !== ' ' && workChar !== '?') modified++;
    }
  }

  return { branch, dirty, staged, modified };
}

export function _resetGitCache(): void {
  cachedGitInfo = null;
  cachedCwd = '';
  lastGitCheck = 0;
}
