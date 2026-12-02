# Run `/seed update` in every seeded repository under one or more roots.
# A repo counts as seeded when it has .claude/seed.lock.json.
#
#   ./bootstrap/update-all.ps1                       # interactive, one session per repo
#   ./bootstrap/update-all.ps1 -Root C:\repos,D:\src # other roots
#   ./bootstrap/update-all.ps1 -Only repo-a,repo-b   # just these repos (by folder name)
#   ./bootstrap/update-all.ps1 -Unattended           # headless; logs to ./seed-update-logs
#
# Interactive (the default) opens a normal Claude Code session in each repo, so
# you review the plan and confirm it as SEEDING.md intends. Type /exit to move
# on to the next repo. -Unattended runs `claude -p`, where nobody can answer
# the interview or the confirmation, so the prompt tells the agent to take the
# conservative choice everywhere (keep local edits, add no new capabilities).
# Neither mode commits or pushes: review each repo's diff yourself.
param(
    [string[]]$Root = @('C:\repos'),
    [string[]]$Only,
    [int]$Depth = 2,
    [switch]$Unattended,
    [string]$LogDir = (Join-Path (Get-Location) 'seed-update-logs')
)
$ErrorActionPreference = 'Stop'

if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { throw 'claude is not on PATH.' }

$repos = foreach ($r in $Root) {
    Get-ChildItem -Path $r -Directory -Recurse -Depth ($Depth - 1) -ErrorAction SilentlyContinue |
        Where-Object { Test-Path (Join-Path $_.FullName '.claude\seed.lock.json') }
}
$repos = $repos | Sort-Object FullName -Unique
if ($Only) { $repos = $repos | Where-Object { $Only -contains $_.Name } }
if (-not $repos) { Write-Host "No seeded repos found under $($Root -join ', ')."; return }

Write-Host "Seeded repos ($($repos.Count)):"
$repos | ForEach-Object { Write-Host "  $($_.FullName)" }

$unattendedPrompt = @'
/seed update

This is an unattended run: no one can answer questions or confirm the plan.
Treat the plan as confirmed, choosing the conservative option wherever you
would otherwise ask: keep the user's local edits to seeded files, don't add
capabilities that are new since the lock, don't switch variants, and skip
anything that needs an answer only the user can give. Do not commit or push.
Finish with the report SEEDING.md asks for, and list every question you
skipped so the user can follow up.
'@

if ($Unattended) { New-Item -ItemType Directory -Force $LogDir | Out-Null }
$results = @()

foreach ($repo in $repos) {
    $path = $repo.FullName
    Write-Host "`n=== $($repo.Name) ===" -ForegroundColor Cyan

    # An update mixed into uncommitted work is hard to review or undo.
    $dirty = git -C $path status --porcelain
    if ($dirty) {
        Write-Host 'Skipped: uncommitted changes. Commit or stash them first.' -ForegroundColor Yellow
        $results += [pscustomobject]@{ Repo = $repo.Name; Result = 'skipped (dirty)' }
        continue
    }
    $branch = git -C $path rev-parse --abbrev-ref HEAD
    git -C $path fetch --quiet 2>$null
    $behind = git -C $path rev-list --count 'HEAD..@{u}' 2>$null
    if ($behind -and [int]$behind -gt 0) {
        Write-Host "Warning: $branch is $behind commit(s) behind its upstream; the lock may be stale." -ForegroundColor Yellow
    }

    if ($Unattended) {
        $log = Join-Path $LogDir "$($repo.Name).log"
        Write-Host "Running headless, log: $log"
        Push-Location $path
        try { claude -p $unattendedPrompt --permission-mode acceptEdits *> $log; $code = $LASTEXITCODE }
        finally { Pop-Location }
    } else {
        $answer = Read-Host "Open a session on $branch? [Y]es / [s]kip / [q]uit"
        if ($answer -match '^q') { break }
        if ($answer -match '^s') { $results += [pscustomobject]@{ Repo = $repo.Name; Result = 'skipped' }; continue }
        Push-Location $path
        try { claude '/seed update'; $code = $LASTEXITCODE }
        finally { Pop-Location }
    }

    $changed = (git -C $path status --porcelain | Measure-Object).Count
    $result = if ($code -ne 0) { "claude exited $code" } elseif ($changed) { "$changed file(s) changed" } else { 'no changes' }
    $results += [pscustomobject]@{ Repo = $repo.Name; Result = $result }
}

Write-Host "`nSummary:" -ForegroundColor Cyan
$results | Format-Table -AutoSize
