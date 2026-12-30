# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-29

### Added
- Added Playwright E2E test suite (`playwright.config.ts`, `tests/e2e/site.spec.ts`) covering routes, theme persistence, search/filtering, KaTeX math, SVG diagrams, interactive `<AttentionExplorer />`, responsive overflow checks, and opt-in screenshots; finalized `README.md` for `v1.0.0` (Issue #5).
- Added build-time GitHub REST API sync (`src/lib/github.ts`) with Zod validation, 6-second timeout, and resilient offline/rate-limit fallback (`src/data/github-fallback.json`), curated showcase metadata (`src/data/featured-projects.ts`), `ProjectCard.astro`, updated home page (`/`), filterable `/projects` directory, `/about` page, and unit tests (`tests/unit/github.test.ts`) (Issue #4).
- Added Astro 5 MDX content collections (`src/content.config.ts`), writing helpers (`src/lib/writing.ts`), scaled dot-product attention math (`src/lib/attention.ts`), editorial MDX components (`Callout`, `PaperMeta`, `Figure`, interactive `AttentionExplorer`), `/writing`, `/writing/[...slug]`, `/rss.xml`, 3 flagship entries (`attention-is-all-you-need`, `building-a-public-engineering-notebook`, `writing-in-public-as-a-systems-multiplier`), CLI scaffolder (`scripts/new-entry.mjs`), and unit tests (Issue #3).
- Bootstrapped `agent-sdlc-brain` governance (`knowledge/`, root `GEMINI.md`, `.githooks/pre-commit`, `.githooks/commit-msg`, `.github/workflows/pr-policy.yml`, canonical PR/Issue templates) (Issue #8).
- Added Editorial Research Notebook design system (`src/styles/global.css`), Paper (light) & Obsidian Ink (dark) themes with zero-FOUC persistence, `BaseLayout.astro`, `Header.astro`, `Footer.astro`, `404.astro`, `public/favicon.svg`, `src/lib/format.ts`, and unit tests (Issue #2 / PR #7).
- Bootstrapped repository with Astro 5 (`^5.18.2`), MDX, Tailwind CSS v4, KaTeX, ESLint, TypeScript, and Vitest (Issue #1 / PR #6).
- Added `docs/adr/0001-static-astro-github-pages-architecture.md`.
- Added GitHub Actions CI (`ci.yml`) and scheduled GitHub Pages deployment (`deploy.yml`).
- Added living docs (`README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`).
