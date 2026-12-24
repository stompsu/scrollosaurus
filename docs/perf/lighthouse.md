# Lighthouse

Measured by `pnpm lighthouse` on the production build, served like GitHub Pages (gzip, no SPA
fallback), with Lighthouse's default mobile emulation (Moto G Power class, slow 4G, 4× CPU
slowdown). CI runs the same check on every pull request and fails if Performance drops below 90
on any page. The table below is rewritten by each local run.

<!-- lighthouse:start -->

| Page                       | Performance | Accessibility | Best practices | SEO | LCP   | TBT   | CLS |
| -------------------------- | ----------- | ------------- | -------------- | --- | ----- | ----- | --- |
| /                          | 95          | 100           | 100            | 100 | 2.9 s | 40 ms | 0   |
| /species/tyrannosaurus/    | 93          | 100           | 100            | 100 | 3.2 s | 30 ms | 0   |
| /credits/                  | 100         | 100           | 100            | 100 | 0.9 s | 20 ms | 0   |
| /pl/                       | 94          | 100           | 100            | 100 | 3.1 s | 30 ms | 0   |
| /pl/species/tyrannosaurus/ | 91          | 100           | 100            | 100 | 3.6 s | 40 ms | 0   |

<!-- lighthouse:end -->

## Image credits chunk (December 2026)

Moving the credits out of the entry adds a request that pages with images wait for, and changes how
Lighthouse simulates the Polish pages. Before, React showed an empty page for about 300 ms while the
Polish strings loaded; now the first render waits for the strings and credits directly. The largest
paint really happens earlier (observed 477 → 160 ms unthrottled on `/pl/species/tyrannosaurus/`), but
the simulated score dropped from 95 to 88, below the CI gate. Preloading each species page's
main image brought it back above.

LCP on the Tyrannosaurus pages, one run each:

| Build                          | Simulated, EN | Simulated, PL | Real throttling, EN | Real throttling, PL |
| ------------------------------ | ------------- | ------------- | ------------------- | ------------------- |
| `main` before                  | 3.4 s (92)    | 2.8 s (95)    | 4.7 s               | 4.9 s               |
| Credits chunk                  | 3.5 s (91)    | 3.9 s (88)    | 4.7 s               | 5.0 s               |
| Credits chunk, image preloaded | 3.2 s (93)    | 3.6 s (91)    | 4.1 s               | 4.1 s               |

With real throttling (Lighthouse's `devtools` method) the first paint is 0.2 to 0.4 s later with the
preload, because the image shares the connection with the scripts, and the image is there with it.
