# Species batch 5: 4 new species (103 → 107)

Requested by the owner. Researched by `paleo-content-curator`, images chosen by `media-curator`, every
record in English and Polish. `pnpm validate:data` passes: 107 species, 107 credited images. All DOIs
match Crossref; every link opens except six publisher pages that refuse automated requests (403).

"terisinosaurus" is _Therizinosaurus_, which was already in the app and is unchanged.

## Records

| Species          | Species used   | Lived (Ma)        | Length (m) | Mass     | Diet      | Group in our tree |
| ---------------- | -------------- | ----------------- | ---------- | -------- | --------- | ----------------- |
| Sinornithosaurus | S. millenii    | 125.755–124.122 ⚑ | 1–2 ⚑      | — ⚑      | carnivore | dromaeosauridae   |
| Zupaysaurus      | Z. rougieri    | 227.3–205.7 ⚑     | — ⚑        | — ⚑      | carnivore | theropoda ⚑       |
| Supersaurus      | S. vivianae    | 154.8–143.1       | 33–35 ⚑    | 40.2 t ⚑ | herbivore | diplodocidae      |
| Maip             | M. macrothorax | 72.2–66 ⚑         | 9–10 ⚑     | — ⚑      | carnivore | tetanurae ⚑       |

⚑ = left empty or flagged `uncertain`, with a note in the record. No new group nodes were needed.

## Notable choices

- **Sinornithosaurus:** the venomous bite (Gong et al. 2010) is given as disputed, with the reply by
  Gianechini et al. (2011). The length spans two figures that disagree (Xing et al. 2012; NHM). Benson et
  al. 2014's dataset has bone measurements for it but no mass, so mass stays empty.
- **Zupaysaurus:** the "crests" first described are crushed skull bone, and the summary says so. Three
  studies place it in three positions and a fourth leaves it unresolved, so it sits under the broad Theropoda. Kent et al. 2014's narrower
  dates are disputed by Desojo et al. 2020, so the whole Norian is used. No body length could be
  verified: it shows as "size unknown" in the size filter.
- **Supersaurus:** 33–34 m (Lovelace et al. 2007) to 35 m (NHM). The claim of more than 39 m comes from a
  2021 conference abstract we could not read, so it is mentioned but not used. The mass is second-hand
  (Foster 2007 in Sander et al. 2011). The Portuguese _S. lourinhanensis_ is a separate species.
- **Maip:** length and ribcage width checked against the paper's text. The often-quoted 5 tonnes is not in
  the paper's main text, so mass stays empty. Filed under Tetanurae, like Australovenator.
- **Claims resting only on abstracts:** Xu et al. 1999 and 2001,
  Gianechini et al. 2011, Ezcurra & Novas 2007, Kent et al. 2014.

## Images

All 4 credited: a feathered fossil slab (Sinornithosaurus), a skull (Zupaysaurus), the head and neck of
the "Jimbo" mount (Supersaurus) and the original bones, some shown as replicas (Maip).

## Tests and size

- The default-view snapshot changed: Sinornithosaurus now has a row next to Sinosauropteryx.
- Searching "Chinese lizard" now finds two species; the unit test expects both.
- The entry chunk is 210.4 kB on a Mac and about 210.9 kB on CI, of a 211 kB budget. See `docs/perf/bundle.md`: the next species need
  room made first.

## Reviews

`code-reviewer`: no blockers; its wording and sourcing findings are fixed. `qa-a11y-perf`: no blockers, no
axe violations on the four pages in both languages, on desktop and mobile. Lighthouse Performance is 90–96
on them (threshold 90); Sinornithosaurus sits exactly at 90 in English.
