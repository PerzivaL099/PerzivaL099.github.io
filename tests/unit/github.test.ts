import { describe, expect, it, vi } from 'vitest';
import {
  fetchGitHubPortfolio,
  filterProjects,
  getLanguageList,
  type ProjectEntry,
} from '../../src/lib/github';

const MOCK_PROFILE = {
  login: 'PerzivaL099',
  name: 'Mario Estrada',
  html_url: 'https://github.com/PerzivaL099',
  bio: 'Engineer',
  public_repos: 28,
  followers: 5,
};

const MOCK_REPOS = [
  {
    name: 'Nexus-Learner',
    description: 'Edge AI GraphRAG counselor',
    html_url: 'https://github.com/PerzivaL099/Nexus-Learner',
    language: 'Python',
    stargazers_count: 12,
    forks_count: 3,
    fork: false,
    archived: false,
    topics: ['edge-ai', 'graphrag'],
    updated_at: '2026-12-20T00:00:00Z',
  },
  {
    name: 'skills-introduction-to-github',
    description: 'Tutorial repo',
    html_url: 'https://github.com/PerzivaL099/skills-introduction-to-github',
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    archived: false,
    topics: [],
    updated_at: '2026-05-01T00:00:00Z',
  },
  {
    name: 'DSA-Visualizer',
    description: 'Algorithm visualizer',
    html_url: 'https://github.com/PerzivaL099/DSA-Visualizer',
    language: 'TypeScript',
    stargazers_count: 4,
    forks_count: 1,
    fork: false,
    archived: false,
    topics: ['dsa'],
    updated_at: '2026-12-25T00:00:00Z',
  },
];

describe('github portfolio sync', () => {
  it('fetches live data, sends auth header when token is provided, and excludes noisy repos', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('/repos')) {
        return new Response(JSON.stringify(MOCK_REPOS), { status: 200 });
      }
      return new Response(JSON.stringify(MOCK_PROFILE), { status: 200 });
    }) as unknown as typeof fetch;

    const result = await fetchGitHubPortfolio({
      username: 'PerzivaL099',
      token: 'ghp_test_token',
      fetchImpl: fetchMock,
    });

    expect(result.source).toBe('live');
    expect(result.profile.login).toBe('PerzivaL099');
    expect(result.repos.map((r) => r.name)).toEqual(['DSA-Visualizer', 'Nexus-Learner']);
    expect(result.featured.map((r) => r.name)).toEqual(['Nexus-Learner', 'DSA-Visualizer']);
    expect(result.languages).toEqual(['Python', 'TypeScript']);

    const callInit = (fetchMock as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[1] as RequestInit;
    expect((callInit.headers as Record<string, string>).Authorization).toBe('Bearer ghp_test_token');
  });

  it('falls back gracefully on HTTP 403 rate limit without throwing', async () => {
    const fetchMock = vi.fn(async () => new Response('rate limited', { status: 403 })) as unknown as typeof fetch;

    const result = await fetchGitHubPortfolio({ fetchImpl: fetchMock });

    expect(result.source).toBe('fallback');
    expect(result.profile.login).toBe('PerzivaL099');
    expect(result.featured.length).toBe(6);
    expect(result.repos.length).toBeGreaterThanOrEqual(6);
  });

  it('falls back gracefully on network failure', async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error('network unreachable');
    }) as unknown as typeof fetch;

    const result = await fetchGitHubPortfolio({ fetchImpl: fetchMock });

    expect(result.source).toBe('fallback');
    expect(result.featured.some((p) => p.name === 'Nexus-Learner')).toBe(true);
  });

  it('filters projects by language and search query', () => {
    const entries: ProjectEntry[] = [
      {
        name: 'Nexus-Learner',
        description: 'Edge AI GraphRAG',
        url: 'https://github.com/PerzivaL099/Nexus-Learner',
        homepage: null,
        language: 'Python',
        stars: 1,
        forks: 0,
        topics: ['gemma-4'],
        updatedAt: '2026-12-20T00:00:00Z',
        featured: true,
      },
      {
        name: 'DSA-Visualizer',
        description: 'Interactive algorithms',
        url: 'https://github.com/PerzivaL099/DSA-Visualizer',
        homepage: null,
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        topics: ['algorithms'],
        updatedAt: '2026-12-21T00:00:00Z',
        featured: true,
      },
    ];

    expect(getLanguageList(entries)).toEqual(['Python', 'TypeScript']);
    expect(filterProjects(entries, { language: 'python' }).map((e) => e.name)).toEqual([
      'Nexus-Learner',
    ]);
    expect(filterProjects(entries, { query: 'gemma' }).map((e) => e.name)).toEqual([
      'Nexus-Learner',
    ]);
    expect(filterProjects(entries, { language: 'typescript', query: 'graphrag' })).toEqual([]);
  });
});
