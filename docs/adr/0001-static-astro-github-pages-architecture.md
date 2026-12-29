# ADR-0001: Static Astro 5 + GitHub Pages Architecture

- **Status:** Accepted
- **Date:** 2026-12-29
- **Author:** Mario Estrada (`PerzivaL099`)

## Context

We need a public website at `https://perzival099.github.io/` that serves three roles simultaneously:

1. A technical blog and study notebook (including LaTeX math, syntax-highlighted code, SVG diagrams, and small interactive explanations such as a Transformer self-attention explorer).
2. A build-in-public project log tied directly to GitHub work.
3. A personal portfolio automatically reflecting live repository metadata from `github.com/PerzivaL099`.

## Decision Drivers

- **Zero hosting cost & low operational overhead:** No servers to patch, no runtime secrets in the browser, automatic HTTPS.
- **First-class technical writing ergonomics:** Typed Markdown/MDX with build-time schema validation, KaTeX math, dual-theme code highlighting, RSS, and sitemap.
- **Minimal client JavaScript:** Content pages should ship static HTML/CSS, loading small scripts only for interactive widgets and filters.
- **Deterministic builds:** External GitHub API rate limits or transient outages must never break CI or deploys.
- **Runtime compatibility:** Tooling must run cleanly on local Node `v22.13.1` and GitHub Actions Node `22`.

## Options Considered

| Option | Pros | Cons |
| :--- | :--- | :--- |
| **Astro 5 SSG + MDX + Tailwind v4 (Chosen)** | Zero-JS by default, native Content Layer Zod schemas, seamless MDX + KaTeX + Shiki, island-style interactivity, native GitHub Pages support | Minor version pin needed (`5.18.x` vs `7.x` which requires Node `>=22.23.4`) |
| **Next.js Static Export** | Familiar React ecosystem, App Router | Heavier client runtime bundle for a primarily reading-focused site; extra boilerplate for static MDX + math |
| **Hugo** | Very fast builds | Go templating makes embedding custom TypeScript interactive widgets (like Attention Explorer) and unified Vitest/Playwright testing harder |

## Decision

Adopt **Astro `^5.18.2`** (static output) with:

- **`@astrojs/mdx`** + **`remark-math`** / **`rehype-katex`** + **Shiki** dual themes (`github-light` / `github-dark-dimmed`).
- **Tailwind CSS v4** via `@tailwindcss/vite` with semantic CSS variables for **Paper** (light) and **Obsidian Ink** (dark) modes.
- **Build-time GitHub REST API sync (`src/lib/github.ts`)** validated with Zod, falling back gracefully to a checked-in snapshot (`src/data/github-fallback.json`) on network failure or HTTP 403 rate limits.
- **GitHub Actions CI & Pages Deploy** with a daily scheduled rebuild (`0 8 * * *` UTC) so repository stats stay current without client-side API rate-limit issues.
- **Vitest** (unit & schema tests) and **Playwright** (E2E & responsive verification against built `dist/`).

## Consequences

- **Positive:** Fast page loads, full SEO/RSS/sitemap out of the box, type-safe content authoring, resilient deploys, and a single repository covering code, docs, and writing.
- **Trade-offs:** GitHub metadata refreshes daily (or on push/manual dispatch) rather than per pageview, which is ideal for a personal engineering log and avoids unauthenticated browser rate limits.
- **Follow-ups:** Track upgrading from Astro 5 to Astro 7 once local Node is upgraded past `22.23.4`.
