# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Bootstrapped `agent-sdlc-brain` governance (`knowledge/`, root `GEMINI.md`, `.githooks/pre-commit`, `.githooks/commit-msg`, `.github/workflows/pr-policy.yml`, canonical PR/Issue templates) (Issue #8).
- Added Editorial Research Notebook design system (`src/styles/global.css`), Paper (light) & Obsidian Ink (dark) themes with zero-FOUC persistence, `BaseLayout.astro`, `Header.astro`, `Footer.astro`, `404.astro`, `public/favicon.svg`, `src/lib/format.ts`, and unit tests (Issue #2 / PR #7).
- Bootstrapped repository with Astro 5 (`^5.18.2`), MDX, Tailwind CSS v4, KaTeX, ESLint, TypeScript, and Vitest (Issue #1 / PR #6).
- Added `docs/adr/0001-static-astro-github-pages-architecture.md`.
- Added GitHub Actions CI (`ci.yml`) and scheduled GitHub Pages deployment (`deploy.yml`).
- Added living docs (`README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`).
