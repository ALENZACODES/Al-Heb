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
