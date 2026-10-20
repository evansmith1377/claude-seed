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
solution="{{SOLUTION_PATH}}"
SUDO=""
if [ "$(id -u)" != "0" ]; then SUDO="sudo"; fi

env_line="export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1"
eval "$env_line"
# Later tool calls see what this hook exported. Re-runs (resume, clear,
# compact) must not append duplicate lines.
persist() {
  if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qsxF "$1" "$CLAUDE_ENV_FILE"; then
    printf '%s\n' "$1" >> "$CLAUDE_ENV_FILE"
  fi
}
persist "$env_line"

sdks="$(dotnet --list-sdks 2>/dev/null || true)"
if ! grep -q "^${sdk_major}\." <<<"$sdks"; then
  # Ubuntu's package, not dotnet-install.sh: the web sandbox's proxy blocks the
  # dotnet-install CDN, and the failure looks like a network flake. Skip
  # `apt-get update` first, since the image's package index is usually current.
  pkg="dotnet-sdk-${sdk_major}.0"
  echo "session-start: installing $pkg..."
  $SUDO apt-get install -y -qq "$pkg" >/dev/null 2>&1 \
    || { $SUDO apt-get update -qq >/dev/null && $SUDO apt-get install -y -qq "$pkg" >/dev/null; }
  sdks="$(dotnet --list-sdks 2>/dev/null || true)"
fi
# Assert rather than trust apt's exit code. A session on the wrong SDK builds,
# warns about nothing, and differs from CI in ways nobody notices.
if ! grep -q "^${sdk_major}\." <<<"$sdks"; then
  echo "session-start: expected a .NET ${sdk_major} SDK, found: ${sdks//$'\n'/ }" >&2
  exit 1
fi

# Restore only when project files, package sources or the SDK changed since the
# last restore that succeeded, working tree included. A build still restores
# on its own if obj/ was cleaned.
stamp="$(git rev-parse --git-dir)/session-start-dotnet.stamp" # .git is a file in worktrees
want="$sdks $(git ls-files -co --exclude-standard -z -- '*.csproj' '*.fsproj' '*.props' '*.targets' \
  '*packages.lock.json' global.json ':(icase)*nuget.config' | xargs -0 cat | sha256sum)"
if [ ! -f "$stamp" ] || [ "$(<"$stamp")" != "$want" ]; then
  dotnet restore "$solution" --verbosity quiet
  printf '%s' "$want" > "$stamp"
fi

# --- HTTPS dev certificate (ASP.NET Core only) ---------------------------------
# `--trust` on Linux writes to ~/.aspnet/dev-certs/trust, which OpenSSL reads only
# when it's on SSL_CERT_DIR. Add to the default dir rather than replacing
# SSL_CERT_FILE: that holds the sandbox proxy's CA bundle, and replacing it
# breaks all outbound TLS. Best effort; nothing above depends on it.
# --trust runs every time: a leftover directory doesn't prove a current cert.
trust_dir="$HOME/.aspnet/dev-certs/trust"
if dotnet dev-certs https --trust >/dev/null 2>&1; then
  case ":${SSL_CERT_DIR:-}:" in
    *":$trust_dir:"*) ;;
    *) persist "export SSL_CERT_DIR=\"$trust_dir:${SSL_CERT_DIR:-/usr/lib/ssl/certs}\"" ;;
  esac
else
  echo "session-start: could not trust the HTTPS dev certificate; local https calls between apps will fail." >&2
fi
# --- end HTTPS dev certificate --------------------------------------------------

echo "session-start: .NET ${sdk_major} SDK ready, $(basename "$solution") restored."
