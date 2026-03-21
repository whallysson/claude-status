import { describe, it, expect, vi, afterEach } from 'vitest';
import { getMascotLines, applyMascotPrefix, MASCOT_WIDTH } from '../../../src/components/mascot';
import { createTestContext, createTestInput } from '../../helpers';

describe('getMascotLines', () => {
  const ctx = createTestContext();

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns exactly 3 lines', () => {
    const lines = getMascotLines(ctx, undefined, 'idle');
    expect(lines).toHaveLength(3);
  });

  it('active mode cycles frames over time', () => {
    vi.useFakeTimers();

    vi.setSystemTime(0);
    const frame1 = getMascotLines(ctx, undefined, 'active');

    vi.setSystemTime(500);
    const frame2 = getMascotLines(ctx, undefined, 'active');

    const changed = frame1[1] !== frame2[1] || frame1[2] !== frame2[2];
    expect(changed).toBe(true);
  });

  it('active mode loops back to first frame', () => {
    vi.useFakeTimers();

    vi.setSystemTime(0);
    const first = getMascotLines(ctx, undefined, 'active');

    // 4 frames * 500ms = 2000ms full cycle
    vi.setSystemTime(2000);
    const looped = getMascotLines(ctx, undefined, 'active');

    expect(looped[2]).toBe(first[2]);
  });

  it('idle mode blinks periodically', () => {
    vi.useFakeTimers();

    // Mid-cycle: eyes open (800ms < 1500 < 3000)
    vi.setSystemTime(1500);
    const open = getMascotLines(ctx, undefined, 'idle');

    // Start of cycle: eyes closed (0ms < 800ms blink window)
    vi.setSystemTime(3000);
    const blink = getMascotLines(ctx, undefined, 'idle');

    expect(open[0]).not.toBe(blink[0]);
    expect(open[1]).toBe(blink[1]);
    expect(open[2]).toBe(blink[2]);
  });
});

describe('applyMascotPrefix', () => {
  const ctx = createTestContext();
  const input = createTestInput();

  it('prepends mascot to output lines', () => {
    const result = applyMascotPrefix('L1\nL2\nL3', ctx, input);
    const lines = result.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('L1');
    expect(lines[1]).toContain('L2');
    expect(lines[2]).toContain('L3');
  });

  it('pads lines beyond mascot height with spaces', () => {
    const result = applyMascotPrefix('A\nB\nC\nD', ctx, input);
    const lines = result.split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[3]).toMatch(/^\s+D/);
  });

  it('extends to mascot height when output has fewer lines', () => {
    const result = applyMascotPrefix('Only', ctx, input);
    const lines = result.split('\n');
    expect(lines.length).toBe(3);
    expect(lines[0]).toContain('Only');
  });

  it('MASCOT_WIDTH is 9', () => {
    expect(MASCOT_WIDTH).toBe(9);
  });
});
