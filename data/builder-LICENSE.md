# Builder vocabulary

The builder selects entries from `data/games/firstwords.json` and
`data/firstday/buildable-words.json`. Their meanings were written for Aleph by John Khan; the frequency order comes
from FrequencyWords (CC BY-SA 4.0). See `data/vocab/attribution.json`. The added dog, cat, and flower entries are editorial
learning examples.

Israeli phonetics are inherited from the vocabulary. Sephardi and Ashkenazi
phonetics use the existing pronunciation module. Its documented dialect and
schwa limitations still apply; this selection has not had a new educator review.

All new audio is synthesized Israeli Hebrew. Phonetic settings never select
a different accent recording. The voice configuration, generation scripts,
and clip checksums are in `tools/audio/`.
