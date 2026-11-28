# Block L: how the files are filed when the zip arrives

The order is `docs/images/BLOCK-L.md`; the machine-readable list is `docs/images/block-l.csv` (192 rows).

| Group | File name in the zip | Filed in `data/img/index.json` as | Shown by |
| --- | --- | --- | --- |
| Lesson scenes (75) | `<lesson id>-img1` | group `lesson:<lesson id>`, id `<lesson id>-img1` | the top of the lesson (`src/curriculum/lesson.view.js`) |
| Word pictures (112) | `WL_<rank>_<slug>` | word picture for the dictionary id in the `key` column | the dictionary card, the Picture Library, picture games |
| Award medallions (2) | `MEDAL_game-session`, `MEDAL_game-return` | group `asset:awards-medallions`, ids `BADGE_game-session`, `BADGE_game-return` | the two practice medallions on Awards |
| Banners (3) | `HEAD_two_02`, `HEAD_two_04`, `FINALE_set_08` | the rows that already exist under those ids | book chapter headers and the finale set |

Notes

- The medallion files are renamed on the way in: the Awards page looks for `BADGE_<award id>`, never `MEDAL_`.
- Block L first listed 27 medallions. 25 of them already had pictures (the streak ladder and the milestone set), so the order was cut
  to the 2 the app lacks. If a zip arrives with the other 25, leave them out: the pictures in the app stay.
- Every picture is checked before it is approved: no writing of any kind, nothing cut off at the edges, the right subject.
  A picture that fails is listed for a redo and is not filed.
- A picture shows in the app only once it is filed **and** approved in `data/images/approvals.json`.
