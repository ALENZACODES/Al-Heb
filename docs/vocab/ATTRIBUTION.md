# Record-level attribution (words.json)

`data/vocab/attribution.json` maps every word id in `data/vocab/words.json` to where it came from and under what licence, built by `node tools/vocab/attribution.mjs` from fields already in the repo. It quotes `docs/vocab/LICENSES.md` and `docs/corpus/LICENSES.md`; it adds no licence reading of its own. It is not legal advice, and `words.json` itself still has no per-record licence field (changing it was out of scope).

Required attribution text (identical to `ATTRIBUTION` in `src/vocab/vocab.view.js`; a test compares them):

> Word meanings were written for Aleph by John Khan. Word ranking derived from the OpenSubtitles-based FrequencyWords lists by Hermit Dave (CC BY-SA 4.0). Example sentences: Tatoeba contributors (CC BY 2.0 FR), credited with each sentence.

## Counts (6,303 records)

| origin | records | licence recorded | share-alike |
|---|---|---|---|
| aleph (meanings written for Aleph) | 6,033 | project-owned, all rights reserved | only the rank, from FrequencyWords |
| phrasebook (`data/corpus/phrasebook.json`) | 153 | "original (project-owned)" as written in each phrasebook record | no |
| lessons (`data/curriculum/lessons.json`) | 117 | none stated anywhere in the repo | no |

- The meanings are project-owned. Records whose rank came from FrequencyWords keep that list's CC BY-SA 4.0 credit for the rank only (`distribution` field).
- 51 dictionary entries also carry merged phrasebook text and 143 carry lesson references; their `sources` list includes `phrasebook` / `lessons` and `merged` names the ids (all ids checked to exist).
- Examples: 3,935 Tatoeba sentences (CC BY 2.0 FR; both authors, both sentence ids and the URL are kept on the record, none missing), 327 verses from the Leningrad Codex (public domain), 2,041 records without an example (43 Tatoeba examples were removed by earlier corrections; one Leningrad verse example was held on 12 Nov 2026 because the matched token was the verb, not the adjective; 1,337 Tatoeba sentences and 106 verses were held by the example sweep of 12 Nov 2026, see docs/vocab/EXAMPLE-SWEEP.md).
- Rank sources: `opensubtitles-he-2018` -> FrequencyWords (CC BY-SA 4.0, share-alike); `uxlc-tanakh+prayer-registry` -> counts only, no obligation (LICENSES.md row 3).
- Every record's pack file exists under `data/vocab/packs/` and contains the id.

## Could not be traced or settled (flags)

- `lesson-licence-not-stated` (117): lesson-derived entries. `lessons.json` states no licence and the repo says nothing about how these records may be reused; the owner decision and the legal-review list are in `data/vocab/LICENSE-NOTES.md`.
- `pointing-unreviewed` (270): phrasebook and lesson entries; the vowel points and glosses were written in the project.
- On 29 Nov 2026 every English meaning of the 6,033 dictionary records was rewritten for Aleph; no Wiktionary wording is used. Origin `aleph` replaces `wiktionary`.
- `data/vocab/overrides.json` (hand corrections) feeds `vocab5000.json`, not `words.json`, and its ids use a different scheme, so it is not traced here.
