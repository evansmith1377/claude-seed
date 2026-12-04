<!-- seed:stack-node-ts -->
## Node and TypeScript

- **One Node line, pinned.** Use the current LTS major in `.nvmrc` and
  `engines`, and have CI read `.nvmrc`. A second Node version is a second set
  of bugs.
- **No Vercel products.** That means Next.js, SWR, the AI SDK, v0, and Vercel
  hosting and storage, plus Svelte and SvelteKit, whose core team Vercel
  employs. Turborepo is the one exception. Build HTTP with
  Fastify or Hono and front ends with Vite. For auth, use small libraries or
  the platform (passkeys, signed cookies) rather than framework-bound auth
  such as Auth.js or Better Auth, because auth is the hardest part to
  migrate later.
- **pnpm workspaces for monorepos and npm for single packages.** Commit the
  lockfile, and install frozen in CI (`pnpm install --frozen-lockfile`, `npm
  ci`).
- **One SQL toolkit per repo**: Drizzle for new work, or the one already in
  use. Validate every trust boundary with zod: request bodies, environment
  variables at startup, and responses from external APIs.
- **Strict TypeScript, one version per repo.** `tsc --noEmit` is part of the
  check. ESM throughout, with `node:` specifiers for built-ins.
- **Use vitest, or `node:test` in a repo with no dependencies.** Database
  tests run against real Postgres through Testcontainers, not a mock. Mocked
  SQL passes while the real query fails.
- **Every variable is listed in `.env.example`.** The app fails fast at
  startup on a missing or malformed one, never at first use. Never log
  request bodies, tokens or personal data.
<!-- /seed:stack-node-ts -->
