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

## Options not taken

Owner decision (2026-11-23): neither for now, since the entry is within budget and Lighthouse
passes on every page. If the entry needs to shrink later, moving image credits out comes first.

- **Move image credits out of the index** and load them with each species record, or as a
  separate chunk for the credits page: about 9 kB gzip off the entry. Cards and the drawer would
  then show the credit once the record (or chunk) has loaded.
- **Split the index's Polish text** into the Polish chunk: a few kB off the entry for English
  visitors, at the cost of a second index shape to build and validate.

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
the index (see "Options not taken").
