#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const VALID_TYPES = ['paper-notes', 'project-log', 'thoughts'];

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      out.help = true;
    } else if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        out[key] = next;
        i += 1;
      } else {
        out[key] = 'true';
      }
    }
  }
  return out;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.title) {
  console.log(`Usage: npm run new:entry -- --type <paper-notes|project-log|thoughts> --title "Entry Title" [--tags "a,b"] [--repo "RepoName"]`);
  process.exit(args.help ? 0 : 1);
}

const type = args.type || 'thoughts';
if (!VALID_TYPES.includes(type)) {
  console.error(`Invalid --type "${type}". Expected one of: ${VALID_TYPES.join(', ')}`);
  process.exit(1);
}

const title = args.title.trim();
const slug = slugify(title);
if (!slug) {
  console.error('Could not derive a valid slug from --title.');
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const tags = (args.tags || type)
  .split(',')
  .map((t) => t.trim().toLowerCase())
  .filter(Boolean);

const paperBlock =
  type === 'paper-notes'
    ? `paper:\n  title: "${title}"\n  authors: "Author One, Author Two"\n  year: ${today.slice(0, 4)}\n  venue: "arXiv"\n  url: "https://arxiv.org/abs/0000.00000"\n`
    : '';

const repoBlock = args.repo ? `githubRepo: "${args.repo.trim()}"\n` : '';

const frontmatter = `---
title: "${title.replace(/"/g, '\\"')}"
subtitle: "One-line thesis or takeaway"
description: "Concise summary displayed in entry cards, search results, and RSS."
category: "${type}"
publishedAt: ${today}
tags: [${tags.map((t) => `"${t}"`).join(', ')}]
featured: false
draft: true
${repoBlock}${paperBlock}---

## Overview

Start writing here. Remember to leave blank lines before and after \`$$\` display math blocks.
`;

const targetDir = path.resolve(process.cwd(), 'src', 'content', 'writing');
const targetPath = path.join(targetDir, `${slug}.mdx`);

if (fs.existsSync(targetPath)) {
  console.error(`Entry already exists: ${targetPath}`);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetPath, frontmatter, 'utf8');
console.log(`Created draft entry: ${path.relative(process.cwd(), targetPath)}`);
