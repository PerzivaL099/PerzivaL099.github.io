# PerzivaL099.github.io — Project Agent Rules (`GEMINI.md`)

> **Always-on workspace rules for `PerzivaL099.github.io`.** These rules layer project-specific architecture, guardrails, and verification gates on top of the global `agent-sdlc-brain` SDLC policies.

---

## 1. AI SDLC & Knowledge Base

- Follow the mandatory SDLC workflow and 17 skills documented in [`knowledge/README.md`](./knowledge/README.md).
- Full SDLC policies and checklists are stored locally in [`knowledge/policies/`](./knowledge/policies/) and [`knowledge/checklists/`](./knowledge/checklists/).
- Every change follows: **GitHub Issue → Implementation Plan (`06-implementation-planning`) → Feature Branch (`<type>/<issue>-<slug>`) → Code (`07-code-implementation`) + Tests (`09`–`12`) → PR (`13-git-workflow`, `08-code-review`)**.
- Both `.github/workflows/ci.yml` (`verify`) and `.github/workflows/pr-policy.yml` (`policy-gates`) must pass before squash-merging any PR.

---

## 2. Architecture & Stack

- **Live URL:** `https://perzival099.github.io/`
- **Stack:** Astro 5.18 SSG + MDX Content Layer + Tailwind CSS v4 (`@tailwindcss/vite`) + KaTeX + TypeScript + Vitest + Playwright + GitHub Pages
- **Canonical Docs:**
  - Architecture Decision Record: [`docs/adr/0001-static-astro-github-pages-architecture.md`](./docs/adr/0001-static-astro-github-pages-architecture.md)
  - Authoring & Contributing Guide: [`CONTRIBUTING.md`](./CONTRIBUTING.md)
  - Living Changelog: [`CHANGELOG.md`](./CHANGELOG.md)
- **Content Authoring:** Entries live in `src/content/writing/*.mdx` and are validated by `src/content.config.ts` (Astro 5 Content Layer `glob()` loader + Zod). Scaffold new entries via `npm run new:entry -- --type <paper-notes|project-log|thoughts> --title "..."`.

---

## 3. Hard Operational Guardrails

1. **No Secrets in Client Bundles:** Never commit secrets, credentials, `.env` files, or GitHub tokens. `GITHUB_TOKEN` is used strictly at build time in `src/lib/github.ts` via `process.env.GITHUB_TOKEN` (never `import.meta.env.PUBLIC_*`).
2. **Runtime Compatibility Pin:** Keep `astro` pinned to `^5.18.2` (and `@astrojs/mdx@^4.3.14`, `vitest@^3.2.7`) while the local workstation runs Node `v22.13.1`. Do not upgrade to Astro 7 until Node is `>=22.23.4`.
3. **Resilient GitHub Sync:** Build-time GitHub REST API calls (`src/lib/github.ts`) must enforce a timeout, validate responses with Zod, and fall back gracefully to `src/data/github-fallback.json` on rate-limit or network errors so CI/deploys never break.
4. **Do Not Modify Sibling Site:** Never modify or delete `PerzivaL099/Personal-Website` (`https://perzival099.github.io/Personal-Website/`).
5. **MDX + KaTeX Hygiene:** Always leave a blank line before and after `$$` display math blocks and escape raw `<` before digits in prose.
6. **Changelog Discipline:** Update `CHANGELOG.md` under `[Unreleased]` in every user-facing feature or fix PR.

---

## 4. Verification Gate (Definition of Done)

Before declaring any task or PR complete:
- [ ] `npm run lint` passes with zero errors.
- [ ] `npm run typecheck` (`astro check`) passes with zero errors.
- [ ] `npm test` (`vitest run`) passes locally.
- [ ] `npm run build` succeeds and emits clean static output in `dist/`.
- [ ] `npm run test:e2e` (`playwright test`) passes for UI/routing/interactive changes.
- [ ] `CHANGELOG.md`, README, or ADRs updated if behavior or architecture changed.
