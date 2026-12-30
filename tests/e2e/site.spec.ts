import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? '';
const CAPTURE_SCREENSHOTS = process.env.CAPTURE_SCREENSHOTS === '1' && SCREENSHOT_DIR.length > 0;

const CORE_ROUTES = [
  '/',
  '/writing/',
  '/writing/attention-is-all-you-need/',
  '/projects/',
  '/about/',
  '/rss.xml',
  '/404.html',
];

test.describe('PerzivaL099.github.io E2E', () => {
  test('serves core routes with HTTP 200 and zero runtime errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    for (const route of CORE_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response, `Expected response for ${route}`).not.toBeNull();
      expect(response?.status(), `Expected HTTP 200 for ${route}`).toBe(200);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('toggles Paper/Obsidian Ink theme and persists across reload', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    const toggle = page.getByTestId('theme-toggle');
    await expect(toggle).toBeVisible();

    if (CAPTURE_SCREENSHOTS && initialTheme === 'light') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-light.png'), fullPage: true });
    }

    await toggle.click();
    const toggledTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(toggledTheme).not.toBe(initialTheme);

    await page.reload({ waitUntil: 'networkidle' });
    const persistedTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(persistedTheme).toBe(toggledTheme);

    if (CAPTURE_SCREENSHOTS) {
      if (persistedTheme === 'dark') {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-dark.png'), fullPage: true });
      } else {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-light.png'), fullPage: true });
        await page.getByTestId('theme-toggle').click();
        await page.waitForTimeout(150);
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-dark.png'), fullPage: true });
      }
    }
  });

  test('filters writing entries by search query and category tabs', async ({ page }) => {
    await page.goto('/writing/', { waitUntil: 'domcontentloaded' });

    const count = page.getByTestId('writing-count');
    await expect(count).toHaveText('3');

    await page.locator('[data-filter-category="paper-notes"]').click();
    await expect(count).toHaveText('1');

    await page.locator('[data-filter-category="all"]').click();
    await expect(count).toHaveText('3');

    await page.locator('#writing-search').fill('public');
    const filteredCount = Number(await count.textContent());
    expect(filteredCount).toBeGreaterThanOrEqual(1);
    expect(filteredCount).toBeLessThan(3);
  });

  test('renders KaTeX math, SVG diagram, and interactive Attention Explorer', async ({ page }) => {
    await page.goto('/writing/attention-is-all-you-need/', { waitUntil: 'networkidle' });

    const katexCount = await page.locator('.katex').count();
    expect(katexCount).toBeGreaterThan(10);

    await expect(page.locator('figure svg')).toBeVisible();

    const explorer = page.getByTestId('attention-explorer');
    await expect(explorer).toBeVisible();

    const activeToken = explorer.getByTestId('attention-active-token');
    await expect(activeToken).toContainText('it');

    // Click another token and verify active token updates
    await explorer.locator('[data-token-index="5"]').click();
    await expect(activeToken).toContainText('street');

    // Switch attention head tab
    await explorer.locator('[data-head-id="syntactic"]').click();
    await expect(activeToken).toContainText('cross');

    // Move scaling slider and verify Shannon entropy increases when softened
    const entropyEl = explorer.getByTestId('attention-entropy');
    const slider = explorer.getByTestId('attention-scale-slider');

    await slider.fill('0.35');
    await slider.dispatchEvent('input');
    const sharpEntropy = Number(await entropyEl.textContent());

    await slider.fill('2.5');
    await slider.dispatchEvent('input');
    const softEntropy = Number(await entropyEl.textContent());

    expect(softEntropy).toBeGreaterThan(sharpEntropy);

    if (CAPTURE_SCREENSHOTS) {
      // Reset to default view for screenshot
      await explorer.locator('[data-head-id="coreference"]').click();
      await slider.fill('1.0');
      await slider.dispatchEvent('input');
      await explorer.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'attention-entry.png') });
    }
  });

  test('displays featured projects and filters GitHub repository directory', async ({ page }) => {
    await page.goto('/projects/', { waitUntil: 'networkidle' });

    const featuredCount = await page.locator('[data-featured-projects] [data-project-card]').count();
    expect(featuredCount).toBeGreaterThanOrEqual(4);

    const countEl = page.getByTestId('project-count');
    const totalRepos = Number(await countEl.textContent());
    expect(totalRepos).toBeGreaterThanOrEqual(6);

    if (CAPTURE_SCREENSHOTS) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'projects-desktop.png'), fullPage: true });
    }

    await page.locator('[data-lang-filter="python"]').click();
    const pythonCount = Number(await countEl.textContent());
    expect(pythonCount).toBeGreaterThanOrEqual(1);
    expect(pythonCount).toBeLessThan(totalRepos);

    await page.locator('[data-lang-filter="all"]').click();
    await page.locator('#project-search').fill('Nexus');
    const searchCount = Number(await countEl.textContent());
    expect(searchCount).toBeGreaterThanOrEqual(1);
    expect(searchCount).toBeLessThan(totalRepos);
  });

  test('has no horizontal overflow on desktop and mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of ['/', '/writing/', '/writing/attention-is-all-you-need/', '/projects/', '/about/']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Desktop overflow detected on ${route}`).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ['/', '/writing/', '/writing/attention-is-all-you-need/', '/projects/', '/about/']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Mobile overflow detected on ${route}`).toBe(false);
    }

    if (CAPTURE_SCREENSHOTS) {
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-home.png'), fullPage: true });
    }
  });
});
