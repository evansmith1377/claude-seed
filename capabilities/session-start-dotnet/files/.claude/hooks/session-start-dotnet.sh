#!/bin/bash
# SessionStart hook: put a Claude Code on the web session on the .NET SDK this
# project builds with, and restore it, so build and test work from the first
# command. Seeded from claude-seed (session-start-dotnet). A no-op on a
# developer's own machine.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

sdk_major="{{DOTNET_MAJOR}}"
SUDO=""
if [ "$(id -u)" != "0" ]; then SUDO="sudo"; fi

export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1

# Ubuntu's package, not dotnet-install.sh: the web sandbox's proxy blocks the
# dotnet-install CDN, and the failure looks like a network flake. Try without
# `apt-get update` first, since the image's package index is usually current.
if ! dotnet --list-sdks 2>/dev/null | grep -q "^${sdk_major}\."; then
  echo "session-start: installing .NET ${sdk_major} SDK..."
  $SUDO apt-get install -y -qq "dotnet-sdk-${sdk_major}.0" >/dev/null 2>&1 \
    || { $SUDO apt-get update -qq >/dev/null && $SUDO apt-get install -y -qq "dotnet-sdk-${sdk_major}.0" >/dev/null; }
fi

# Assert rather than trust apt's exit code. A session on the wrong SDK builds,
# warns about nothing, and differs from CI in ways nobody notices.
if ! dotnet --list-sdks 2>/dev/null | grep -q "^${sdk_major}\."; then
  echo "session-start: expected a .NET ${sdk_major} SDK, found: $(dotnet --list-sdks 2>/dev/null | tr '\n' ' ')" >&2
  exit 1
fi

# Later tool calls get the same quiet, telemetry-free CLI. Re-runs (resume,
# clear, compact) must not append duplicate lines.
env_line="export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1"
if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qsxF "$env_line" "$CLAUDE_ENV_FILE"; then
  printf '%s\n' "$env_line" >> "$CLAUDE_ENV_FILE"
fi

dotnet restore "{{SOLUTION_PATH}}" --verbosity quiet

# --- HTTPS dev certificate (ASP.NET Core only) ---------------------------------
# `--trust` on Linux writes to ~/.aspnet/dev-certs/trust, which OpenSSL reads only
# when it's on SSL_CERT_DIR. Add to the default dir rather than replacing
# SSL_CERT_FILE: that holds the sandbox proxy's CA bundle, and replacing it
# breaks all outbound TLS. Best effort; nothing above depends on it.
if dotnet dev-certs https --trust >/dev/null 2>&1 || [ -d "$HOME/.aspnet/dev-certs/trust" ]; then
  cert_line="export SSL_CERT_DIR=\"$HOME/.aspnet/dev-certs/trust:/usr/lib/ssl/certs\""
  if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qsxF "$cert_line" "$CLAUDE_ENV_FILE"; then
    printf '%s\n' "$cert_line" >> "$CLAUDE_ENV_FILE"
  fi
else
  echo "session-start: could not trust the HTTPS dev certificate; local https calls between apps will fail." >&2
fi
# --- end HTTPS dev certificate --------------------------------------------------

echo "session-start: .NET $(dotnet --version), $(basename "{{SOLUTION_PATH}}") restored."
