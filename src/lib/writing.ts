import type { WritingCategory } from './format';

export interface WritingSummary {
  id: string;
  data: {
    title: string;
    subtitle?: string;
    description: string;
    category: WritingCategory;
    publishedAt: Date;
    tags: string[];
    featured: boolean;
    draft: boolean;
  };
}

export interface WritingFilterOptions {
  category?: string;
  tag?: string;
  query?: string;
}

export function sortEntriesByDate<T extends WritingSummary>(entries: T[]): T[] {
  return [...entries].sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export function getUniqueTags<T extends WritingSummary>(entries: T[]): string[] {
  const tags = new Set<string>();
  for (const entry of entries) {
    for (const tag of entry.data.tags) {
      tags.add(tag.toLowerCase());
    }
  }
  return [...tags].sort((a, b) => a.localeCompare(b));
}

export function filterEntries<T extends WritingSummary>(
  entries: T[],
  options: WritingFilterOptions = {},
): T[] {
  const category = options.category?.trim().toLowerCase() ?? '';
  const tag = options.tag?.trim().toLowerCase() ?? '';
  const query = options.query?.trim().toLowerCase() ?? '';

  return sortEntriesByDate(entries).filter((entry) => {
    if (category && category !== 'all' && entry.data.category !== category) {
      return false;
    }

    if (tag && !entry.data.tags.some((t) => t.toLowerCase() === tag)) {
      return false;
    }

    if (query) {
      const haystack = [
        entry.data.title,
        entry.data.subtitle ?? '',
        entry.data.description,
        entry.data.category,
        ...entry.data.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}
