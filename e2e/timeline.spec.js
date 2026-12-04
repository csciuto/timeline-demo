const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

// Tests shouldn't depend on Google Fonts being reachable.
test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  return errors;
}

const year = (page, y) => page.locator(`section.year[id="${y}"]`);
const shownTiles = (page) => page.locator('.tile:visible');

test('every year from 1950 to 2025 is on the page, without errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  const sections = page.locator('section.year');
  await expect(sections).toHaveCount(76);
  await expect(sections.first().locator('h2')).toHaveText('1950');
  await expect(sections.last().locator('h2')).toHaveText('2025');
  for (let y = 1950; y <= 2025; y++) expect(await year(page, y).locator('.tile').count(), String(y)).toBeGreaterThanOrEqual(5);
  await expect(page.locator('#count')).toHaveText(/^[\d,]+ items$/);
  expect(errors).toEqual([]);
});

test('no sideways scrolling', async ({ page }) => {
  await page.goto('/#1985');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('no serious accessibility problems', async ({ page }) => {
  await page.goto('/#1969');
  await expect(page.locator('.tile').first()).toBeAttached();
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('footer shows a contact, the version and a link back to the projects page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#credits')).toContainText('corey.sciuto+timeline@gmail.com');
  await expect(page.locator('.version')).toHaveText(/^(dev|v1\.\d+)$/);
  await expect(page.locator('a[href="https://corey.sciu.to/projects/"]')).toBeAttached();
});
