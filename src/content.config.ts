import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().min(5),
    subtitle: z.string().optional(),
    description: z.string().min(10),
    category: z.enum(['paper-notes', 'project-log', 'thoughts']),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).min(1),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    githubRepo: z.string().optional(),
    paper: z
      .object({
        title: z.string(),
        authors: z.string(),
        year: z.number().int(),
        venue: z.string(),
        url: z.string().url(),
      })
      .optional(),
  }),
});

export const collections = { writing };
