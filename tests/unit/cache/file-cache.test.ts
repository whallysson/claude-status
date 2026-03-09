import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { FileCache } from '../../../src/cache/file-cache';
import { existsSync, mkdirSync, rmSync, readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

describe('FileCache', () => {
  let cacheDir: string;
  let cache: FileCache;

  beforeEach(() => {
    cacheDir = join(tmpdir(), `file-cache-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    cache = new FileCache({ dir: cacheDir, defaultTtl: 60_000 });
  });

  afterEach(() => {
    vi.useRealTimers();
    if (existsSync(cacheDir)) {
      rmSync(cacheDir, { recursive: true, force: true });
    }
  });

  it('returns null for a non-existent key', () => {
    const result = cache.get('missing-key');
    expect(result).toBeNull();
  });

  it('stores and retrieves a value', () => {
    cache.set('greeting', { message: 'hello' });
    const result = cache.get<{ message: string }>('greeting');
    expect(result).toEqual({ message: 'hello' });
  });

  it('stores string values correctly', () => {
    cache.set('name', 'Claude');
    expect(cache.get<string>('name')).toBe('Claude');
  });

  it('returns null after TTL expires', () => {
    vi.useFakeTimers();

    cache.set('ephemeral', 'data', 1000);
    expect(cache.get('ephemeral')).toBe('data');

    vi.advanceTimersByTime(1001);
    expect(cache.get('ephemeral')).toBeNull();
  });

  it('returns stale value after TTL expires via getStale()', () => {
    vi.useFakeTimers();

    cache.set('stale-test', { value: 42 }, 1000);

    vi.advanceTimersByTime(2000);

    // get() returns null (expired)
    expect(cache.get('stale-test')).toBeNull();
    // getStale() still returns the data
    expect(cache.getStale<{ value: number }>('stale-test')).toEqual({ value: 42 });
  });

  it('getStale() returns null for non-existent key', () => {
    expect(cache.getStale('ghost')).toBeNull();
  });

  it('isExpired() returns true for non-existent key', () => {
    expect(cache.isExpired('nope')).toBe(true);
  });

  it('isExpired() returns false for fresh entry', () => {
    cache.set('fresh', 'value', 60_000);
    expect(cache.isExpired('fresh')).toBe(false);
  });

  it('isExpired() returns true after TTL expires', () => {
    vi.useFakeTimers();

    cache.set('expiring', 'value', 500);
    expect(cache.isExpired('expiring')).toBe(false);

    vi.advanceTimersByTime(501);
    expect(cache.isExpired('expiring')).toBe(true);
  });

  it('invalidate() removes a cached entry', () => {
    cache.set('to-remove', 'bye');
    expect(cache.get('to-remove')).toBe('bye');

    cache.invalidate('to-remove');
    expect(cache.get('to-remove')).toBeNull();
  });

  it('invalidate() does not throw for non-existent key', () => {
    expect(() => cache.invalidate('imaginary')).not.toThrow();
  });

  it('writes atomically -- final file exists after set()', () => {
    cache.set('atomic-test', { data: true });

    const files = readdirSync(cacheDir);
    // Should have the final .json file, no leftover .tmp files
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    const tmpFiles = files.filter(f => f.startsWith('.tmp_'));

    expect(jsonFiles.length).toBe(1);
    expect(tmpFiles.length).toBe(0);
  });

  it('creates cache directory with correct permissions', () => {
    // Trigger directory creation
    cache.set('init', 'test');

    expect(existsSync(cacheDir)).toBe(true);

    const stat = statSync(cacheDir);
    const perms = stat.mode & 0o777;
    expect(perms).toBe(0o700);
  });

  it('creates cache directory recursively if needed', () => {
    const deepDir = join(cacheDir, 'nested', 'deep');
    const deepCache = new FileCache({ dir: deepDir, defaultTtl: 60_000 });

    deepCache.set('nested-key', 'works');
    expect(deepCache.get('nested-key')).toBe('works');
  });

  it('uses custom TTL when provided to set()', () => {
    vi.useFakeTimers();

    cache.set('custom-ttl', 'value', 2000);

    vi.advanceTimersByTime(1500);
    expect(cache.get('custom-ttl')).toBe('value');

    vi.advanceTimersByTime(600);
    expect(cache.get('custom-ttl')).toBeNull();
  });

  it('uses default TTL when not provided to set()', () => {
    vi.useFakeTimers();

    // defaultTtl = 60_000ms
    cache.set('default-ttl', 'value');

    vi.advanceTimersByTime(59_000);
    expect(cache.get('default-ttl')).toBe('value');

    vi.advanceTimersByTime(2_000);
    expect(cache.get('default-ttl')).toBeNull();
  });

  it('sanitizes keys with special characters', () => {
    cache.set('weird/key:with$chars', 'safe');
    expect(cache.get('weird/key:with$chars')).toBe('safe');
  });

  it('overwrites existing cache entry', () => {
    cache.set('overwrite', 'first');
    expect(cache.get('overwrite')).toBe('first');

    cache.set('overwrite', 'second');
    expect(cache.get('overwrite')).toBe('second');
  });
});
