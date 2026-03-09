import { describe, it, expect } from 'vitest';
import { progressBar, renderLine } from '../../../src/render/layout';
import { createTestInput, createTestContext } from '../../helpers';
import type { Component, LayoutLine } from '../../../src/types';

// Identity function -- no color transformation
const identity = (text: string) => text;

describe('progressBar', () => {
  it('renders all empty chars at 0%', () => {
    const result = progressBar(0, 10, '#', '-', identity, identity);
    expect(result).toBe('----------');
  });

  it('renders all filled chars at 100%', () => {
    const result = progressBar(100, 10, '#', '-', identity, identity);
    expect(result).toBe('##########');
  });

  it('renders half filled at 50%', () => {
    const result = progressBar(50, 10, '#', '-', identity, identity);
    expect(result).toBe('#####-----');
  });

  it('clamps values above 100%', () => {
    const result = progressBar(200, 10, '#', '-', identity, identity);
    expect(result).toBe('##########');
  });

  it('clamps negative values to 0%', () => {
    const result = progressBar(-50, 10, '#', '-', identity, identity);
    expect(result).toBe('----------');
  });

  it('handles width of 1', () => {
    expect(progressBar(100, 1, '#', '-', identity, identity)).toBe('#');
    expect(progressBar(0, 1, '#', '-', identity, identity)).toBe('-');
  });

  it('handles fractional percentages with rounding', () => {
    // 25% of 10 = 2.5 -> rounds to 3
    const result = progressBar(25, 10, '#', '-', identity, identity);
    expect(result).toBe('###-------');
  });

  it('applies color functions to filled and empty parts', () => {
    const colorFilled = (t: string) => `[F:${t}]`;
    const colorEmpty = (t: string) => `[E:${t}]`;

    const result = progressBar(50, 4, '#', '.', colorFilled, colorEmpty);
    expect(result).toBe('[F:##][E:..]');
  });
});

describe('renderLine', () => {
  function makeComponent(id: string, output: string | null): Component {
    return {
      id,
      render: () => output,
    };
  }

  it('renders all components joined by separator', () => {
    const components = new Map<string, Component>([
      ['a', makeComponent('a', 'Alpha')],
      ['b', makeComponent('b', 'Beta')],
    ]);

    const line: LayoutLine = { components: ['a', 'b'], separator: ' | ' };
    const ctx = createTestContext();
    const input = createTestInput();

    const result = renderLine(line, components, input, ctx);
    // colorMode 'none' => dim() returns text as-is
    expect(result).toBe('Alpha | Beta');
  });

  it('omits components that return null', () => {
    const components = new Map<string, Component>([
      ['a', makeComponent('a', 'Alpha')],
      ['b', makeComponent('b', null)],
      ['c', makeComponent('c', 'Gamma')],
    ]);

    const line: LayoutLine = { components: ['a', 'b', 'c'], separator: ' | ' };
    const result = renderLine(line, components, createTestInput(), createTestContext());

    expect(result).toBe('Alpha | Gamma');
  });

  it('returns null if all components return null', () => {
    const components = new Map<string, Component>([
      ['a', makeComponent('a', null)],
      ['b', makeComponent('b', null)],
    ]);

    const line: LayoutLine = { components: ['a', 'b'], separator: ' | ' };
    const result = renderLine(line, components, createTestInput(), createTestContext());

    expect(result).toBeNull();
  });

  it('skips unknown component IDs gracefully', () => {
    const components = new Map<string, Component>([
      ['a', makeComponent('a', 'Alpha')],
    ]);

    const line: LayoutLine = { components: ['a', 'unknown', 'missing'], separator: ' | ' };
    const result = renderLine(line, components, createTestInput(), createTestContext());

    expect(result).toBe('Alpha');
  });

  it('returns null for empty components list', () => {
    const components = new Map<string, Component>();
    const line: LayoutLine = { components: [], separator: ' | ' };
    const result = renderLine(line, components, createTestInput(), createTestContext());

    expect(result).toBeNull();
  });

  it('renders single component without separator artifacts', () => {
    const components = new Map<string, Component>([
      ['solo', makeComponent('solo', 'Only')],
    ]);

    const line: LayoutLine = { components: ['solo'], separator: ' | ' };
    const result = renderLine(line, components, createTestInput(), createTestContext());

    expect(result).toBe('Only');
  });
});
