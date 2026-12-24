import { useTranslation } from 'react-i18next';
import { useLocalize } from '@/lib/lang';
import { imageSrcSet, type SpeciesImage } from '@/lib/species-index';

const BASE = import.meta.env.BASE_URL;

interface SpeciesPictureProps {
  image: SpeciesImage;
  /** The `sizes` attribute: how wide the image is drawn, so the browser picks a file. */
  sizes: string;
  className?: string;
  /** Eager for the drawer's main image; lazy everywhere else. */
  loading?: 'eager' | 'lazy';
  /** Decorative copies (a thumbnail next to the species name) pass true. */
  decorative?: boolean;
}

/**
 * A self-hosted Commons image (joined with its credit, see `withCredit`) as AVIF with a WebP
 * fallback, sized by `srcset`. Width and height reserve its space, and a tiny blurred copy shows
 * until it loads.
 */
export function SpeciesPicture({
  image,
  sizes,
  className,
  loading = 'lazy',
  decorative = false,
}: SpeciesPictureProps) {
  const localize = useLocalize();
  const largest = image.widths[image.widths.length - 1] ?? image.width;
  return (
    // Keyed, so a new image starts empty: a reused <img> keeps the old picture until the new file
    // arrives, under the new image's credit.
    <picture key={image.basename}>
      <source type="image/avif" srcSet={imageSrcSet(BASE, image, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={imageSrcSet(BASE, image, 'webp')} sizes={sizes} />
      <img
        className={`sc-picture${className ? ` ${className}` : ''}`}
        src={`${BASE}${image.basename}-${String(largest)}.webp`}
        width={image.width}
        height={image.height}
        alt={decorative ? '' : localize(image.alt)}
        loading={loading}
        decoding="async"
        style={{ backgroundImage: `url("${image.placeholder}")` }}
        data-testid="species-image"
      />
    </picture>
  );
}

/** Stands in for an image whose credit didn't load: an image is never shown without one. */
export function CreditUnavailable() {
  const { t } = useTranslation();
  return (
    <span className="sc-credit" data-testid="credit-unavailable">
      {t('image.creditUnavailable')}
    </span>
  );
}

/** The work's title for attribution: the Commons file name without "File:" and the extension. */
export function imageTitle(image: Pick<SpeciesImage, 'commonsFile'>): string {
  return image.commonsFile.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '');
}

/**
 * "Image: “Title” by Jane Doe, CC BY-SA 4.0, via Wikimedia Commons", with the licence and source
 * linked (title, author, licence and source, as CC licences ask). The compact form drops the title.
 */
export function ImageCredit({
  image,
  compact = false,
}: {
  image: SpeciesImage;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const who = image.attribution ?? image.author;
  const title = imageTitle(image);
  return (
    <span className={`sc-credit${compact ? ' sc-credit--compact' : ''}`} data-testid="image-credit">
      {compact ? t('image.creditCompact', { who }) : t('image.credit', { title, who })}
      {image.licenseUrl ? (
        <a href={image.licenseUrl} rel="license noreferrer">
          {image.license}
        </a>
      ) : (
        image.license
      )}
      {t('image.via')}
      <a href={image.sourceUrl} rel="noreferrer">
        {t('image.commons')}
        <span className="sr-only">{t('image.filePage', { title })}</span>
      </a>
    </span>
  );
}

/** "Mounted skeleton", plus the image's note when it has one (a related species, a debated pose). */
export function ImageContext({ image }: { image: SpeciesImage }) {
  const { t } = useTranslation();
  const localize = useLocalize();
  return (
    <span className="sc-image-context" data-testid="image-context">
      {t(`imageKind.${image.kind}`)}
      {image.note && <>. {localize(image.note)}</>}
    </span>
  );
}
