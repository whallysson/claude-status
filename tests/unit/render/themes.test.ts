import { describe, it, expect } from 'vitest';
import { getTheme, defaultTheme, minimalTheme, neonTheme, noTheme } from '../../../src/render/themes';

describe('getTheme', () => {
  it('returns default theme', () => {
    expect(getTheme('default')).toBe(defaultTheme);
  });

  it('returns minimal theme', () => {
    expect(getTheme('minimal')).toBe(minimalTheme);
  });

  it('returns neon theme', () => {
    expect(getTheme('neon')).toBe(neonTheme);
  });

  it('returns none theme', () => {
    expect(getTheme('none')).toBe(noTheme);
  });

  it('falls back to default for unknown theme', () => {
    expect(getTheme('nonexistent')).toBe(defaultTheme);
  });

  it('every theme has all required color keys', () => {
    const themes = [defaultTheme, minimalTheme, neonTheme, noTheme];
    const requiredColors = ['primary', 'success', 'warning', 'danger', 'muted', 'accent', 'info', 'text'];

    for (const theme of themes) {
      for (const color of requiredColors) {
        expect(theme.colors).toHaveProperty(color);
        const c = theme.colors[color as keyof typeof theme.colors];
        expect(c).toHaveProperty('r');
        expect(c).toHaveProperty('g');
        expect(c).toHaveProperty('b');
      }
    }
  });

  it('every theme has separator, bar, and icons', () => {
    const themes = [defaultTheme, minimalTheme, neonTheme, noTheme];
    for (const theme of themes) {
      expect(theme.separator).toBeTruthy();
      expect(theme.bar.filled).toBeTruthy();
      expect(theme.bar.empty).toBeTruthy();
      expect(theme.icons).toBeDefined();
      expect(theme.icons.context).toBeTruthy();
      expect(theme.icons.thinking).toBeTruthy();
      expect(theme.icons.reset).toBeTruthy();
    }
  });
});
