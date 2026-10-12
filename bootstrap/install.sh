#!/bin/bash
# Install the /seed skill at user level (~/.claude/skills/seed), so it is
# available in every repository. Re-run after pulling to pick up changes.
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)/seed"
dest="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/seed"

mkdir -p "$dest"
cp "$src/SKILL.md" "$dest/SKILL.md"

# Assert rather than assume: a copy that "succeeded" into the wrong place is
# exactly the silent failure that wastes an afternoon.
cmp -s "$src/SKILL.md" "$dest/SKILL.md" || { echo "install: copy did not land at $dest" >&2; exit 1; }
echo "Installed /seed to $dest. Start a new Claude Code session in any repo and run /seed."
