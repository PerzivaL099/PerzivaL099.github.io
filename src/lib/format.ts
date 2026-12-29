export type WritingCategory = 'paper-notes' | 'project-log' | 'thoughts';

export interface CategoryMeta {
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const CATEGORY_META: Record<WritingCategory, CategoryMeta> = {
  'paper-notes': {
    label: 'Paper Notes',
    shortLabel: 'Paper',
    description: 'Deep dives, derivations, and interactive intuition for foundational papers.',
    badgeClass: 'badge-paper',
  },
  'project-log': {
    label: 'Project Logs',
    shortLabel: 'Log',
    description: 'Architecture records, trade-offs, and build-in-public progress notes.',
    badgeClass: 'badge-log',
  },
  thoughts: {
    label: 'Thoughts',
    shortLabel: 'Essay',
    description: 'Reflections on software engineering, systems thinking, and learning.',
    badgeClass: 'badge-thought',
  },
};

const WORDS_PER_MINUTE = 220;

/**
 * Estimates reading time in minutes from raw Markdown/MDX text.
 * Strips frontmatter, code fences, LaTeX commands, and HTML/JSX tags so
 * mathematical or markup-heavy posts do not inflate the word count.
 */
export function estimateReadingTime(rawContent: string): number {
  const withoutFrontmatter = rawContent.replace(/^---[\s\S]*?---/, '');
  const withoutCode = withoutFrontmatter.replace(/```[\s\S]*?```/g, ' ');
  const withoutJsx = withoutCode.replace(/<[^>]+>/g, ' ');
  const withoutMathDelims = withoutJsx.replace(/\$\$[\s\S]*?\$\$/g, ' math ').replace(/\$[^$]+\$/g, ' math ');
  const cleaned = withoutMathDelims.replace(/[#*_`>[\]()]/g, ' ').trim();

  if (!cleaned) return 1;
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

/**
 * Formats a date using UTC components so local server timezones never shift
 * ISO frontmatter dates (e.g. `2026-12-29`) off by a day.
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Formats a date as month + year in UTC (e.g. `Dec 2026`).
 */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Returns the UTC ISO date prefix (`YYYY-MM-DD`) for `<time datetime="...">`.
 */
export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
