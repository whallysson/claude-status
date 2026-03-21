import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detectColorMode } from '../../../src/render/terminal';

describe('detectColorMode', () => {
  const savedEnv: Record<string, string | undefined> = {};
  const envKeys = ['NO_COLOR', 'FORCE_COLOR', 'COLORTERM', 'TERM'];

  beforeEach(() => {
    for (const key of envKeys) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of envKeys) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  });

  it('returns none when NO_COLOR is present', () => {
    process.env.NO_COLOR = '';
    expect(detectColorMode()).toBe('none');
  });

  it('returns none when NO_COLOR has a value', () => {
    process.env.NO_COLOR = '1';
    expect(detectColorMode()).toBe('none');
  });

  it('returns none when FORCE_COLOR=0', () => {
    process.env.FORCE_COLOR = '0';
    expect(detectColorMode()).toBe('none');
  });

  it('returns 16 when FORCE_COLOR=1', () => {
    process.env.FORCE_COLOR = '1';
    expect(detectColorMode()).toBe('16');
  });

  it('returns 256 when FORCE_COLOR=2', () => {
    process.env.FORCE_COLOR = '2';
    expect(detectColorMode()).toBe('256');
  });

  it('returns truecolor when FORCE_COLOR=3', () => {
    process.env.FORCE_COLOR = '3';
    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns truecolor when COLORTERM=truecolor', () => {
    process.env.COLORTERM = 'truecolor';
    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns truecolor when COLORTERM=24bit', () => {
    process.env.COLORTERM = '24bit';
    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns 256 when TERM=xterm-256color', () => {
    process.env.TERM = 'xterm-256color';
    expect(detectColorMode()).toBe('256');
  });

  it('returns 16 when TERM=xterm', () => {
    process.env.TERM = 'xterm';
    expect(detectColorMode()).toBe('16');
  });

  it('returns 16 when TERM=screen', () => {
    process.env.TERM = 'screen';
    expect(detectColorMode()).toBe('16');
  });

  it('NO_COLOR takes priority over FORCE_COLOR', () => {
    process.env.NO_COLOR = '';
    process.env.FORCE_COLOR = '3';
    expect(detectColorMode()).toBe('none');
  });

  it('FORCE_COLOR takes priority over COLORTERM', () => {
    process.env.FORCE_COLOR = '1';
    process.env.COLORTERM = 'truecolor';
    expect(detectColorMode()).toBe('16');
  });

  it('returns 16 as fallback when no env vars are set', () => {
    process.env.TERM = '';
    expect(detectColorMode()).toBe('16');
  });
});
