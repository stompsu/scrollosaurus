import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SPECIES_DIR = join(import.meta.dirname, '..', '..', 'data', 'species');
const listed = readdirSync(SPECIES_DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(SPECIES_DIR, f), 'utf8')) as { images: unknown[] })
  .reduce((n, s) => n + s.images.length, 0);

let consoleErrors: string[] = [];
test.beforeEach(({ page }) => {
  consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));
});
test.afterEach(() => {
  expect(consoleErrors).toEqual([]);
});

test('/credits credits every image, and every image loads', async ({ page }) => {
  await page.goto('credits');
  const items = page.getByTestId('image-credits').getByRole('listitem');
  await expect(items).toHaveCount(listed);
  for (const item of await items.all()) {
    const credit = item.getByTestId('image-credit');
    await expect(credit).toContainText(
      /^Image: “.+” by .+, (Public domain|CC0|CC BY(-SA)? [\d.]+)/,
    );
    await expect(credit.getByRole('link', { name: 'Wikimedia Commons' })).toHaveAttribute(
      'href',
      /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
    );
    const img = item.locator('img');
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('the drawer shows the species image with its credit right below it', async ({ page }) => {
  await page.goto('species/tyrannosaurus');
  const drawer = page.getByTestId('species-drawer');
  const img = drawer.getByTestId('species-image');
  await expect(img).toHaveAttribute('alt', /Tyrannosaurus/);
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const credit = drawer.getByTestId('image-credit');
  await expect(credit).toContainText('CC BY-SA 3.0');
  await expect(credit.getByRole('link', { name: 'CC BY-SA 3.0' })).toHaveAttribute(
    'href',
    /creativecommons\.org\/licenses\/by-sa\/3\.0/,
  );
  const imgBox = await img.boundingBox();
  const creditBox = await credit.boundingBox();
  if (!imgBox || !creditBox) throw new Error('image or credit not rendered');
  expect(creditBox.y).toBeGreaterThanOrEqual(imgBox.y + imgBox.height - 1);
  expect(creditBox.y - (imgBox.y + imgBox.height)).toBeLessThan(40);
});

test('images reserve their space before they load', async ({ page }) => {
  await page.route('**/images/**', (route) => route.abort());
  await page.goto('species/stegosaurus');
  const box = await page.getByTestId('species-drawer').getByTestId('species-image').boundingBox();
  expect(box?.height ?? 0).toBeGreaterThan(100);
  // Blocking the files above logs network errors on purpose.
  consoleErrors = [];
});

test('the drawer says what an image shows, including when it is a related species', async ({
  page,
}) => {
  await page.goto('species/mamenchisaurus');
  const context = page.getByTestId('species-drawer').getByTestId('image-context');
  await expect(context).toContainText('Mounted skeleton');
  await expect(context).toContainText('Mamenchisaurus hochuanensis, a related species');
  await page.goto('species/oviraptor');
  await expect(page.getByTestId('species-drawer').getByTestId('image-context')).toHaveText(
    /^Life reconstruction/,
  );
});

test.describe('when the image credits chunk', () => {
  const CHUNK = '**/assets/image-credits-data-*.js';

  test('fails, no image is shown and the page says why', async ({ page }) => {
    await page.route(CHUNK, (route) => route.abort());
    for (const [path, message] of [
      ['', 'Images aren’t shown because their credits couldn’t be loaded.'],
      ['credits', 'Images aren’t shown because their credits couldn’t be loaded.'],
      ['species/tyrannosaurus', 'Images aren’t shown because their credits couldn’t be loaded.'],
      ['pl/species/tyrannosaurus', 'Ilustracje nie są wyświetlane'],
    ] as const) {
      await page.goto(path);
      await expect(page.getByTestId('credit-unavailable').last()).toContainText(message);
      await expect(page.getByTestId('species-image')).toHaveCount(0);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
    // Everything else works: the drawer still loads the species' own record.
    await expect(
      page.getByTestId('species-drawer').getByRole('heading', { name: 'Źródła' }),
    ).toBeVisible();
    // The aborted requests log errors on purpose.
    consoleErrors = [];
  });

  test('stalls, the page opens without images after a short wait', async ({ page }) => {
    await page.route(CHUNK, () => undefined);
    await page.goto('species/tyrannosaurus', { waitUntil: 'commit' });
    await expect(page.getByTestId('species-drawer').getByTestId('credit-unavailable')).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByTestId('species-image')).toHaveCount(0);
  });

  test('is slow, images and credits appear together and nothing shifts', async ({ page }) => {
    await page.route(CHUNK, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    });
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number; uncredited: number };
      w.shift = 0;
      w.uncredited = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.shift += (e as unknown as { value: number }).value;
      }).observe({ type: 'layout-shift', buffered: true });
      const count = (id: string) => document.querySelectorAll(`[data-testid="${id}"]`).length;
      new MutationObserver(() => {
        if (count('species-image') > count('image-credit')) w.uncredited++;
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('species/tyrannosaurus');
    const drawer = page.getByTestId('species-drawer');
    await expect(drawer.getByTestId('image-credit')).toBeVisible();
    await expect(drawer.getByRole('heading', { name: 'Sources' })).toBeVisible();
    const seen = await page.evaluate(() => {
      const w = window as unknown as { shift: number; uncredited: number };
      return { shift: w.shift, uncredited: w.uncredited };
    });
    expect(seen.uncredited).toBe(0);
    expect(seen.shift).toBeLessThan(0.01);
  });
});
