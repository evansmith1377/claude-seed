<!-- seed:stack-homelab-deploy -->
## Self-hosted deployment

- **The host runs released images, not source.** CI builds images from the
  tested commit, pushes them to the registry, and tags them with the version
  and the SHA. The host only pulls.
- **From an agent session, release by dispatching the release workflow**,
  never by pushing a tag. Pushed with your credentials, a tag starts a
  release behind an ordinary `git push` prompt. Pushed with a workflow's
  `GITHUB_TOKEN`, it silently starts nothing.
- **No public ports.** Traffic arrives only through the tunnel or reverse
  proxy. Trust `X-Forwarded-*` only from that hop, and accept only the
  expected host names.
- **Updates back up first, health-check after and roll back on failure.**
  The script that does this has its own test.
- **Backups are encrypted and off-site, and a restore is tested**, not
  assumed.
- **Containers run as non-root**, with a health check and resource limits,
  and never get the Docker socket.
- **Agents never deploy, read the host's `.env`, or touch the host.** Ask
  the owner to run those commands. `.env.example` lists every key, and the
  self-hosting runbook stays true whenever compose files, settings or
  scripts change.
<!-- /seed:stack-homelab-deploy -->
