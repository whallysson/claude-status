# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is this

`@whallysson/claude-status` is a statusline renderer for Claude Code CLI. It reads JSON from stdin (provided by Claude Code on each UI refresh), processes it through configurable components, and outputs ANSI-colored text to stdout. Zero runtime dependencies, Node.js runtime, ~15KB bundle.

## Commands

```bash
npm run build          # Bundle src/index.ts -> dist/index.cjs (minified, Node CJS target)
npm run dev            # Run the built dist/index.cjs
npm run test           # Vitest in watch mode
npm run test:run       # Vitest single run (CI)
npm run typecheck      # tsc --noEmit
npx vitest run tests/unit/components/model.test.ts  # Run a single test file
```

## Architecture

### Pipeline (src/index.ts)

```
stdin (JSON) -> parseInput -> loadConfig -> detectColorMode -> getTheme
            -> buildComponentMap -> renderStatusLine -> stdout (ANSI text)
```

Execution is fully synchronous. The process is ephemeral -- spawned fresh on each statusline refresh by Claude Code. No external API calls are made; all data comes from stdin.

### Key layers

- **input/parser.ts** -- Defensive JSON parser with sanitization (strips control chars, ANSI escapes). Never throws. Returns `StatusLineInput | null`.
- **config/** -- Config loaded from `$XDG_CONFIG_HOME/claude-status/config.json`, `~/.claude-status.json`, or built-in defaults. Partial configs are deep-merged via `validateConfig()` in schema.ts.
- **components/** -- Each component implements the `Component` interface (`id` + `render(input, ctx) -> string | null`). Returns null to self-omit. Registry maps component IDs to instances, filtered by config `enabled` flags.
- **render/** -- `ansi.ts` handles RGB->256->16 color downgrading based on detected `ColorMode`. `layout.ts` joins component outputs with themed separators. `themes.ts` defines color palettes (default, minimal, neon, catppuccin, tokyonight, none).
- **services/git.ts** -- Single `git status --branch --porcelain=v2` call with 1.5s timeout and in-memory cache. Parses branch, dirty, staged, modified from porcelain v2 output.

### Component contract

All components in `src/components/` follow the same pattern:
```typescript
export const fooComponent: Component = {
  id: 'foo',
  render(input: StatusLineInput, ctx: RenderContext): string | null { ... }
};
```
Return `null` to hide. Use `fg()`, `fgBold()`, `dim()` from `render/ansi.ts` for coloring -- never raw ANSI codes.

### Layout system

Config defines `layout.lines[]`, each with `components[]` (IDs) and `separator`. The renderer iterates lines, resolves components from the map, joins non-null outputs, and joins lines with `\n`.

### Install mechanism

`bin/cli.cjs` (CommonJS, runs on Node.js) copies the bundle to `~/.claude/claude-status/dist/index.cjs` and patches `~/.claude/settings.json` with `statusLine: { type: "command", command: "node '.../dist/index.cjs'" }`.

## Types

All types live in `src/types.ts`. `StatusLineInput` mirrors the JSON Claude Code sends via stdin. `Config` is the full config shape. `Component`, `Theme`, `RenderContext` define the rendering contract.

## Tests

Vitest with `globals: true`. Tests mirror src structure under `tests/unit/`. Integration test in `tests/integration/statusline.test.ts`. Fixtures in `tests/fixtures/`. Shared helpers in `tests/helpers.ts`.

Components are tested by calling `render()` directly with crafted `StatusLineInput` and `RenderContext` (colorMode `'none'` strips ANSI for assertions).
