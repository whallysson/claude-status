import { parseInput, readStdin } from './input/parser';
import { loadConfig } from './config/loader';
import { detectColorMode } from './render/terminal';
import { getTheme } from './render/themes';
import { buildComponentMap } from './components/registry';
import { renderStatusLine } from './render/layout';
import { setUsageData } from './components/rate-limit';
import { fetchUsage } from './services/usage-api';
import { setGitCacheTtl } from './services/git';
import type { RenderContext, ColorMode } from './types';

async function main(): Promise<void> {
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

  if (config.components.rateLimit.enabled) {
    const usage = await fetchUsage(config.cache.usageTtl, config.cache.dir);
    setUsageData(usage);
  }

  const ctx: RenderContext = { theme, colorMode, config };

  const components = buildComponentMap(config);

  const output = renderStatusLine(config.layout.lines, components, input, ctx);

  process.stdout.write(output);
}

main().catch(() => {
  process.stdout.write('Claude');
});
