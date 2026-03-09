import type { ColorMode } from '../types';

/**
 * Detects the color mode supported by the terminal.
 * Respects NO_COLOR (https://no-color.org/) and FORCE_COLOR.
 */
export function detectColorMode(): ColorMode {
  // NO_COLOR spec: any value (including empty) disables colors
  if ('NO_COLOR' in process.env) return 'none';

  // FORCE_COLOR override
  const force = process.env.FORCE_COLOR;
  if (force !== undefined) {
    if (force === '0') return 'none';
    if (force === '1') return '16';
    if (force === '2') return '256';
    if (force === '3') return 'truecolor';
  }

  // COLORTERM=truecolor ou 24bit
  const colorterm = process.env.COLORTERM;
  if (colorterm === 'truecolor' || colorterm === '24bit') return 'truecolor';

  // TERM com 256color
  const term = process.env.TERM || '';
  if (term.includes('256color')) return '256';

  // TERM com color
  if (term.includes('color') || term.includes('xterm') || term.includes('screen')) return '16';

  // Conservative fallback
  return '16';
}
