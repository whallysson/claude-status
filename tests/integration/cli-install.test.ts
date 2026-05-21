import { spawnSync } from 'child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { describe, expect, it } from 'vitest';

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

describe('cli installer', () => {
  it('verifies successfully with Node without calling Bun and with paths containing spaces', () => {
    const tempRoots: string[] = [];
    const makeTempDir = (prefix: string): string => {
      const dir = mkdtempSync(join(tmpdir(), prefix));
      tempRoots.push(dir);
      return dir;
    };

    try {
      const projectDir = makeTempDir('claude status project-');
      const homeDir = makeTempDir('claude status home-');
      const binDir = makeTempDir('claude status bin-');

      mkdirSync(join(projectDir, 'bin'), { recursive: true });
      mkdirSync(join(projectDir, 'dist'), { recursive: true });
      mkdirSync(join(projectDir, 'src', 'hooks'), { recursive: true });

      cpSync(join(process.cwd(), 'bin', 'cli.cjs'), join(projectDir, 'bin', 'cli.cjs'));
      writeFileSync(
        join(projectDir, 'dist', 'index.cjs'),
        [
          "let input = '';",
          "process.stdin.setEncoding('utf8');",
          "process.stdin.on('data', chunk => { input += chunk; });",
          "process.stdin.on('end', () => { JSON.parse(input); process.stdout.write('ok'); });",
        ].join('\n'),
      );
      writeFileSync(join(projectDir, 'src', 'hooks', 'state-hook.sh'), '#!/bin/sh\nexit 0\n');

      const bunMarker = join(homeDir, 'bun-called');
      const fakeBun = join(binDir, 'bun');
      writeFileSync(fakeBun, '#!/bin/sh\nprintf called > "$BUN_CALLED_MARKER"\nexit 127\n');
      chmodSync(fakeBun, 0o755);

      const result = spawnSync(process.execPath, [join(projectDir, 'bin', 'cli.cjs')], {
        cwd: projectDir,
        env: {
          ...process.env,
          HOME: homeDir,
          BUN_CALLED_MARKER: bunMarker,
          PATH: `${binDir}:${dirname(process.execPath)}:/usr/bin:/bin`,
          XDG_CACHE_HOME: join(homeDir, '.cache'),
          XDG_CONFIG_HOME: join(homeDir, '.config'),
        },
        encoding: 'utf-8',
      });

      expect(result.status).toBe(0);
      expect(result.stdout).toContain('Using runtime: node');
      expect(result.stdout).toContain('Verification: OK');
      expect(result.stderr).not.toContain('Cannot find module');
      expect(result.stderr).not.toContain('Verification failed');
      expect(() => readFileSync(bunMarker, 'utf-8')).toThrow();

      const settings = JSON.parse(readFileSync(join(homeDir, '.claude', 'settings.json'), 'utf-8'));
      const installedFile = join(homeDir, '.claude', 'claude-status', 'dist', 'index.cjs');
      const installedHook = join(homeDir, '.claude', 'claude-status', 'hooks', 'state-hook.sh');

      expect(settings.statusLine.command).toBe(`node ${shellQuote(installedFile)}`);
      expect(settings.statusLine.command).not.toContain('node run');
      expect(settings.hooks.UserPromptSubmit[0].hooks[0].command).toBe(`bash ${shellQuote(installedHook)}`);
    } finally {
      for (const dir of tempRoots.reverse()) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });
});
