# Species batch 6: 5 new species (107 → 112)

The first five of the 20 the owner approved. Researched by `paleo-content-curator`, images chosen by
`media-curator`, every record in English and Polish. `pnpm validate:data` passes: 112 species, 112
credited images.

## Records

| Species          | Species used    | Lived (Ma)        | Length (m)   | Mass          | Diet        | Group in our tree |
| ---------------- | --------------- | ----------------- | ------------ | ------------- | ----------- | ----------------- |
| Kulindadromeus   | K. zabaikalicus | 168.2–165.3       | 1–1.5 ⚑      | — ⚑           | herbivore   | ornithischia ⚑    |
| Spinophorosaurus | S. nigerensis   | 170.9–165.3 ⚑     | 13 ⚑         | — ⚑           | herbivore   | sauropoda         |
| Monolophosaurus  | M. jiangi       | 165.3–161.5 ⚑     | 5.7 ⚑        | — ⚑           | carnivore   | tetanurae ⚑       |
| Yi               | Y. qi           | 165.3–154.8 ⚑     | — ⚑          | 0.38–0.7 kg ⚑ | uncertain ⚑ | maniraptora ⚑     |
| Mei              | M. long         | 125.755–124.122 ⚑ | 0.325–0.53 ⚑ | 0.42 kg ⚑     | omnivore ⚑  | troodontidae      |

⚑ = left empty or flagged `uncertain`, with a note in the record.

## Notable choices

- **New group: Troodontidae**, under Maniraptora. Mei is the first troodontid in the app.
- **Spinophorosaurus:** the "tail spikes" behind its name may be collarbones. Tschopp & Mateus (2013) say
  that reading "seems possible" and ask for the bones to be re-studied. The summary gives the doubt, the discovery note the rest. The 13 m
  is the backbone of a subadult, not a total length.
- **Yi:** nothing direct is known about its diet, so it is "uncertain", as for Oviraptor. The skin wing and
  the 2020 finding that it flew poorly, if at all, are both in the summary.
- **Kulindadromeus:** whether its filaments are feathers is presented as a debate. Its length rests on two
  press reports. Cincotta et al. (2019) think three other Kulinda names are very likely the same animal.
- **Monolophosaurus:** named in 1993, not 1994 as PBDB has it. The mount in the photo has hind legs that
  the only real skeleton lacks, and the image note says the real skeleton has none.
- **Mei:** the smaller of its two skeletons seems to be the more mature one, so adult size is unknown.
- **Read only as abstracts:** Godefroit et al. 2014, Lingham-Soliar 2014 and the reply; Zhao & Currie 1993;
  Zhao et al. 2009; Yu et al. 2019; Chu et al. 2016. The 2025 reply by MacLennan et al. is cited from its title only.

## Also fixed

On a 320 px screen, long names pushed the drawer's close button off the edge (nine species, worst for
Carcharodontosaurus). The title now shrinks to fit, with an e2e test.

## For the owner

MacLennan et al. (2024) argue that the Yixian rocks near Sihetun were laid down faster than the dates we
use suggest. Mei's record says so; Sinosauropteryx, Sinornithosaurus, Caudipteryx and Yutyrannus use the
same dates and don't mention it yet.
