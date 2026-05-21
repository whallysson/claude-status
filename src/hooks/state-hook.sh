#!/bin/bash
# claude-status: writes activity state for mascot animation
# Registered as async hook for UserPromptSubmit, PreToolUse, PostToolUse, PostToolUseFailure, Stop
# Reads hook_event_name from stdin JSON, writes EVENT:TIMESTAMP to marker file
MARKER="${TMPDIR:-/tmp}/claude-status-state-$(id -u)"
read -t 1 INPUT 2>/dev/null || true
EVENT=$(printf '%s' "$INPUT" | grep -o '"hook_event_name" *: *"[^"]*"' | head -1 | cut -d'"' -f4)
[ -n "$EVENT" ] && (umask 077 && printf '%s:%s\n' "$EVENT" "$(date +%s)" > "$MARKER")
