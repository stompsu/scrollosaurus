/**
 * After `vite build`, writes dist/<path>/index.html for every static route so GitHub Pages
 * serves deep links with a 200 status, in English and under pl/ in Polish (with lang="pl" in the
 * HTML, preloads of the Polish strings and letters, so the language is right before the app starts, and the
 * Polish web app manifest). Pages that show images also preload the image
 * credits, and species pages their main image.
 * dist/404.html renders the not-found page.
 */
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { STATIC_PATHS } from '../src/app/static-paths.ts';
import type { ImageManifest } from '../src/lib/schemas/images.ts';
import type { Species } from '../src/lib/schemas/species.ts';
import { DRAWER_IMAGE_SIZES, imageSrcSet } from '../src/lib/species-index.ts';

const DIST = join(import.meta.dirname, '..', 'dist');
const DATA = join(import.meta.dirname, '..', 'data');
const SPECIES_DIR = join(DATA, 'species');
const indexHtml = join(DIST, 'index.html');

// One page per species file: data/species/<slug>.json → /species/<slug>/.
const speciesPaths = (await readdir(SPECIES_DIR))
  .filter((f) => f.endsWith('.json'))
  .map((f) => `species/${f.slice(0, -'.json'.length)}`);
const paths = [...STATIC_PATHS, ...speciesPaths];

const html = await readFile(indexHtml, 'utf8');
if (!html.includes('<html lang="en">')) throw new Error('index.html has no <html lang="en">');

// The Polish strings are their own chunk (src/lib/i18n-pl.ts), loaded only on Polish pages. The
// Polish HTML preloads it next to the entry script, so the first render is already in Polish.
const assets = await readdir(join(DIST, 'assets'));
const entrySrc = /<script type="module" crossorigin src="([^"]*\/)assets\/[^"]+\.js">/.exec(html);
if (!entrySrc?.[1]) throw new Error('index.html has no module entry script');
const siteBase = entrySrc[1];

/** A modulepreload link for the one chunk called `name`; fails the build if there isn't exactly one. */
function preloadLink(name: string): string {
  const chunks = assets.filter((f) => new RegExp(`^${name}-[\\w-]+\\.js$`).test(f));
  if (chunks.length !== 1) {
    throw new Error(`Expected one ${name} chunk in dist/assets, found ${String(chunks.length)}`);
  }
  return `<link rel="modulepreload" crossorigin href="${siteBase}assets/${chunks[0] ?? ''}">`;
}

/** Preload links for the Polish letters of both fonts (src/styles/fonts), needed by any Polish page. */
function polishFontPreloads(): string {
  const fonts = assets.filter((f) => /-polish-wght-normal-[\w-]+\.woff2$/.test(f));
  if (fonts.length !== 2) {
    throw new Error(`Expected two Polish font files in dist/assets, found ${String(fonts.length)}`);
  }
  return fonts
    .map(
      (f) =>
        `<link rel="preload" as="font" type="font/woff2" href="${siteBase}assets/${f}" crossorigin="">`,
    )
    .join('\n  ');
}

function withPreload(page: string, link: string): string {
  return page.replace('</head>', `${link}\n  </head>`);
}

// Each language links its own web app manifest (scripts/vite-pwa.ts, ADR-0003).
const manifestLink = `<link rel="manifest" href="${siteBase}manifest.webmanifest">`;
if (!html.includes(manifestLink)) throw new Error('index.html has no web app manifest link');
const polishHtml = withPreload(
  html
    .replace('<html lang="en">', '<html lang="pl">')
    .replace(manifestLink, `<link rel="manifest" href="${siteBase}pl/manifest.webmanifest">`),
  `${preloadLink('i18n-pl')}\n  ${polishFontPreloads()}`,
);

// Pages with images wait for the image credits (src/lib/image-credits-loader.ts), so they preload
// that chunk. The about and not-found pages show no images.
const creditsPreload = preloadLink('image-credits-data');

/**
 * A species page's main image, preloaded so it downloads while the scripts do instead of after
 * them. Low priority: the page can't draw it before the scripts have run. AVIF only; a browser
 * without AVIF skips the preload.
 */
const imagePreloads = new Map<string, string>();
const manifest = JSON.parse(
  await readFile(join(DATA, 'generated', 'images.json'), 'utf8'),
) as ImageManifest;
for (const path of speciesPaths) {
  const file = join(DATA, `${path}.json`);
  const record = JSON.parse(await readFile(file, 'utf8')) as Species;
  const image = manifest[record.images[0]?.commonsFile ?? ''];
  if (!image) continue;
  const srcSet = imageSrcSet(siteBase, image, 'avif');
  imagePreloads.set(
    path,
    `<link rel="preload" as="image" type="image/avif" fetchpriority="low" imagesrcset="${srcSet}" imagesizes="${DRAWER_IMAGE_SIZES}">`,
  );
}

function pageHtml(path: string, page: string): string {
  if (path === 'about') return page;
  const withCredits = withPreload(page, creditsPreload);
  const imagePreload = imagePreloads.get(path);
  return imagePreload ? withPreload(withCredits, imagePreload) : withCredits;
}

await copyFile(indexHtml, join(DIST, '404.html'));
for (const path of ['', ...paths]) {
  for (const [root, page] of [
    [DIST, html],
    [join(DIST, 'pl'), polishHtml],
  ] as const) {
    const dir = join(root, path);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), pageHtml(path, page));
  }
}
// Tell GitHub Pages not to run Jekyll over the output.
await writeFile(join(DIST, '.nojekyll'), '');

console.log(
  `✓ Wrote index.html for ${String(STATIC_PATHS.length)} route(s) and ${String(speciesPaths.length)} species, in English and Polish, + 404.html`,
);
