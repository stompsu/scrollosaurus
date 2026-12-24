# Entry bundle

`tests/e2e/bundle.spec.ts` fails the e2e run if the entry chunk grows past its gzip budget
(211 kB, Node zlib at its default level, kB = 1000 bytes; this reads about 2 kB below the figure
`vite build` prints). Raise it only with a reason in the PR.

## Phase 6.1 measurement

`vite build` reported the entry at 212.8 kB gzip after Phase 6 and 209.9 kB after the Polish
strings moved to their own chunk (`i18n-pl-*.js`, 4.3 kB gzip, loaded only on `/pl/` pages). By the
test's own count the entry is 208.1 kB.

What is in it, from the build's source maps, in KiB (gzip is measured per part on its own, so the
parts don't add up to the total):

| Part                                                        | Raw    | Gzip alone |
| ----------------------------------------------------------- | ------ | ---------- |
| react-dom                                                   | 202 kB | 62 kB      |
| Species index (`virtual:species-index`, 103 species)        | 118 kB | 25 kB      |
| — of which image credits (`images` arrays)                  | 36 kB  | 9 kB       |
| — of which Polish text (name meanings, alt text)            | 13 kB  | —          |
| react-router                                                | 94 kB  | 30 kB      |
| i18next + react-i18next                                     | 54 kB  | 17 kB      |
| d3 (selection, transition, zoom, color, interpolate, scale) | 61 kB  | 21 kB      |
| minisearch                                                  | 17 kB  | 6 kB       |
| App code in `src/` (largest: Timeline, engine, drawer)      | 82 kB  | 25 kB      |

Of the growth since Phase 5 (166.8 kB), i18next (new in Phase 6) accounts for about 17 kB, and the
species index, which grew from 34 to 103 species, for most of the rest (the Phase 5 index wasn't
measured separately). The UI strings themselves were about 4 kB.

## Options

Owner decision (2026-11-23): neither for now; if the entry needs to shrink later, moving image
credits out comes first. That was done in December 2026 (see "Image credits in their own chunk").

- **Done: move image credits out of the index.** The 9 kB in the table above is the credits
  compressed on their own; taking them out of the entry saves less, as measured below.
- **Not taken: split the index's Polish text** (name meanings, alt text) into the Polish chunk.
  Measured at 107 species: about 4.4 kB off the entry and 0.07 kB less per new species, at the cost
  of a second index shape to build and validate.

## Phase 6.2 measurement (installable, offline)

The entry is 209.1 kB by the test's count (+1.0 kB): the update notice, its strings and the small
store in `src/lib/pwa.ts`. Registration is its own chunk (`pwa-register-*.js`, 0.5 kB gzip) loaded
after the `load` event, and `sw.js` (3.2 kB gzip) is fetched by the browser, not the page. The budget
stays at 211 kB. See ADR-0003.

## Species batch 5 measurement (107 species)

The entry is 210.4 kB by the test's count on a Mac and about 0.4 kB more on CI: the bundle is identical,
but Node's zlib compresses it slightly less on Linux x64. **CI's figure is the one that has to pass**, so
leave at least 0.5 kB of room when measuring on a Mac. (The first version read 210.8 kB locally and
failed on CI at 211.2 kB; shortening the new species' alt texts and image notes, which the index carries,
fixed it.)

The four species added about 1.3 kB, or 0.3 kB each; older species average about 0.25 kB. **The next
species will not fit** until the entry shrinks. The owner's first option is moving image credits out of
the index (see "Options").

## Image credits in their own chunk (107 species)

Image credits, image notes, Commons file names and blur placeholders moved from the species index to
`image-credits-data-*.js`. What each step saves, measured on the entry with Node 26.12 on macOS just
before the last texts of batch 5 were shortened:

| Left out of the entry                                | Entry    | Per new species |
| ---------------------------------------------------- | -------- | --------------- |
| Nothing                                              | 210.8 kB | 0.42 kB         |
| Author, attribution, licence and links               | 207.3 kB | 0.38 kB         |
| Those, image notes and Commons file names            | 205.0 kB | 0.25 kB         |
| **All of those and blur placeholders (what we did)** | 198.5 kB | 0.21 kB         |

With the loading code, the entry is **198.7 kB** by the test's count on macOS, and about 199.2 kB on
CI, whose zlib compresses the same file about 0.44 kB less. Plan against CI's figure. That leaves about
11.8 kB: 20 more species need about 4 kB. The credits chunk is 13.2 kB and grows with each species too.

Pages that show images still download both, so this moves bytes more than it removes them. A second
check in `tests/e2e/bundle.spec.ts` therefore holds the entry plus the credits chunk within 225 kB
(212.0 kB now on macOS). Raise either limit only with a reason in the PR.

## Species batch 6 measurement (112 species)

The entry is 199.7 kB on macOS (about 200.2 kB on CI) after five more species, 0.2 kB each as predicted. Entry plus credits: 213.8 kB
(limit 225 kB).

## Species batch 7 measurement (117 species)

The entry is 200.7 kB on macOS (about 201.1 kB on CI) after five more species, 0.2 kB each. Entry plus
credits: 215.6 kB (limit 225 kB).

## Species batch 8 measurement (122 species)

The entry is 201.6 kB on macOS (about 202.1 kB on CI) after five more species, 0.2 kB each. Entry plus
credits: 217.8 kB (limit 225 kB).

## Polish letters in their own font files

Since the credits chunk, `/pl/species/tyrannosaurus/` had scored 88 in CI's Lighthouse run (gate 90), on
`main` too. The earlier 95 was flattering: the first render came late enough for the service worker to
serve the fonts and image from its cache, so Lighthouse counted them as free. Polish pages now load 12 kB
of Polish letters instead of 53 kB of extended Latin (`src/styles/fonts`): 88–90 → 91–92 locally.
Measured but not done: a 720 px size of every image would add about one more point.
