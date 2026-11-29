# Whole-app scan (2026-11-28)

Every non-Chirp Israeli clip (17,843) heard by the Hebrew-trained sound check (renikud/whisper-he-ipa) and scored
against its pointed text. A word counts as heard right at match >= 0.75 (see CALIBRATION.md).
Run: `python tools/audio/asr-check/scan_score.py tools/audio/asr-check/scan scan-flagged.json`

| Kind | Words heard right | Clips fully clean |
|---|---|---|
| dictionary | 7005/7169 = 97.71% | 6997/7161 |
| word | 9923/10386 = 95.54% | 8963/9412 |
| line | 4329/4564 = 94.85% | 532/683 |
| prayer | 1326/1384 = 95.81% | 16/39 |
| **these four** | **22583/23503 = 96.09%** | 787 clips flagged |

Not measurable by this check (it only knows Hebrew words): letter-lecture (English explanations, 56%), letter (81%),
syllable (86%), vowel (79%). Their low scores say nothing about the audio.

Caveats: the check wrongly fails about 1% of correct human words, and more on single short words; a flag means
"listen or re-record", not "wrong". `scan-flagged.json` lists each flagged clip with the text, what was heard and
the words below 0.75. Raw hearings are in `tools/audio/asr-check/scan/`.

## Round 12 (2026-11-28): flagged words re-recorded

The 632 flagged words were re-recorded in the same WaveNet voice (as written, pointed, respelled; 1,389 takes heard).
A take was used only when the check hears the word (>= 0.75). Changed clips were then heard again inside the app clip,
and the 33 that were not better than before were put back.

Counted on the clips the app plays (the stitch-source word clips, now outside `audio/`, are left out of both columns):

| Kind | Before | After round 12 |
|---|---|---|
| dictionary | 7005/7169 = 97.71% | 7019/7169 = 97.91% |
| word | 9791/10109 = 96.85% | 9956/10109 = 98.49% |
| line | 4329/4564 = 94.85% | 4353/4564 = 95.38% |
| prayer | 1326/1384 = 95.81% | 1338/1384 = 96.68% |
| **all four** | **22451/23226 = 96.66%** | **22666/23226 = 97.59%** |

Clips still flagged: 453. Kept: 179 word and dictionary clips, 29 lines and prayers joined again
(`round12-applied.json`). Caveat: the take was chosen and the result measured by the same check, which flatters the
gain; lines that are whole-line recordings were not touched.

## Round 13 (2026-11-29): carrier-cut words and lines joined from word clips

No new recording: the round 12 takes were used again.

- Words cut out of a carrier phrase ("הַמִּלָּה, X."): 506 takes heard, only 5 clips fixed (all dictionary).
- Whole-line recordings where every flagged word now has a good word clip: 110 candidates joined from word clips.
  103 were heard fully right; 67 were kept, those whose naturalness score (UTMOS, `scan/mos-r13.jsonl`) is no more
  than 0.15 below the recording they replace. The other 36 were heard right but sound less natural, and were not used.

| Kind | After round 12 | After round 13 |
|---|---|---|
| dictionary | 97.91% | 7024/7169 = 97.98% |
| word | 98.49% | 9958/10109 = 98.51% |
| line | 95.38% | 4456/4564 = 97.63% |
| prayer | 96.68% | 1345/1384 = 97.18% |
| **all four** | **97.59%** | **22783/23226 = 98.09%** |

381 clips still flagged. Of these, 97 are near misses (every flagged word scored 0.70 to 0.75) and 74 are single
unpointed dictionary words, where the check has to guess the vowels of the written word; some of both groups are
the check's error, not the audio's (for example גשר heard as "gesher"). They stay counted as wrong here.
