/**
 * Sanitizes path for safe use in process spawns.
 * Removes dangerous characters that could cause injection.
 */
export function sanitizePath(path: string): string {
  // Allows: alphanumeric, /, ., -, _, ~, space
  // Removes: $, `, ;, |, &, <, >, (, ), {, }, [, ], !, #, \n, \r, \0
  return path.replace(/[^a-zA-Z0-9/.\-_ ~@]/g, '').slice(0, 4096);
}

/**
 * Sanitizes string for terminal display.
 * Removes ANSI escapes and control characters.
 */
export function sanitizeDisplay(value: string): string {
  return value
    .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .slice(0, 256);
}
