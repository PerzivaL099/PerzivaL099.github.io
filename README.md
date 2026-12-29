# PerzivaL099.github.io

Personal engineering log, technical research notebook, and GitHub-linked portfolio for **Mario Estrada** (`PerzivaL099`), hosted at **https://perzival099.github.io/**.

## Architecture

- **Framework:** Astro 5 (static output) + MDX Content Layer (Zod-validated)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — **Paper** (light) & **Obsidian Ink** (dark) editorial themes
- **Math & Code:** `remark-math` + `rehype-katex` + Shiki dual themes
- **Portfolio Sync:** Build-time GitHub REST API fetch with Zod validation and offline fallback snapshot (`src/data/github-fallback.json`)
- **Quality Gates:** ESLint, `astro check`, Vitest unit/schema tests, Playwright E2E tests, GitHub Actions CI & Pages Deploy

See [`docs/adr/0001-static-astro-github-pages-architecture.md`](docs/adr/0001-static-astro-github-pages-architecture.md) for the full architectural rationale.

## Local Development

```bash
npm install
npm run dev
```

## Verification Commands

```bash
npm run lint        # ESLint flat config
npm run typecheck   # Astro / TypeScript check
npm test            # Vitest unit & schema tests
npm run build       # Production static build -> dist/
npm run test:e2e    # Playwright E2E suite against preview server
```

## Publishing a New Entry

```bash
npm run new:entry -- --type paper-notes --title "Your Paper Title"
npm run new:entry -- --type project-log --title "Shipping Feature X"
npm run new:entry -- --type thoughts --title "On Simplicity in Systems"
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for frontmatter conventions and PR guidelines.

## License

[MIT](LICENSE)
