import { z } from 'zod';
import fallbackSnapshot from '../data/github-fallback.json';
import {
  EXCLUDED_REPOS,
  FEATURED_PROJECTS,
  FEATURED_PROJECT_MAP,
  REPO_WRITING_LINKS,
  type FeaturedProjectMeta,
} from '../data/featured-projects';

export const GitHubProfileSchema = z.object({
  login: z.string(),
  name: z.string().nullable().optional(),
  html_url: z.string().url(),
  bio: z.string().nullable().optional(),
  public_repos: z.number().int().nonnegative(),
  followers: z.number().int().nonnegative().default(0),
  avatar_url: z.string().optional(),
});

export const GitHubRepoSchema = z.object({
  name: z.string(),
  description: z.string().nullable().optional(),
  html_url: z.string().url(),
  homepage: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  stargazers_count: z.number().int().nonnegative().default(0),
  forks_count: z.number().int().nonnegative().default(0),
  fork: z.boolean().default(false),
  archived: z.boolean().default(false),
  topics: z.array(z.string()).default([]),
  updated_at: z.string(),
});

export type GitHubProfile = z.infer<typeof GitHubProfileSchema>;
export type GitHubRepoRaw = z.infer<typeof GitHubRepoSchema>;

export interface ProjectEntry {
  name: string;
  description: string;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updatedAt: string;
  featured: boolean;
  featuredMeta?: FeaturedProjectMeta;
  writingSlug?: string;
}

export interface GitHubPortfolioData {
  source: 'live' | 'fallback';
  syncedAt: string;
  profile: GitHubProfile;
  featured: ProjectEntry[];
  repos: ProjectEntry[];
  languages: string[];
}

export interface FetchGitHubOptions {
  username?: string;
  token?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface ProjectFilterOptions {
  language?: string;
  query?: string;
}

const DEFAULT_USERNAME = 'PerzivaL099';
const DEFAULT_TIMEOUT_MS = 6000;

function normalizeRepo(raw: GitHubRepoRaw): ProjectEntry {
  const featuredMeta = FEATURED_PROJECT_MAP.get(raw.name);
  return {
    name: raw.name,
    description:
      raw.description?.trim() ||
      featuredMeta?.tagline ||
      'Public repository maintained on GitHub.',
    url: raw.html_url,
    homepage: raw.homepage?.trim() || null,
    language: raw.language ?? null,
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    topics: raw.topics ?? [],
    updatedAt: raw.updated_at,
    featured: Boolean(featuredMeta),
    featuredMeta,
    writingSlug: featuredMeta?.writingSlug ?? REPO_WRITING_LINKS[raw.name],
  };
}

function buildPortfolio(
  source: 'live' | 'fallback',
  syncedAt: string,
  profile: GitHubProfile,
  rawRepos: GitHubRepoRaw[],
): GitHubPortfolioData {
  const filtered = rawRepos.filter((repo) => {
    if (EXCLUDED_REPOS.has(repo.name)) return false;
    if (repo.archived && !FEATURED_PROJECT_MAP.has(repo.name)) return false;
    if (repo.fork && !FEATURED_PROJECT_MAP.has(repo.name)) return false;
    return true;
  });

  const normalized = filtered.map(normalizeRepo);

  const featured = FEATURED_PROJECTS.map((meta) =>
    normalized.find((repo) => repo.name === meta.repoName),
  ).filter((item): item is ProjectEntry => item !== undefined);

  const repos = [...normalized].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return {
    source,
    syncedAt,
    profile,
    featured,
    repos,
    languages: getLanguageList(repos),
  };
}

/**
 * Returns unique non-null repository languages sorted alphabetically.
 */
export function getLanguageList(repos: ProjectEntry[]): string[] {
  const langs = new Set<string>();
  for (const repo of repos) {
    if (repo.language) langs.add(repo.language);
  }
  return [...langs].sort((a, b) => a.localeCompare(b));
}

/**
 * Filters repositories by language and case-insensitive search query.
 */
export function filterProjects(
  repos: ProjectEntry[],
  options: ProjectFilterOptions = {},
): ProjectEntry[] {
  const language = options.language?.trim().toLowerCase() ?? '';
  const query = options.query?.trim().toLowerCase() ?? '';

  return repos.filter((repo) => {
    if (language && language !== 'all' && (repo.language ?? '').toLowerCase() !== language) {
      return false;
    }

    if (query) {
      const haystack = [
        repo.name,
        repo.description,
        repo.language ?? '',
        repo.featuredMeta?.focus ?? '',
        repo.featuredMeta?.architectureHighlight ?? '',
        ...repo.topics,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

function loadFallbackPortfolio(): GitHubPortfolioData {
  const profile = GitHubProfileSchema.parse(fallbackSnapshot.profile);
  const repos = z.array(GitHubRepoSchema).parse(fallbackSnapshot.repos);
  return buildPortfolio('fallback', fallbackSnapshot.syncedAt, profile, repos);
}

/**
 * Fetches public profile and repositories from the GitHub REST API at build time.
 * Enforces a request timeout, validates payloads with Zod, and gracefully falls
 * back to `src/data/github-fallback.json` on rate-limit, network, or schema errors.
 */
export async function fetchGitHubPortfolio(
  options: FetchGitHubOptions = {},
): Promise<GitHubPortfolioData> {
  const username = options.username ?? DEFAULT_USERNAME;
  const token = options.token ?? process.env.GITHUB_TOKEN;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (!fetchImpl) {
    return loadFallbackPortfolio();
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PerzivaL099.github.io',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const [profileRes, reposRes] = await Promise.all([
      fetchImpl(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: controller.signal,
      }),
      fetchImpl(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`,
        {
          headers,
          signal: controller.signal,
        },
      ),
    ]);

    if (!profileRes.ok || !reposRes.ok) {
      return loadFallbackPortfolio();
    }

    const [profileJson, reposJson] = await Promise.all([profileRes.json(), reposRes.json()]);
    const profile = GitHubProfileSchema.parse(profileJson);
    const repos = z.array(GitHubRepoSchema).parse(reposJson);

    return buildPortfolio('live', new Date().toISOString(), profile, repos);
  } catch {
    return loadFallbackPortfolio();
  } finally {
    clearTimeout(timer);
  }
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Java: '#b07219',
  'C++': '#f34b7d',
  'C#': '#178600',
  'Jupyter Notebook': '#da5b0b',
  PowerShell: '#012456',
  HTML: '#e34c26',
  CSS: '#563d7c',
};
