import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ImageCredits } from '@/lib/species-index';

/** The loader keeps its result for the page's life, so each test takes a fresh copy of the modules. */
beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  vi.doUnmock('@/lib/image-credits-data');
  vi.useRealTimers();
});

const failChunk = () => {
  vi.doMock('@/lib/image-credits-data', () => {
    throw new Error('chunk failed');
  });
};

describe('loadImageCredits', () => {
  it('has a complete credit for every image in the index', async () => {
    const { loadImageCredits, withCredit } = await import('@/lib/image-credits-loader');
    const { species } = await import('@/lib/species');
    const credits = await loadImageCredits();
    const images = species.flatMap((s) => s.images);
    expect(images.length).toBeGreaterThan(100);
    for (const image of images) {
      const shown = withCredit(image, credits);
      expect(shown, image.basename).not.toBeNull();
      expect(shown?.author).toBeTruthy();
      expect(shown?.license).toBeTruthy();
      expect(shown?.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(shown?.licenseUrl ?? shown?.license).toMatch(/^https:|^public domain/i);
    }
    expect(Object.keys(credits ?? {})).toHaveLength(new Set(images.map((i) => i.basename)).size);
  });

  it('keeps credits out of the index', async () => {
    const { species } = await import('@/lib/species');
    for (const image of species.flatMap((s) => s.images)) {
      expect(Object.keys(image).sort()).toEqual(
        ['alt', 'basename', 'height', 'kind', 'width', 'widths'].sort(),
      );
    }
  });

  it('gives null, not an error, when the chunk fails', async () => {
    failChunk();
    const { loadImageCredits } = await import('@/lib/image-credits-loader');
    await expect(loadImageCredits()).resolves.toBeNull();
  });

  it('gives null after the timeout, and stays null if the chunk arrives later', async () => {
    const requested = vi.fn();
    let arrive: (m: { imageCredits: ImageCredits }) => void = () => undefined;
    vi.doMock(
      '@/lib/image-credits-data',
      () =>
        new Promise((resolve) => {
          arrive = resolve;
          requested();
        }),
    );
    const { loadImageCredits, CREDITS_TIMEOUT_MS } = await import('@/lib/image-credits-loader');
    vi.useFakeTimers();
    const result = loadImageCredits();
    await vi.waitFor(() => {
      expect(requested).toHaveBeenCalled();
    });
    await vi.advanceTimersByTimeAsync(CREDITS_TIMEOUT_MS);
    await expect(result).resolves.toBeNull();
    arrive({ imageCredits: {} });
    await vi.advanceTimersByTimeAsync(0);
    await expect(loadImageCredits()).resolves.toBeNull();
  });
});

describe('images without a loaded credit', () => {
  it('are not shown on the card or in the drawer, which say why', async () => {
    failChunk();
    const { loadImageCredits } = await import('@/lib/image-credits-loader');
    await loadImageCredits();
    const { SpeciesCard, SpeciesDrawer } = await import('@/features/species');
    const { species } = await import('@/lib/species');
    const item = species.find((s) => s.slug === 'tyrannosaurus');
    if (!item) throw new Error('no tyrannosaurus');
    render(
      <MemoryRouter>
        <SpeciesCard item={item} />
        <SpeciesDrawer
          item={item}
          all={species}
          hrefFor={(s) => `/species/${s}`}
          onClose={() => undefined}
          onShowNonDinosaurs={() => undefined}
        />
      </MemoryRouter>,
    );
    for (const id of ['species-card', 'species-drawer']) {
      const box = within(screen.getByTestId(id));
      expect(box.queryByTestId('species-image')).toBeNull();
      expect(box.queryByTestId('image-credit')).toBeNull();
      expect(box.getByTestId('credit-unavailable')).toHaveTextContent(/credits couldn’t be loaded/);
    }
  });
});
