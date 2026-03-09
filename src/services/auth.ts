import { spawnSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { getPlatform } from '../utils/platform';

const TIMEOUT_MS = 2000;

/**
 * Resolves Claude Code OAuth token.
 * Hierarchy:
 *   1. Env var CLAUDE_CODE_OAUTH_TOKEN
 *   2. macOS Keychain
 *   3. Linux secret-tool
 *   4. ~/.claude/.credentials.json (last resort)
 *
 * Token is NEVER written to disk by our code.
 */
export function resolveOAuthToken(): string | null {
  // 1. Environment variable (fastest, no I/O)
  const envToken = process.env.CLAUDE_CODE_OAUTH_TOKEN;
  if (envToken && isValidToken(envToken)) return envToken;

  const platform = getPlatform();

  // 2. Keychain / Secret Store
  const keystoreToken = platform === 'darwin'
    ? readFromMacKeychain()
    : readFromSecretTool();
  if (keystoreToken && isValidToken(keystoreToken)) return keystoreToken;

  // 3. Credentials file (last resort)
  const fileToken = readFromCredentialsFile();
  if (fileToken && isValidToken(fileToken)) return fileToken;

  return null;
}

/**
 * Reads token from macOS Keychain via `security` command.
 */
function readFromMacKeychain(): string | null {
  try {
    const result = spawnSync('security', [
      'find-generic-password',
      '-s', 'Claude Code-credentials',
      '-w',
    ], {
      timeout: TIMEOUT_MS,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    if (result.status !== 0 || !result.stdout) return null;

    const raw = result.stdout.toString().trim();
    return extractTokenFromJson(raw);
  } catch {
    return null;
  }
}

/**
 * Reads token from Linux secret-tool.
 */
function readFromSecretTool(): string | null {
  try {
    const result = spawnSync('secret-tool', [
      'lookup',
      'service', 'Claude Code-credentials',
    ], {
      timeout: TIMEOUT_MS,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    if (result.status !== 0 || !result.stdout) return null;

    const raw = result.stdout.toString().trim();
    return extractTokenFromJson(raw);
  } catch {
    return null;
  }
}

/**
 * Reads token from ~/.claude/.credentials.json file.
 */
function readFromCredentialsFile(): string | null {
  try {
    const credPath = join(homedir(), '.claude', '.credentials.json');
    const content = readFileSync(credPath, 'utf-8');
    return extractTokenFromJson(content);
  } catch {
    return null;
  }
}

/**
 * Extracts accessToken from credentials JSON.
 * The JSON may have multiple formats.
 */
function extractTokenFromJson(raw: string): string | null {
  try {
    const data = JSON.parse(raw);

    // Format: { claudeAiOauth: { accessToken: "..." } }
    if (data?.claudeAiOauth?.accessToken) {
      return data.claudeAiOauth.accessToken;
    }

    // Format: { accessToken: "..." }
    if (data?.accessToken) {
      return data.accessToken;
    }

    // Format: direct string
    if (typeof data === 'string') return data;

    return null;
  } catch {
    // Raw may be the token directly (no JSON wrapper)
    if (typeof raw === 'string' && raw.length > 20) return raw;
    return null;
  }
}

/**
 * Basic token format validation.
 * Does not verify the token against the API, only checks if the format is reasonable.
 */
function isValidToken(token: string): boolean {
  // Anthropic OAuth tokens typically start with sk-ant-oat
  // but accept other formats too (may change)
  return token.length >= 20 && token.length <= 2048 && !token.includes('\n');
}
