# Copy changes

40 learner-facing text and caption changes. The two About counts are the observed values. They remain data-driven. The dictionary row gives the rendered form for Noa with the Sephardi reading. The same template uses the selected reading and voice elsewhere.

| Location and file | Before | After |
| --- | --- | --- |
| #/ · src/shell/showcase.js | Prayers, Torah and everyday Israel. A few minutes a day, in your own tradition’s voice. | Read prayers, Torah and everyday Hebrew in your tradition. For now, listen with an Israeli voice. |
| #/ · src/shell/home-hero.js | Prayers, Torah and everyday Israel. A few minutes a day, in your own tradition’s voice. | Read prayers, Torah and everyday Hebrew in your tradition. For now, listen with an Israeli voice. |
| #/about · src/shell/held-recordings.js | Some recordings are held for review: checks that listen for the words found mistakes in them, and no person has listened to them yet. Nothing is deleted. This list says what is held, why, and what you hear instead. | These clips are held for review. Automated checks flagged possible word errors, and the clips are awaiting a human listener. Here is what you can hear while they are held. |
| #/about · src/shell/held-recordings.js | A newer recording was made for each of these prayer lines and did not pass the same checks, so the earlier recording still plays. None of them goes silent. | For each prayer line below, the newer clip failed the word checks. The earlier clip still plays. |
| #/about · src/shell/held-recordings.js | Held for review: 40 recordings | Held for review: 40 clips |
| #/about · src/shell/held-recordings.js | Newer takes held back: 67 prayer recordings | Newer takes held back: 67 prayer clips |
| #/about · src/shell/held-recordings.js | The list of held recordings did not load. Open About again while online to see it. | Open About again while online to load the list of held clips. |
| #/about · src/shell/about.view.js | Loading the list of held recordings… | Loading the list of held clips… |
| #/about · src/shell/about.view.js | The list of held recordings did not load. Open About again while online to see it. | Open About again while online to load the list of held clips. |
| Shared held-clip labels · src/shell/audio-access.js | This recording is held for review, so your device voice reads it instead | This clip is held for review, so your device voice reads it instead |
| Shared held-clip labels · src/shell/audio-access.js | This recording is held for review, so it does not play yet | This clip is held for review, so it does not play yet |
| #/books · src/books/books.view.js | Little Hebrew story books, read along page by page. Big print, full vowels, and a voice on the pages that have a recording. Start at Beginner 1 — the shelf is grouped by level. | Start with a Beginner 1 story. Read the large, fully pointed Hebrew one page at a time. Where a page has a clip, you can listen as you read. |
| #/book/book63 and shared book reader · src/books/book.view.js | This page's recording is held for review: the checks heard words in it wrongly. Read it from the page. | This page’s clip is held for review because the word checks flagged a possible mismatch. You can still read the page. |
| #/book/book63 and shared book reader · src/books/book.view.js | Read along: the highlighted word follows timings taken from the pauses in this recording. They can still be a word early or late. | The highlight follows pauses in the clip. It can be a word early or late. |
| #/book/book63 and shared book reader · src/books/book.view.js | No sound: this page's recording did not load. | This page’s clip did not load. |
| #/read · src/corpus/read.view.js |  All five books in Hebrew and English: slow the recording down, choose Ari or Noa, and follow with your finger. |  Read all five books in Hebrew and English. Choose Ari or Noa, slow the clip, and follow with your finger. |
| #/read · src/corpus/read.view.js | The audio is Israeli pronunciation for now; ${STYLE[trad] \|\| trad} recordings are being made. | The clip uses Israeli pronunciation. The text in English letters shows the ${STYLE[trad] \|\| trad} reading. |
| Gender Split · src/games/gendersplit.view.js | Every Hebrew noun is he or she. Sort each word to Ari (masculine, זָכָר) or Noa (feminine, נְקֵבָה). Words ending in ה or ת are usually feminine, but the exceptions are where the points are. | Sort each noun to Ari (masculine, זָכָר) or Noa (feminine, נְקֵבָה). An ending can give you a clue. Learn each noun together with its gender. |
| Gender Split · src/games/gendersplit.view.js |  · ends in ה/ת: usually she |  · ה and ת are often feminine endings. בַּיִת (house) is masculine. |
| Gender Split · src/games/gendersplit.view.js |  · no ה/ת ending: usually he |  · A feminine noun can end this way too. Remember אֹזֶן (ear) and אֶבֶן (stone). |
| Games hub · src/games/games.view.js | Completely new to Hebrew? Start at Level 1. Every level is open; you can play at your pace. | New to Hebrew? Begin with Level 1 and follow the levels below at your own pace. |
| Shared sound indicator · src/shell/audio.js | the English recording is unavailable | the English clip is unavailable |
| Shared sound indicator · src/shell/audio.js | still checking which recordings exist | still checking which clips are available |
| Shared sound indicator · src/shell/audio.js | Sound: ${fileLabel(r.entryStatus, r.fileTradition \|\| r.tradition, r.entrySource)} (${r.voice === 'm' ? 'man' : 'woman'}, ${traditionCaption(r.tradition, r.fileTradition)}). | Sound: ${fileLabel(r.entryStatus, r.fileTradition \|\| r.tradition, r.entrySource)} · ${TRAD[r.tradition \|\| congregation] \|\| r.tradition \|\| congregation} reading shown · ${r.voice === 'm' ? 'Man (Ari)' : 'Woman (Noa)'} |
| Shared sound indicator · src/shell/audio.js | Sound: this recording is held for review, so your device's Hebrew voice reads it instead (not a recording). | This clip is held for review. Your device’s Hebrew voice reads the words. |
| Shared sound indicator · src/shell/audio.js | No sound: this recording is held for review, and this device has no Hebrew voice to read it instead. | This clip is held for review. This device has no Hebrew voice to read the words. |
| Shared sound indicator · src/shell/audio.js | Sound: your browser's text-to-speech voice, not a recording. Gender and accent are set by your device, not by the Man/Woman choice${mismatch ? ', and it reads Israeli pronunciation, not ${TRAD[r.tradition] \|\| r.tradition}' : ''}. | Your device chooses the voice${mismatch ? '. It uses Israeli pronunciation while you follow the ${TRAD[r.tradition] \|\| r.tradition} reading' : ''}. |
| Shared sound indicator · src/shell/audio.js | ${plan.voice === 'm' ? 'man' : 'woman'}, ${traditionCaption(plan.tradition, plan.fileTradition)} | ${TRAD[plan.tradition] \|\| plan.tradition \|\| 'Israeli'} reading shown · ${plan.voice === 'm' ? 'Man (Ari)' : 'Woman (Noa)'} |
| Shared sound indicator · src/shell/audio.js | Playing: ${fileLabel(plan.entryStatus, plan.fileTradition \|\| plan.tradition, plan.entrySource)} (${who}).${speed} | Playing: ${fileLabel(plan.entryStatus, plan.fileTradition \|\| plan.tradition, plan.entrySource)} · ${who}.${speed} |
| Shared sound indicator · src/shell/audio.js | Playing with this device's Hebrew voice: the recording is held for review. | Playing with this device’s Hebrew voice. The clip is held for review. |
| Shared sound indicator · src/shell/audio.js | No sound: the recording did not load. | The clip did not load. |
| Shared sound indicator · src/shell/audio.js | Sound: checking which recordings exist... | Checking which clips are available… |
| Shared sound indicator · src/shell/audio.js | Sound: the list of recordings could not be loaded (offline?). Only your browser's voice is available, where your device has one. | The clip list could not load. This device can read Hebrew if it has a Hebrew voice. |
| Phrasebook clip caption · src/phrases/model.js | export const VOICE_LABEL = { m: 'man', f: 'woman' }; | export const VOICE_LABEL = { m: 'Man (Ari)', f: 'Woman (Noa)' }; |
| Phrasebook clip caption · src/phrases/model.js | ${speed} clip: ${kind} Voice: ${who}. Style: ${trad}.${reviewed} | ${speed} clip · ${kind} · ${trad} reading · ${who}${reviewed} |
| Phrasebook clip caption · src/phrases/model.js | kind = 'Israeli voice.' | kind = 'Israeli voice' |
| Dictionary · fallback example · src/vocab/clips.js | Israeli voice (Israeli voice; Sephardi reading shown in English letters, Woman (Noa)). | Israeli voice · Sephardi reading shown · Woman (Noa) |
| Home, desktop and mobile hero description · src/shell/astral-tree.js | An ancient olive tree on a Jerusalem hillside at first light, its canopy opening into a soft column of golden light, a basket of pomegranates on a low stone wall, and a calm deep-green sky. There is no writing in the picture. | Golden dawn light filters through an olive tree on a Jerusalem hillside. A basket of pomegranates rests on the stone wall. |
| Stored book8, page 5, image description · data/books/book8.json | a sweating water bottle, condensation drops | Roni sits at an outdoor table and holds up a water bottle covered in droplets. |
| Stored book54, page 8, image description · data/books/book54.json | a sad slice of bread | A man holds a slice of bread beside his nearly empty fridge while speaking on the phone. |

## Additional reading links and game order

The Dictionary links to the first 500 examples. The Letter Atlas and Sounds link to the pronunciation table. Songs links to the six-stanza Maoz Tzur reader. Read links to the twenty prayer readings. Printable workbooks links to four stage PDFs. On the Games hub the existing nine level sections now appear first, from Level 1 to Level 9. The six More Games cards follow their listed difficulty levels (1, 2, 2, 2, 3, 4).

All Rights Reserved © 2026 John Khan.
