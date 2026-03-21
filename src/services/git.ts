import { spawnSync } from 'child_process';
import type { GitInfo } from '../types';
import { sanitizePath } from '../utils/sanitize';

const GIT_TIMEOUT = 1500;

let cachedGitInfo: GitInfo | null = null;
let cachedCwd: string = '';
let lastGitCheck = 0;
let gitCacheTtl = 5000;

export function setGitCacheTtl(ttl: number): void {
  gitCacheTtl = ttl;
}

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

/**
 * Single spawn: git status --branch --porcelain=v2
 * Porcelain v2 output:
 *   # branch.oid <hash>
 *   # branch.head <name>  (or "(detached)" for detached HEAD)
 *   1 <XY> ... <path>     (tracked changed)
 *   ? <path>              (untracked)
 */
function fetchGitInfo(cwd: string): GitInfo | null {
  const result = spawnSync('git', ['status', '--branch', '--porcelain=v2'], {
    cwd,
    timeout: GIT_TIMEOUT,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  if (result.status !== 0) return null;

  const output = result.stdout?.toString() ?? '';
  let branch: string | null = null;
  let oid: string | null = null;
  let dirty = false;
  let staged = 0;
  let modified = 0;

  for (const line of output.split('\n')) {
    if (line.startsWith('# branch.head ')) {
      const head = line.slice(14);
      branch = head === '(detached)' ? null : head;
    } else if (line.startsWith('# branch.oid ')) {
      oid = line.slice(13);
    } else if (line.startsWith('1 ') || line.startsWith('2 ')) {
      // Changed entry: "1 XY ..." or "2 XY ..." (rename)
      dirty = true;
      const xy = line.slice(2, 4);
      if (xy[0] !== '.') staged++;
      if (xy[1] !== '.') modified++;
    } else if (line.startsWith('u ')) {
      // Unmerged entry
      dirty = true;
      modified++;
    } else if (line.startsWith('? ')) {
      dirty = true;
    }
  }

  if (branch === null && oid && oid !== '(initial)') {
    branch = oid.slice(0, 7);
  }

  return { branch, dirty, staged, modified };
}

export function _resetGitCache(): void {
  cachedGitInfo = null;
  cachedCwd = '';
  lastGitCheck = 0;
}
