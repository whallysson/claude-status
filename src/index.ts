import { parseInput, readStdin } from './input/parser';
import { loadConfig } from './config/loader';
import { detectColorMode } from './render/terminal';
import { getTheme } from './render/themes';
import { buildComponentMap } from './components/registry';
import { renderStatusLine } from './render/layout';
import { applyMascotPrefix } from './components/mascot';
import { setGitCacheTtl } from './services/git';
import type { RenderContext, ColorMode } from './types';

function main(): void {
  const raw = readStdin();
  if (!raw) {
    process.stdout.write('Claude');
    return;
  }

  const input = parseInput(raw);
  if (!input) {
    process.stdout.write('Claude');
    return;
  }

  const config = loadConfig();

  const colorMode: ColorMode = config.terminal.forceColor === 'auto'
    ? detectColorMode()
    : config.terminal.forceColor;

  const theme = getTheme(config.theme);

  setGitCacheTtl(config.cache.gitTtl);

  const ctx: RenderContext = { theme, colorMode, config };

  const components = buildComponentMap(config);

  let output = renderStatusLine(config.layout.lines, components, input, ctx);

  if (config.components.mascot.enabled) {
    output = applyMascotPrefix(output, ctx, input);
  }

  process.stdout.write(output);
}

try {
  main();
} catch {
  process.stdout.write('Claude');
}
