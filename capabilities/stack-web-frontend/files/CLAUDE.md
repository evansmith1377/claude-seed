<!-- seed:stack-web-frontend -->
## Web front end

- **Platform first.** Check the modern-web-guidance guides before writing
  UI code. Baseline Widely available features need no fallback. Newer ones
  are feature-detected and degrade gracefully.
- **Vite for apps and PWAs (React or no framework), Astro for content
  sites.** No Next.js, Svelte, SvelteKit or other Vercel products; Turborepo
  is the one exception. A static page needs no framework at all.
- **The CSP is strict and moves with the code.** A new script, style, font,
  image or fetch origin updates the CSP in the same change. Dev servers
  don't apply production headers, so check the built preview.
- **Never put untrusted input into `innerHTML`.** That includes URL
  parameters and stored data. Parse it to known values first, and render text
  with `textContent`.
- **Colors come from tokens.** Define them as custom properties with
  `light-dark()`, never as hex literals in components.
- **WCAG 2.2 AA is part of done.** Every screen works by keyboard, has a
  visible focus ring and respects reduced motion. axe reports no serious
  violations on touched screens.
- **No runtime third-party requests** (CDN fonts, analytics, error reporters)
  unless a recorded decision allows one. Each is a privacy leak, a CSP hole
  and an outage you don't control.
- **Playwright waits with `expect` assertions, never sleeps.** It runs a
  phone-width project alongside desktop.
<!-- /seed:stack-web-frontend -->
