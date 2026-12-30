import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { sortEntriesByDate } from '../lib/writing';

export async function GET(context: APIContext) {
  const entries = sortEntriesByDate(
    await getCollection('writing', ({ data }) => !data.draft),
  );

  return rss({
    title: 'Mario Estrada — Engineering Log & Research Notebook',
    description:
      'Paper notes, build-in-public project logs, and essays on systems engineering and machine learning.',
    site: context.site ?? 'https://perzival099.github.io',
    items: entries.map((entry) => ({
      title: entry.data.title,
      pubDate: entry.data.publishedAt,
      description: entry.data.description,
      categories: [entry.data.category, ...entry.data.tags],
      link: `/writing/${entry.id}/`,
    })),
    customData: '<language>en-us</language>',
  });
}
