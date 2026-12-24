# Species batch 7: 5 new species (112 → 117)

The second five of the 20 the owner approved. Researched by `paleo-content-curator`, images chosen by
`media-curator`, every record in English and Polish. `pnpm validate:data` passes: 117 species, 117
credited images.

## Records

| Species       | Species used    | Lived (Ma)    | Length (m) | Mass              | Diet        | Group in our tree |
| ------------- | --------------- | ------------- | ---------- | ----------------- | ----------- | ----------------- |
| Lesothosaurus | L. diagnosticus | 201.4–192.9   | 1–2 ⚑      | 5–10 kg ⚑         | omnivore ⚑  | ornithischia ⚑    |
| Barapasaurus  | B. tagorei      | 199.5–184.2 ⚑ | 14–14.3 ⚑  | — ⚑               | herbivore   | sauropoda         |
| Haplocheirus  | H. sollers      | 161.5–154.8   | 2.4–3 ⚑    | 17–19 kg ⚑        | uncertain ⚑ | coelurosauria ⚑   |
| Dicraeosaurus | D. hansemanni   | 154.8–149.2 ⚑ | 12.1 ⚑     | 4,350–12,800 kg ⚑ | herbivore   | sauropoda         |
| Falcarius     | F. utahensis    | 143.1–132.6 ⚑ | 4          | 84–100 kg ⚑       | uncertain ⚑ | therizinosauria   |

⚑ = flagged `uncertain`, with a note in the record (— = left empty).

## Notable choices

- **Dicraeosaurus, mass:** published figures differ almost threefold and all are shown. The first draft left
  out the highest (12,800 kg), but Benson et al. (2014) get about 10,200 kg for its sister species, so there
  was no good reason to drop it.
- **Dicraeosaurus, age:** Kimmeridgian only. The species specialists say it comes from one rock layer; two
  stray PBDB records from other layers are mentioned but not used. Length is 12.1 m from a published model;
  NHM's 20 m has no stated method.
- **Barapasaurus, image:** a drawing, not a photo. The only skeleton photos on Commons are snapshots of old
  prints, so the uploader may not own the rights. The note says that no skull is known.
- **Lesothosaurus:** Stormbergia is treated as the same animal (Baron et al. 2017). The skull in the photo
  may be a cast; we could not check.
- **Haplocheirus:** filed under Coelurosauria because its place among the alvarezsaurs is questioned.
- **Falcarius:** Freimuth et al. (2026) moved Geminiraptor into this genus as a second species. Its quarry is
  now thought to be older than the 125 million years museum pages still give.
- **Read only as abstracts:** Bandyopadhyay et al. 2010; Jain et al. 1975; Choiniere et al. 2010; Agnolín et
  al. 2022; Baron et al. 2017; Barrett et al. 2016; Botha et al. 2022; Kirkland et al. 2005.

## Also changed

Utahraptor's record said that no radiometric date was verified for its sites. Joeckel et al. (2023) dated the
rock section that holds the Stikes Quarry to 135.10 ± 0.30 Ma, so the note now says that. The range is
unchanged.

## Known, not changed

- In the light theme the Barapasaurus drawing sits in a near-black box: `scripts/images.ts` fills transparent
  images with one dark colour. Other transparent drawings have the same look.
