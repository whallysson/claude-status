/**
 * Formats millisecond duration to readable string.
 * e.g. 45000 -> "45s", 300000 -> "5m", 7200000 -> "2h", 5400000 -> "1h30m"
 */
export function formatDuration(ms: number): string {
  if (ms <= 0) return '0s';

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h${remainingMinutes}m` : `${hours}h`;
  }
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

/**
 * Formats cost in USD.
 * e.g. 0.05 -> "$0.05", 1.234 -> "$1.23", 0 -> "$0.00"
 */
export function formatCost(usd: number): string {
  if (usd <= 0) return '$0.00';
  return `$${usd.toFixed(2)}`;
}

/**
 * Formats token count for compact display.
 * e.g. 1500 -> "1.5k", 200000 -> "200k", 500 -> "500"
 */
export function formatTokens(count: number): string {
  if (count < 1000) return String(count);
  if (count < 100_000) return `${(count / 1000).toFixed(1)}k`;
  return `${Math.round(count / 1000)}k`;
}

/**
 * Formats percentage with clamp at 0-100.
 */
export function formatPercent(value: number): string {
  const clamped = Math.max(0, Math.min(100, value));
  return `${Math.round(clamped)}%`;
}

/**
 * Formats ISO 8601 timestamp to short local time.
 * e.g. "2026-03-09T15:30:00Z" -> "3:30pm"
 */
export function formatResetTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    const h = hours % 12 || 12;
    const m = minutes > 0 ? `:${String(minutes).padStart(2, '0')}` : '';

    if (isToday) return `${h}${m}${ampm}`;

    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${h}${m}${ampm}`;
  } catch {
    return '';
  }
}
