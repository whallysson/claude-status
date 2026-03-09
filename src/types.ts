// --- Claude Code stdin input ---

export interface StatusLineInput {
  cwd: string;
  session_id: string;
  transcript_path: string;
  model: {
    id: string;
    display_name: string;
  };
  workspace: {
    current_dir: string;
    project_dir: string;
  };
  version: string;
  output_style: {
    name: string;
  };
  cost: {
    total_cost_usd: number;
    total_duration_ms: number;
    total_api_duration_ms: number;
    total_lines_added: number;
    total_lines_removed: number;
  };
  context_window: {
    total_input_tokens: number;
    total_output_tokens: number;
    context_window_size: number;
    used_percentage: number | null;
    remaining_percentage: number | null;
    current_usage: {
      input_tokens: number;
      output_tokens: number;
      cache_creation_input_tokens: number;
      cache_read_input_tokens: number;
    } | null;
  };
  exceeds_200k_tokens: boolean;
  vim?: {
    mode: 'NORMAL' | 'INSERT';
  };
  agent?: {
    name: string;
  };
  worktree?: {
    name: string;
    path: string;
    branch?: string;
    original_cwd: string;
    original_branch?: string;
  };
}

// --- Configuration ---

export interface BarConfig {
  width: number;
  filled: string;
  empty: string;
}

export interface ThresholdConfig {
  warning: number;
  danger: number;
}

export interface RateLimitLabels {
  fiveHour: string;
  weekly: string;
  extra: string;
}

export interface ComponentsConfig {
  model: { enabled: boolean };
  context: {
    enabled: boolean;
    bar: BarConfig;
    thresholds: ThresholdConfig;
  };
  workspace: {
    enabled: boolean;
    git: { enabled: boolean; showDirty: boolean; showStaged: boolean };
  };
  session: {
    enabled: boolean;
    showCost: boolean;
    showDuration: boolean;
    showEfficiency: boolean;
  };
  thinking: { enabled: boolean };
  rateLimit: {
    enabled: boolean;
    showFiveHour: boolean;
    showWeekly: boolean;
    showExtra: boolean;
    showSonnet: boolean;
    showOpus: boolean;
    bar: Pick<BarConfig, 'width'>;
    labels: RateLimitLabels;
  };
  vimMode: { enabled: boolean };
  agent: { enabled: boolean };
  linesChanged: { enabled: boolean };
  tokens: { enabled: boolean };
  contextWarning: { enabled: boolean };
}

export interface LayoutLine {
  components: string[];
  separator: string;
}

export interface Config {
  theme: 'default' | 'minimal' | 'neon' | 'none';
  layout: {
    lines: LayoutLine[];
  };
  components: ComponentsConfig;
  cache: {
    usageTtl: number;
    gitTtl: number;
    dir: string;
  };
  terminal: {
    forceColor: 'truecolor' | '256' | '16' | 'none' | 'auto';
  };
}

// --- Rendering ---

export type ColorMode = 'truecolor' | '256' | '16' | 'none';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ThemeColors {
  primary: RGB;
  success: RGB;
  warning: RGB;
  danger: RGB;
  muted: RGB;
  accent: RGB;
  info: RGB;
  text: RGB;
}

export interface ThemeIcons {
  context: string;
  thinking: string;
  reset: string;
  warning: string;
  tokens: string;
  efficiency: string;
}

export interface Theme {
  name: string;
  colors: ThemeColors;
  separator: string;
  bar: { filled: string; empty: string };
  icons: ThemeIcons;
}

export interface RenderContext {
  theme: Theme;
  colorMode: ColorMode;
  config: Config;
}

// --- Components ---

export interface Component {
  id: string;
  render(input: StatusLineInput, ctx: RenderContext): string | null;
}

// --- Services ---

export interface UsageBucket {
  utilization: number; // Integer percentage (0-100), NOT a fraction
  resets_at: string;
}

export interface UsageResponse {
  five_hour: UsageBucket;
  seven_day: UsageBucket;
  seven_day_sonnet?: UsageBucket | null;
  seven_day_opus?: UsageBucket | null;
  extra_usage?: {
    is_enabled: boolean;
    utilization: number | null;
    used_credits: number | null;
    monthly_limit: number | null;
  };
}

export interface GitInfo {
  branch: string | null;
  dirty: boolean;
  staged: number;
  modified: number;
}

// --- Cache ---

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}
