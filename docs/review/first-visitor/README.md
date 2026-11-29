# ALEF founding-edition content pass

| Deliverable | Counts and files |
| --- | --- |
| 1. Pronunciation | [Reference table](../../pronunciation/reading-table.html) · [Data](../../../data/pronunciation/reading-table.json). 22 letters, 5 finals and 15 vowel points or spellings. Each row has three tradition columns with IPA, a description and transliteration. Conditions within a cell distinguish a dot, vocal shva and silent shva. |
| 2. Copy | [Before and after by location](copy-changes.md) · [CSV](copy-changes.csv). 40 learner-facing text and caption changes. The game hub presents Levels 1–9 first. Six more-game cards are in their existing difficulty order. |
| 3. Dictionary | [Keyed data](../../../data/vocab/learner-examples-500.json) · [Reader](../../vocab/first-500.html) · [Source notes and examples](dictionary-sources.csv). 500 visible entries, including 493 stressed words and 7 unstressed prefixes with a stressed host in context. The 81 Hebrew examples attributed to a book match the named page verbatim. Four examples use a prayer or biblical text and 415 are original. Two hidden entries were skipped, reaching frequency rank 502. The learner reader displays שָׂם at rank 102. Two existing verb IDs share that corrected spelling. The dictionary sources retain their IDs and internal lookup keys. |
| 4. Duplicate spoken lines | [Map](duplicate-lines.csv) · [Coverage](duplicate-lines.md). 12 different Hebrew lines had both an available and an unavailable control across the practical course and Phrasebook. |
| 5. Pictures | [Assignments and licences](picture-assignments.csv) · [Placement notes](picture-notes.md). 1,199 assignment rows. Six new placements reuse owner-approved illustrations, five on Home and one on Songs. All 612 images for the 51 requested books already existed. All 186 game IDs already had both thumbnail sizes. |
| 6. Printable workbooks | [Letters](../../workbook/founding/01-letters.pdf), [Vowels](../../workbook/founding/02-vowels.pdf), [First words](../../workbook/founding/03-first-words.pdf), [Prayers](../../workbook/founding/04-prayers.pdf) · [Source and picture credits](../../workbook/founding/sources-and-rights.txt). Four answer keys, 23 pages, 18 picture placements. |
| 7. Prayers and song | [Completeness report](../../prayers/completeness.md) · [Maoz Tzur](../../prayers/maoz-tzur.html) · [Twenty prayer readings](../../prayers/twenty-readings.html). All six stanzas have Hebrew, transliteration and English. Twenty named prayers have 49 matched lines. Prayer-opening counts were unavailable. |
| 8. FOR THE BUILDER | [Integration and release items](for-the-builder.md). |

## Verification

The review covered the public practical routes, Phrasebook controls, bookshelf, game tiles and selected first-visit screens. The 216 practical pages exposed 842 item rows across 45 units. The Phrasebook added 204 rows. Live DOM checks established 63 shelf cover elements and 198 game tile elements. File checks established 756 distinct book page images and two thumbnail sizes for each of 186 game IDs. These checks establish references and counts. They do not amount to an individual visual review of all 756 illustrations or every route in the PWA.

The held pages of *The Story of Moses* are pages 8, 9, 11 and 12, stored in book63 and shown to readers as Book 58. The hold flags remain in effect.

The review host runs a separately deployed build. Content in this change has been checked against the repository. A live deployment, an independent Hebrew proofread and a new first-visitor score are unverified.

[Asset rights](asset-rights.csv) · All Rights Reserved © 2026 John Khan.
