import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getDefaultConfig } from '../../../src/config/defaults';

// Mock fs and platform utilities before importing the module under test
vi.mock('fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('fs')>();
  return {
    ...actual,
    existsSync: vi.fn(() => false),
    readFileSync: vi.fn(() => ''),
  };
});

vi.mock('../../../src/utils/platform', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../src/utils/platform')>();
  return {
    ...actual,
    getConfigDir: vi.fn(() => '/mock/config/dir'),
  };
});

import { loadConfig } from '../../../src/config/loader';
import { existsSync, readFileSync } from 'fs';

describe('loadConfig', () => {
  beforeEach(() => {
    vi.mocked(existsSync).mockReturnValue(false);
    vi.mocked(readFileSync).mockReturnValue('');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns defaults when no config file exists', () => {
    const result = loadConfig();
    expect(result).toEqual(getDefaultConfig());
  });

  it('reads config from first path found', () => {
    const customConfig = { theme: 'minimal' };

    vi.mocked(existsSync).mockImplementation((path) => {
      return String(path).includes('config.json');
    });
    vi.mocked(readFileSync).mockReturnValue(JSON.stringify(customConfig));

    const result = loadConfig();
    expect(result.theme).toBe('minimal');
    // Rest merged with defaults
    expect(result.components).toEqual(getDefaultConfig().components);
  });

  it('returns defaults when config JSON is invalid', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue('{ broken json !!!');

    const result = loadConfig();
    expect(result).toEqual(getDefaultConfig());
  });

  it('merges partial config with defaults', () => {
    const partial = {
      components: { model: { enabled: false } },
    };

    vi.mocked(existsSync).mockImplementation((path) => {
      return String(path).includes('.claude-status.json');
    });
    vi.mocked(readFileSync).mockReturnValue(JSON.stringify(partial));

    const result = loadConfig();
    expect(result.components.model.enabled).toBe(false);
    expect(result.components.context.enabled).toBe(true);
  });

  it('falls through to next candidate if first read fails', () => {
    let callCount = 0;

    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Permission denied');
      }
      return JSON.stringify({ theme: 'neon' });
    });

    const result = loadConfig();
    expect(result.theme).toBe('neon');
  });
});
