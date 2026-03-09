import type { Theme, RGB, ThemeIcons } from '../types';

const rgb = (r: number, g: number, b: number): RGB => ({ r, g, b });

const defaultIcons: ThemeIcons = {
  context: '\u270D\uFE0F',    // ✍️
  thinking: '\u25D0',         // ◐
  reset: '\u21BB',            // ↻
  warning: '\u26A0',          // ⚠
  tokens: '\u27E0',           // ⟠
  efficiency: '\u26A1',       // ⚡
};

const textIcons: ThemeIcons = {
  context: 'ctx',
  thinking: '*',
  reset: '~',
  warning: '!',
  tokens: 'tok',
  efficiency: 'eff',
};

export const defaultTheme: Theme = {
  name: 'default',
  colors: {
    primary: rgb(75, 155, 255),
    success: rgb(60, 190, 100),
    warning: rgb(255, 185, 95),
    danger: rgb(255, 90, 90),
    muted: rgb(135, 138, 155),
    accent: rgb(72, 210, 195),
    info: rgb(195, 150, 255),
    text: rgb(215, 218, 228),
  },
  separator: ' \u2502 ',
  bar: { filled: '\u25CF', empty: '\u25CB' },
  icons: defaultIcons,
};

export const minimalTheme: Theme = {
  name: 'minimal',
  colors: {
    primary: rgb(180, 180, 180),
    success: rgb(150, 200, 150),
    warning: rgb(220, 180, 100),
    danger: rgb(220, 100, 100),
    muted: rgb(100, 100, 100),
    accent: rgb(150, 180, 190),
    info: rgb(170, 150, 200),
    text: rgb(200, 200, 200),
  },
  separator: ' | ',
  bar: { filled: '#', empty: '-' },
  icons: textIcons,
};

export const neonTheme: Theme = {
  name: 'neon',
  colors: {
    primary: rgb(0, 255, 255),
    success: rgb(0, 255, 128),
    warning: rgb(255, 200, 0),
    danger: rgb(255, 0, 80),
    muted: rgb(80, 80, 120),
    accent: rgb(255, 0, 255),
    info: rgb(128, 0, 255),
    text: rgb(240, 240, 255),
  },
  separator: ' \u2503 ',
  bar: { filled: '\u2588', empty: '\u2591' },
  icons: defaultIcons,
};

export const noTheme: Theme = {
  name: 'none',
  colors: {
    primary: rgb(255, 255, 255),
    success: rgb(255, 255, 255),
    warning: rgb(255, 255, 255),
    danger: rgb(255, 255, 255),
    muted: rgb(255, 255, 255),
    accent: rgb(255, 255, 255),
    info: rgb(255, 255, 255),
    text: rgb(255, 255, 255),
  },
  separator: ' | ',
  bar: { filled: '#', empty: '-' },
  icons: textIcons,
};

export const catppuccinTheme: Theme = {
  name: 'catppuccin',
  colors: {
    primary: rgb(137, 180, 250),
    success: rgb(166, 227, 161),
    warning: rgb(249, 226, 175),
    danger: rgb(243, 139, 168),
    muted: rgb(147, 153, 178),
    accent: rgb(148, 226, 213),
    info: rgb(203, 166, 247),
    text: rgb(205, 214, 244),
  },
  separator: ' \u2502 ',
  bar: { filled: '\u25CF', empty: '\u25CB' },
  icons: defaultIcons,
};

export const tokyonightTheme: Theme = {
  name: 'tokyonight',
  colors: {
    primary: rgb(122, 162, 247),
    success: rgb(115, 218, 142),
    warning: rgb(224, 175, 104),
    danger: rgb(247, 118, 142),
    muted: rgb(145, 150, 170),
    accent: rgb(125, 207, 207),
    info: rgb(187, 154, 247),
    text: rgb(192, 202, 227),
  },
  separator: ' \u2502 ',
  bar: { filled: '\u25CF', empty: '\u25CB' },
  icons: defaultIcons,
};

const themes: Record<string, Theme> = {
  default: defaultTheme,
  catppuccin: catppuccinTheme,
  tokyonight: tokyonightTheme,
  minimal: minimalTheme,
  neon: neonTheme,
  none: noTheme,
};

export function getTheme(name: string): Theme {
  return themes[name] || defaultTheme;
}
