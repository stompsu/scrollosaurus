import { use } from 'react';
import { readable } from './readable-promise';
import type { ImageCredits, IndexImage, SpeciesImage } from './species-index';

/** How long a page waits for the credits before it renders without images, ms. */
export const CREDITS_TIMEOUT_MS = 2000;

let loading: Promise<ImageCredits | null> | undefined;

/**
 * Loads the image credits (once; later calls return the same promise). It never rejects: if the
 * chunk fails or takes longer than {@link CREDITS_TIMEOUT_MS} it gives null, for the rest of this
 * page load, and the site works without images. An image is never shown without its credit
 * (ADR-0002 §4), and images don't pop in late and move the page.
 */
export function loadImageCredits(): Promise<ImageCredits | null> {
  loading ??= readable(
    new Promise<ImageCredits | null>((resolve) => {
      const giveUp = () => {
        resolve(null);
      };
      const timer = setTimeout(giveUp, CREDITS_TIMEOUT_MS);
      import('./image-credits-data')
        .then(({ imageCredits }) => {
          resolve(imageCredits);
        }, giveUp)
        .finally(() => {
          clearTimeout(timer);
        });
    }),
  );
  return loading;
}

/**
 * The image credits, or null when they couldn't be loaded. Suspends until that is known. Pages that
 * may show an image call it themselves, so a card appearing later never suspends the whole page.
 */
export function useImageCredits(): ImageCredits | null {
  return use(loadImageCredits());
}

/** An index image joined with its credit, the only form `SpeciesPicture` accepts; null without one. */
export function withCredit(
  image: IndexImage | undefined,
  credits: ImageCredits | null,
): SpeciesImage | null {
  const credit = image && credits?.[image.basename];
  return credit ? { ...image, ...credit } : null;
}
