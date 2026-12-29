import { describe, expect, it } from 'vitest';
import {
  CATEGORY_META,
  estimateReadingTime,
  formatDate,
  formatIsoDate,
  formatShortDate,
} from '../../src/lib/format';

describe('format utilities', () => {
  it('estimates at least 1 minute for empty or short entries', () => {
    expect(estimateReadingTime('')).toBe(1);
    expect(estimateReadingTime('Hello world')).toBe(1);
  });

  it('scales reading time for longer prose and strips frontmatter/code fences', () => {
    const frontmatter = `---\ntitle: Test\ndescription: ${'word '.repeat(500)}\n---\n`;
    const body = `${'attention '.repeat(450)}\n\`\`\`ts\n${'const x = 1;\n'.repeat(200)}\`\`\``;
    const minutes = estimateReadingTime(frontmatter + body);
    expect(minutes).toBe(3);
  });

  it('formats dates deterministically in UTC without off-by-one shifts', () => {
    const date = new Date('2026-12-29T00:00:00Z');
    expect(formatDate(date)).toBe('Dec 29, 2026');
    expect(formatShortDate(date)).toBe('Dec 2026');
    expect(formatIsoDate(date)).toBe('2026-12-29');
  });

  it('exposes metadata for every writing category', () => {
    expect(Object.keys(CATEGORY_META).sort()).toEqual(['paper-notes', 'project-log', 'thoughts']);
    for (const meta of Object.values(CATEGORY_META)) {
      expect(meta.label.length).toBeGreaterThan(0);
      expect(meta.badgeClass.startsWith('badge-')).toBe(true);
    }
  });
});
