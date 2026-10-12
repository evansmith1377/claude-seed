# Install the /seed skill at user level (~/.claude/skills/seed), so it is
# available in every repository. Re-run after pulling to pick up changes.
$ErrorActionPreference = 'Stop'

$src = Join-Path $PSScriptRoot 'seed\SKILL.md'
$configDir = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME '.claude' }
$dest = Join-Path $configDir 'skills\seed'

New-Item -ItemType Directory -Force $dest | Out-Null
Copy-Item $src (Join-Path $dest 'SKILL.md') -Force

if ((Get-FileHash $src).Hash -ne (Get-FileHash (Join-Path $dest 'SKILL.md')).Hash) {
    throw "install: copy did not land at $dest"
}
Write-Host "Installed /seed to $dest. Start a new Claude Code session in any repo and run /seed."
