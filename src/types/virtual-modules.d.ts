declare module 'virtual:species-index' {
  import type { SpeciesIndexEntry } from '@/lib/species-index';

  export const speciesIndex: readonly SpeciesIndexEntry[];
}

declare module 'virtual:image-credits' {
  import type { ImageCredits } from '@/lib/species-index';
  /** Generated at build time with the species index; loaded as its own chunk. */
  export const imageCredits: ImageCredits;
}
