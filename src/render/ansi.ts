import type { ColorMode, RGB } from '../types';

const ESC = '\x1b';
const RESET = `${ESC}[0m`;

/**
 * Converts RGB to ANSI 256 color code using the standard 6x6x6 cube mapping.
 */
function rgbTo256(r: number, g: number, b: number): number {
  // Check if it's a shade of gray
  if (r === g && g === b) {
    if (r < 8) return 16;
    if (r > 248) return 231;
    return Math.round((r - 8) / 247 * 24) + 232;
  }
  const ri = Math.round(r / 255 * 5);
  const gi = Math.round(g / 255 * 5);
  const bi = Math.round(b / 255 * 5);
  return 16 + 36 * ri + 6 * gi + bi;
}

/**
 * Converts RGB to nearest ANSI 16 color code.
 */
function rgbTo16(r: number, g: number, b: number): number {
  const brightness = (r + g + b) / 3;
  const intense = brightness > 128;

  const base = (() => {
    if (r > 200 && g < 100 && b < 100) return 1; // red
    if (r < 100 && g > 200 && b < 100) return 2; // green
    if (r > 200 && g > 150 && b < 100) return 3; // yellow
    if (r < 100 && g < 100 && b > 200) return 4; // blue
    if (r > 150 && g < 100 && b > 150) return 5; // magenta
    if (r < 100 && g > 150 && b > 150) return 6; // cyan
    if (brightness > 200) return 7; // white
    return 0; // black
  })();

  return intense ? base + 60 : base;
}

/**
 * Applies foreground color to text.
 */
export function fg(color: RGB, text: string, mode: ColorMode): string {
  if (mode === 'none') return text;
  const { r, g, b } = color;

  if (mode === 'truecolor') {
    return `${ESC}[38;2;${r};${g};${b}m${text}${RESET}`;
  }
  if (mode === '256') {
    return `${ESC}[38;5;${rgbTo256(r, g, b)}m${text}${RESET}`;
  }
  // 16 colors
  return `${ESC}[${30 + rgbTo16(r, g, b)}m${text}${RESET}`;
}

/**
 * Applies bold to text.
 */
export function bold(text: string, mode: ColorMode): string {
  if (mode === 'none') return text;
  return `${ESC}[1m${text}${RESET}`;
}

/**
 * Applies dim to text.
 */
export function dim(text: string, mode: ColorMode): string {
  if (mode === 'none') return text;
  return `${ESC}[2m${text}${RESET}`;
}

/**
 * Applies foreground color + bold to text.
 */
export function fgBold(color: RGB, text: string, mode: ColorMode): string {
  if (mode === 'none') return text;
  const { r, g, b } = color;

  if (mode === 'truecolor') {
    return `${ESC}[1;38;2;${r};${g};${b}m${text}${RESET}`;
  }
  if (mode === '256') {
    return `${ESC}[1;38;5;${rgbTo256(r, g, b)}m${text}${RESET}`;
  }
  return `${ESC}[1;${30 + rgbTo16(r, g, b)}m${text}${RESET}`;
}

export { RESET };
