import { describe, it, expect, vi, afterEach } from 'vitest';
import { detectColorMode } from '../../../src/render/terminal';

describe('detectColorMode', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns none when NO_COLOR is present', () => {
    vi.stubEnv('NO_COLOR', '');
    // Clean other vars to avoid interference
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('none');
  });

  it('returns none when NO_COLOR has a value', () => {
    vi.stubEnv('NO_COLOR', '1');
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('none');
  });

  it('returns none when FORCE_COLOR=0', () => {
    vi.stubEnv('FORCE_COLOR', '0');
    delete process.env.NO_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('none');
  });

  it('returns 16 when FORCE_COLOR=1', () => {
    vi.stubEnv('FORCE_COLOR', '1');
    delete process.env.NO_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('16');
  });

  it('returns 256 when FORCE_COLOR=2', () => {
    vi.stubEnv('FORCE_COLOR', '2');
    delete process.env.NO_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('256');
  });

  it('returns truecolor when FORCE_COLOR=3', () => {
    vi.stubEnv('FORCE_COLOR', '3');
    delete process.env.NO_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns truecolor when COLORTERM=truecolor', () => {
    vi.stubEnv('COLORTERM', 'truecolor');
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns truecolor when COLORTERM=24bit', () => {
    vi.stubEnv('COLORTERM', '24bit');
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('truecolor');
  });

  it('returns 256 when TERM=xterm-256color', () => {
    vi.stubEnv('TERM', 'xterm-256color');
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;

    expect(detectColorMode()).toBe('256');
  });

  it('returns 16 when TERM=xterm', () => {
    vi.stubEnv('TERM', 'xterm');
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;

    expect(detectColorMode()).toBe('16');
  });

  it('returns 16 when TERM=screen', () => {
    vi.stubEnv('TERM', 'screen');
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;

    expect(detectColorMode()).toBe('16');
  });

  it('NO_COLOR takes priority over FORCE_COLOR', () => {
    vi.stubEnv('NO_COLOR', '');
    vi.stubEnv('FORCE_COLOR', '3');
    delete process.env.COLORTERM;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('none');
  });

  it('FORCE_COLOR takes priority over COLORTERM', () => {
    vi.stubEnv('FORCE_COLOR', '1');
    vi.stubEnv('COLORTERM', 'truecolor');
    delete process.env.NO_COLOR;
    delete process.env.TERM;

    expect(detectColorMode()).toBe('16');
  });

  it('returns 16 as fallback when no env vars are set', () => {
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.COLORTERM;
    vi.stubEnv('TERM', '');

    expect(detectColorMode()).toBe('16');
  });
});
