# Contributing & Authoring Guide

## Adding a New Entry

Use the built-in scaffolder:

```bash
npm run new:entry -- --type paper-notes --title "FlashAttention Notes" --tags "ml,transformers,systems"
```

Valid `--type` values:
- `paper-notes` — Study notes and mathematical breakdowns of papers
- `project-log` — Build-in-public logs linked to repositories
- `thoughts` — Essays and engineering reflections

## Frontmatter Contract

Entries live in `src/content/writing/*.mdx` and are validated at build time by `src/content.config.ts`:

- `title` (string, required, min 5 chars)
- `subtitle` (string, optional)
- `description` (string, required, min 10 chars)
- `category` (`paper-notes` | `project-log` | `thoughts`, required)
- `publishedAt` (ISO date, required)
- `updatedAt` (ISO date, optional)
- `tags` (string array, min 1 tag)
- `featured` (boolean, default `false`)
- `draft` (boolean, default `false`)
- `githubRepo` (string, optional repository name under `PerzivaL099`)
- `paper` (object, optional: `title`, `authors`, `year`, `venue`, `url`)

## MDX & KaTeX Tips

- Leave a blank line above and below `$$` display math blocks.
- Avoid raw `<` before numbers in prose; write `&lt;` or wrap inside LaTeX (`$< 1$`).

## Workflow & Quality Gates

1. Open an issue describing the change or new feature.
2. Branch as `<type>/<issue>-<slug>`.
3. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
4. Ensure `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` pass before opening a PR.
