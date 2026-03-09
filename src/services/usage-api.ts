import type { UsageResponse } from '../types';
import { FileCache } from '../cache/file-cache';
import { resolveOAuthToken } from './auth';
import { getCacheDir } from '../utils/platform';

const API_URL = 'https://api.anthropic.com/api/oauth/usage';
const API_TIMEOUT = 3000; // 3s
const CACHE_KEY = 'usage';

let cache: FileCache | null = null;

function getCache(cacheDir?: string): FileCache {
  if (!cache) {
    cache = new FileCache({
      dir: cacheDir || getCacheDir(),
      defaultTtl: 60_000, // 60s
    });
  }
  return cache;
}

/**
 * Fetches usage data from the Anthropic API.
 * Strategy:
 *   1. Return cache if valid (TTL 60s)
 *   2. If cache expired, fetch with 3s timeout
 *   3. If fetch fails, return stale cache as fallback
 *   4. If no cache at all, return null (component omits itself)
 */
export async function fetchUsage(cacheTtl?: number, cacheDir?: string): Promise<UsageResponse | null> {
  const fileCache = getCache(cacheDir);

  // 1. Valid cache
  const cached = fileCache.get<UsageResponse>(CACHE_KEY);
  if (cached) return cached;

  // 2. Need token to fetch
  const token = resolveOAuthToken();
  if (!token) return fileCache.getStale<UsageResponse>(CACHE_KEY);

  // 3. Fetch com timeout
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT);

    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'anthropic-beta': 'oauth-2025-04-20',
        'User-Agent': 'claude-status/0.1.0',
      },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return fileCache.getStale<UsageResponse>(CACHE_KEY);
    }

    const data = await response.json() as UsageResponse;

    // Validate minimum structure
    if (!data?.five_hour || !data?.seven_day) {
      return fileCache.getStale<UsageResponse>(CACHE_KEY);
    }

    // Save to cache
    fileCache.set(CACHE_KEY, data, cacheTtl);
    return data;
  } catch {
    // Fallback to stale cache
    return fileCache.getStale<UsageResponse>(CACHE_KEY);
  }
}

export function _resetUsageCache(): void {
  cache = null;
}
