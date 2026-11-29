# Block L: how the files are filed when the zip arrives

The order is `docs/images/BLOCK-L.md`; the order's own list is `docs/images/block-l.csv` (192 rows: the 190 scenes, words and banners, and the 2 medallions first asked for).

| Group | File name in the zip | Filed in `data/img/index.json` as | Shown by |
| --- | --- | --- | --- |
| Lesson scenes (75) | `<lesson id>-img1` | group `lesson:<lesson id>`, id `<lesson id>-img1` | the top of the lesson (`src/curriculum/lesson.view.js`) |
| Word pictures (112) | `WL_<rank>_<slug>` | word picture for the dictionary id in the `key` column | the dictionary card, the Picture Library, picture games |
| Award medallions (27) | `MEDAL_<award id>` | group `asset:awards-medallions`, ids `BADGE_<award id>` | every medallion on Awards |
| Banners (3) | `HEAD_two_02`, `HEAD_two_04`, `FINALE_set_08` | the rows that already exist under those ids | book chapter headers and the finale set |

Notes

- The medallion files are renamed on the way in: the Awards page looks for `BADGE_<award id>`, never `MEDAL_`.
- The order was cut to 2 medallions once it was clear the app already had pictures for the other 25. All 27 arrived anyway
  (28 Nov 2026), drawn as one matching set: round, navy enamel, gold rim, transparent corners. The older 25 were a mix of shapes
  (20 round on cream, 5 wide ovals), so the new set replaced them and every award now has the same kind of medallion.
- The machine-readable list the tools read is `data/images/block-l.csv` (lesson scenes and word pictures, in the Block J columns).
  `tools/img/build_index.mjs` reads it next to `block-j.csv`, which is what links a word picture to its dictionary word and a
  scene to its lesson.
- Every picture is looked at before it is approved: no writing of any kind, nothing cut off at the edges, the right subject.
  A picture that fails is listed for a redo and is not approved.
- A picture shows in the app only once it is filed **and** approved in `data/images/approvals.json`.

Received and filed on 28 Nov 2026: 75 lesson scenes, 112 word pictures, 27 medallions, 3 banners (217 files).

Held, not approved:

- `WL_070_city`: the skyline is a real one, with a gold dome and a tower topped by a cross. The brief asked for a plain city
  skyline with towers and a tram. Kept out until the owner decides; the word shows without a picture meanwhile.
  Redone on 29 November 2026 as a plain skyline of apartment and office towers with a tram, and approved (see `REDO-2026-11-29.md`).
