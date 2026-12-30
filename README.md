# PerzivaL099.github.io

Personal engineering log, technical research notebook, and GitHub-linked portfolio for **Mario Estrada** (`PerzivaL099`), hosted at **https://perzival099.github.io/**.

## Routes

| Route | Description |
| :--- | :--- |
| `/` | Overview hero, notebook status strip, recent writing, and selected projects |
| `/writing/` | Searchable & filterable index of paper notes, project logs, and essays (URL-synced filters) |
| `/writing/attention-is-all-you-need/` | Flagship Transformer paper deep dive with KaTeX derivations, SVG diagram, and interactive Self-Attention Explorer |
| `/projects/` | Curated flagship showcase + build-time synced GitHub repository directory |
| `/about/` | Bio, current focus areas (*Now*), engineering principles, and reference shelf |
| `/rss.xml` | RSS feed for published entries |
| `/sitemap-index.xml` | Generated XML sitemap |

## Architecture

- **Framework:** Astro 5 (`^5.18.2`, static output) + MDX Content Layer (Zod-validated)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — **Paper** (light) & **Obsidian Ink** (dark) editorial themes with zero-FOUC persistence
- **Math & Code:** `remark-math` + `rehype-katex` + Shiki dual themes + interactive client-side widgets
- **Portfolio Sync:** Build-time GitHub REST API fetch (`src/lib/github.ts`) with Zod validation, 6s timeout, and offline/rate-limit fallback (`src/data/github-fallback.json`)
- **Governance & Quality Gates:** `agent-sdlc-brain` (`knowledge/`, `GEMINI.md`, `.githooks/`, `.github/workflows/pr-policy.yml`), ESLint, `astro check`, Vitest unit tests, Playwright E2E tests, and GitHub Actions CI + GitHub Pages deploy

See [`docs/adr/0001-static-astro-github-pages-architecture.md`](docs/adr/0001-static-astro-github-pages-architecture.md) for the architectural decision record.

## Reader Shortcuts

- `t` — Toggle Paper (light) / Obsidian Ink (dark) theme
- `/` — Focus search input on `/writing/` or `/projects/`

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
npm run new:entry -- --type paper-notes --title "Your Paper Title" --tags "ml,systems"
npm run new:entry -- --type project-log --title "Shipping Feature X" --repo "RepoName"
npm run new:entry -- --type thoughts --title "On Simplicity in Systems"
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for frontmatter conventions and PR guidelines.

## License

[MIT](LICENSE)
