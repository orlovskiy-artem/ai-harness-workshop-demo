#!/usr/bin/env bash
set -e

# Claude Code authenticates against OpenRouter via ANTHROPIC_AUTH_TOKEN.
# We take the key from OPENROUTER_API_KEY (supplied via --env-file .env).
export ANTHROPIC_AUTH_TOKEN="${OPENROUTER_API_KEY}"
export ANTHROPIC_API_KEY=""

if [ -z "${OPENROUTER_API_KEY}" ]; then
  echo "WARNING: OPENROUTER_API_KEY is not set. Run with: docker run --env-file .env ..." >&2
fi

exec "$@"
