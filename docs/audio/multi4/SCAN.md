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
