import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { getMascotLines, applyMascotPrefix, MASCOT_WIDTH, STATE_MARKER } from '../../../src/components/mascot';
import { createTestContext, createTestInput } from '../../helpers';
import { writeFileSync, unlinkSync } from 'fs';

describe('getMascotLines', () => {
  const ctx = createTestContext();

  afterEach(() => {
    vi.useRealTimers();
    try { unlinkSync(STATE_MARKER); } catch { /* noop */ }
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

describe('hook-based activity detection', () => {
  const ctx = createTestContext();
  const input = createTestInput();

  beforeEach(() => {
    try { unlinkSync(STATE_MARKER); } catch { /* noop */ }
  });

  afterEach(() => {
    try { unlinkSync(STATE_MARKER); } catch { /* noop */ }
  });

  it('detects active state from PreToolUse hook event', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);

    const now = Math.floor(Date.now() / 1000);
    writeFileSync(STATE_MARKER, `PreToolUse:${now}`);

    const lines = getMascotLines(ctx, input);
    expect(lines).toHaveLength(3);
    // Active frame 0 has arms down body
    expect(lines[1]).toContain('\u2597\u259C\u2588\u2588\u2588\u2588\u2588\u259B\u2596');
  });

  it('detects active state from UserPromptSubmit', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);

    const now = Math.floor(Date.now() / 1000);
    writeFileSync(STATE_MARKER, `UserPromptSubmit:${now}`);

    const lines = getMascotLines(ctx, input);
    // Active frame 0: arms down body
    expect(lines[1]).toContain('\u2597\u259C\u2588\u2588\u2588\u2588\u2588\u259B\u2596');
  });

  it('detects idle state from Stop event', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1500); // mid-cycle, eyes open

    const now = Math.floor(Date.now() / 1000);
    writeFileSync(STATE_MARKER, `Stop:${now}`);

    const lines = getMascotLines(ctx, input);
    // Idle open eyes: top line has filled blocks
    expect(lines[0]).toContain('\u2590\u259B\u2588\u2588\u2588\u259C\u258C');
  });

  it('treats stale running event (>60s) as idle', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1500); // mid-cycle, eyes open

    const staleTimestamp = Math.floor(Date.now() / 1000) - 120;
    writeFileSync(STATE_MARKER, `PreToolUse:${staleTimestamp}`);

    const lines = getMascotLines(ctx, input);
    // Should be idle despite PreToolUse because >60s stale
    expect(lines[0]).toContain('\u2590\u259B\u2588\u2588\u2588\u259C\u258C');
  });

  it('falls back to hash heuristic when no marker file', () => {
    // No marker file exists -- should not crash, falls back gracefully
    const lines = getMascotLines(ctx, input);
    expect(lines).toHaveLength(3);
  });

  it('handles malformed marker file gracefully', () => {
    writeFileSync(STATE_MARKER, 'garbage-content');

    const lines = getMascotLines(ctx, input);
    expect(lines).toHaveLength(3);
  });

  it('handles empty marker file gracefully', () => {
    writeFileSync(STATE_MARKER, '');

    const lines = getMascotLines(ctx, input);
    expect(lines).toHaveLength(3);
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
