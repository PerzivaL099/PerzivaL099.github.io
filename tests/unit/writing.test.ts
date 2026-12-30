import { describe, expect, it } from 'vitest';
import {
  filterEntries,
  getUniqueTags,
  sortEntriesByDate,
  type WritingSummary,
} from '../../src/lib/writing';

const FIXTURES: WritingSummary[] = [
  {
    id: 'older-thought',
    data: {
      title: 'Writing in Public',
      subtitle: 'Durable leverage',
      description: 'Reflections on clear technical writing.',
      category: 'thoughts',
      publishedAt: new Date('2026-11-10T00:00:00Z'),
      tags: ['Writing', 'career'],
      featured: false,
      draft: false,
    },
  },
  {
    id: 'attention-paper',
    data: {
      title: 'Attention Is All You Need',
      description: 'Transformers and scaled dot-product attention.',
      category: 'paper-notes',
      publishedAt: new Date('2026-12-29T00:00:00Z'),
      tags: ['Transformers', 'llm', 'writing'],
      featured: true,
      draft: false,
    },
  },
  {
    id: 'astro-log',
    data: {
      title: 'Building This Notebook',
      description: 'Astro 5 static SSG with GitHub sync.',
      category: 'project-log',
      publishedAt: new Date('2026-12-15T00:00:00Z'),
      tags: ['astro', 'github'],
      featured: true,
      draft: false,
    },
  },
];

describe('writing helpers', () => {
  it('sorts entries newest first without mutating input', () => {
    const sorted = sortEntriesByDate(FIXTURES);
    expect(sorted.map((e) => e.id)).toEqual(['attention-paper', 'astro-log', 'older-thought']);
    expect(FIXTURES[0].id).toBe('older-thought');
  });

  it('returns deduplicated sorted lowercase tags', () => {
    expect(getUniqueTags(FIXTURES)).toEqual([
      'astro',
      'career',
      'github',
      'llm',
      'transformers',
      'writing',
    ]);
  });

  it('filters by category, tag, and case-insensitive search query', () => {
    expect(filterEntries(FIXTURES, { category: 'paper-notes' }).map((e) => e.id)).toEqual([
      'attention-paper',
    ]);

    expect(filterEntries(FIXTURES, { tag: 'WRITING' }).map((e) => e.id)).toEqual([
      'attention-paper',
      'older-thought',
    ]);

    expect(filterEntries(FIXTURES, { query: 'scaled dot-product' }).map((e) => e.id)).toEqual([
      'attention-paper',
    ]);

    expect(
      filterEntries(FIXTURES, { category: 'thoughts', query: 'durable' }).map((e) => e.id),
    ).toEqual(['older-thought']);

    expect(filterEntries(FIXTURES, { category: 'project-log', query: 'transformer' })).toEqual([]);
  });
});
