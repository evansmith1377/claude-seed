# Self-hosted deployment

## Purpose
Self-hosting puts the owner in the operator's seat, and an agent with shell access is one prompt away from the production host. This section keeps releases reproducible, ingress closed and agents on the right side of that line.

## What gets installed
- `CLAUDE.md` (or `AGENTS.md`): inserted section `<!-- seed:stack-homelab-deploy -->` with the stack's rules, each with its reason.

## Install notes
- Name the actual ingress (Cloudflare Tunnel, Caddy, Traefik), registry, and runbook file where the bullets are generic. If the repo has no release workflow yet, replace the dispatch bullet with "Releases are cut by the owner".
- Pair with guard-secrets so the "never read the host's .env" rule is enforced by a hook rather than by memory.
- **Existing equivalent:** a Hosting section in CLAUDE.md or AGENTS.md. Skip the bullets it covers.
- Put the section after the repo's own facts (commands, layout, rules) and before the house-style working agreements, so repo-specific rules come first.

## Interview
None.

## After install
CLAUDE.md is loaded at session start. The rules apply from the next session.
Edit the section freely. On update, your edits are shown as drift and kept
unless you choose otherwise.
