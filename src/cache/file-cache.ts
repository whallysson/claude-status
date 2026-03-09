import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, statSync, unlinkSync, chmodSync } from 'fs';
import { join } from 'path';
import type { CacheEntry } from '../types';

export interface CacheOptions {
  dir: string;
  defaultTtl: number; // ms
}

/**
 * Secure filesystem cache.
 * - Directory with 0700 permissions
 * - Files with 0600 permissions
 * - Atomic writes via tmp + rename
 * - Directory owner verification
 */
export class FileCache {
  private dir: string;
  private defaultTtl: number;
  private initialized = false;

  constructor(options: CacheOptions) {
    this.dir = options.dir;
    this.defaultTtl = options.defaultTtl;
  }

  private ensureDir(): void {
    if (this.initialized) return;

    if (!existsSync(this.dir)) {
      mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    } else if (typeof process.getuid === 'function') {
      // Verify directory owner (prevents symlink attacks)
      const stat = statSync(this.dir);
      if (stat.uid !== process.getuid()) {
        throw new Error(`Cache directory owner mismatch: ${this.dir}`);
      }
      // Fix permissions if needed
      if ((stat.mode & 0o777) !== 0o700) {
        chmodSync(this.dir, 0o700);
      }
    }

    this.initialized = true;
  }

  private filePath(key: string): string {
    // Sanitize key to safe filename
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
    return join(this.dir, `${safeKey}.json`);
  }

  /**
   * Reads value from cache. Returns null if missing or expired.
   */
  get<T>(key: string): T | null {
    try {
      this.ensureDir();
      const path = this.filePath(key);
      if (!existsSync(path)) return null;

      const raw = readFileSync(path, 'utf-8');
      const entry: CacheEntry<T> = JSON.parse(raw);

      const age = Date.now() - entry.timestamp;
      if (age > entry.ttl) return null;

      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Reads value from cache, returning even if expired (stale).
   * Useful as fallback when fetch fails.
   */
  getStale<T>(key: string): T | null {
    try {
      this.ensureDir();
      const path = this.filePath(key);
      if (!existsSync(path)) return null;

      const raw = readFileSync(path, 'utf-8');
      const entry: CacheEntry<T> = JSON.parse(raw);
      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Checks if the cache entry is expired.
   */
  isExpired(key: string): boolean {
    try {
      this.ensureDir();
      const path = this.filePath(key);
      if (!existsSync(path)) return true;

      const raw = readFileSync(path, 'utf-8');
      const entry: CacheEntry<unknown> = JSON.parse(raw);
      return Date.now() - entry.timestamp > entry.ttl;
    } catch {
      return true;
    }
  }

  /**
   * Writes value to cache atomically.
   * Writes to temp file then renames (prevents corruption).
   */
  set<T>(key: string, value: T, ttl?: number): void {
    try {
      this.ensureDir();

      const entry: CacheEntry<T> = {
        data: value,
        timestamp: Date.now(),
        ttl: ttl ?? this.defaultTtl,
      };

      const content = JSON.stringify(entry);
      const finalPath = this.filePath(key);

      // Atomic write: tmp -> rename
      const tmpPath = join(this.dir, `.tmp_${Date.now()}_${Math.random().toString(36).slice(2)}`);

      writeFileSync(tmpPath, content, { mode: 0o600 });
      renameSync(tmpPath, finalPath);
    } catch {
      // Silent failure -- cache is best-effort
    }
  }

  /**
   * Removes a cache entry.
   */
  invalidate(key: string): void {
    try {
      const path = this.filePath(key);
      if (existsSync(path)) {
        unlinkSync(path);
      }
    } catch {
      // Silent failure
    }
  }
}
