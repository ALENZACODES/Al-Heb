# ALEF verification report

All 16 parts passed local acceptance checks across the initial pass and the update follow-up. Parts 1–14 and 16 were verified on the initial release. Part 15 was verified again on the build below, using two open tabs and the actual earlier releases. The owner handles Render deployment and public-site verification.

Current build 0.1.0 · 2026-11-29 21:40:37 UTC · cache `4ceb717d2b40`. Application revision `c8512845b`. The initial release used cache `900ff4650272` at application revision `ece90aaf1fd74323e35953325900243b5e29fafb`.

## Local acceptance checks

On the follow-up build, local `npm test` passed 5,121 tests with zero failures and 11 conditional skips (5,132 total, 158 seconds). On the initial release, local npm test passed 5,117 tests with zero failures and 11 conditional skips. The release asset check inspected 40,651 rows in eight lists and found zero gaps. The follow-up About screen showed “Version 0.1.0, built 2026-11-29 21:40 UTC Deploy 4ceb717d.”

| Part | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Syllable Snake | PASS | A fresh profile finished all five levels. The required syllable was reachable at each bite. Level 1 scored 35 for the first word and 140 at completion. After crashes, the head moved 40 → 41 on the pad, 40 → 49 with an arrow, and 40 → 31 with W. A separate board tap moved 40 → 41. Library showed “Best 140 · Last 140”. |
| 2 | Complete Avot | PASS | The final line reads “barukh atah adonai magen avraham” and “Blessed are you, LORD, shield of Abraham.” In Sephardi/Noa, the opening ended at 44.06 s, the closing began at 5.74 s and playback reached 11.73 s. The six existing closing files each have a cue that skips the repeated opening words. |
| 3 | Tradition labels and persistence | PASS | After saving Sephardi and reloading, the first prayer opened with Sephardi throughout. Both playback controls showed “Playing: Sephardi pronunciation, Israeli voice · Woman (Noa)”. The four obsolete strings had zero matches in the product. |
| 4 | Prayer file mapping | PASS | 918 line/style/voice combinations were checked. 906 resolve to 892 distinct files, and 12 have no stored line clip. The prayer page discloses that the Israeli voice uses different takes. The tables below include actual file durations and playback start offsets. |
| 5 | Counters | PASS | After First 10 Minutes, r02, Sukkah Builder, Quiz Ladder and Mah Tovu, Home and Progress both showed 1 of 5 minutes, 31 of 20 XP and 5 of 10 review cards. The header showed a one-day streak and 72 gems. Progress listed two games and two rounds. Library’s Played filter showed both. All three prayer counters read 1 of 28. The four gem receipts were 0 + 50 = 50, 50 + 17 = 67, 67 + 5 = 72 and 72 + 0 = 72. Visible toasts covered minutes, cards, streak, XP, gems, games, rounds and the followed prayer. A separate profile switch reset minutes, streak, XP and gems to zero for the guest. |
| 6 | Level unlocks | PASS | On the completion screen, Sukkah Builder showed “Level 2. Build two. 0 of 3 stars” and started it on tap. Quiz Ladder started Level 2 “Meanings and sounds” the same way. All 150 users of the shared picker use the updated path. None of the other 36 entries issues a level-unlocked announcement. |
| 7 | Shared playback | PASS | In a fresh, throttled browser with zero Hebrew voices, the first three steps played clips. On blocked step 4/5 clips, the written alternatives appeared after 0.97 s and 4.70 s. Continue anyway saved exactly two overrides, sha and shav. The learner completed all five steps and went 4/4 on lesson r02. No failed-sound toasts or wrong-language utterances were observed. Say It was ready in 1.37 s. |
| 8 | Shabbat and festivals | PASS | The last-seven-day lists and the week view counted one Shabbat. An ordinary Friday was shown as a study day or a no-study day. Saturday was labeled “Shabbat, from Friday sunset to Saturday night”. Purchased streak freezes were tested separately. |
| 9 | Songs | PASS | Nine song entries remain. Gates of Morning appears once. Adon Olam has ten lyric lines, Hava Nagila has three sections, and both show “Lyrics complete; recording pending.” Yachad’s playhead advanced from 0.80 to 2.88 s during Settings → Games → Learn → Songs. The mini-player stayed visible on all three other pages and resumed from the same playhead after a manual pause. |
| 10 | Torah Reader | PASS | At the 0.75× setting, the status showed “Playing Genesis 2 in English · 0.75×.” The media element also reported 0.75. No second speed picker appeared. The guide changed from 361 words in Genesis 1 to word 1 of 280 in Genesis 2. |
| 11 | Small truths | PASS | All twelve checks have a quote, count or interaction result in the itemized table. |
| 12 | Game fairness | PASS | Each of the six games was played. The lettered evidence below records each audited moment. |
| 13 | Tracing and layout | PASS | At 375 × 667 the header ended at y=50 and the tracing stage occupied y=264–558. A rejected stroke showed corrective feedback. A valid stroke advanced to “Stroke 1 of 2 done”. The Bet memory image recovered on its second request. Screenshots and measured clearances appear below. |
| 14 | Scan, Packs and Camera | PASS | One tap from “Translation unavailable” opened Hebrew to English as the first pack. The standard packs show version 4c1fb0794870, individual estimates of 91 and 93 MB, and 178.3 million bytes of combined transfer after deduplication. Installing Hebrew to English enabled Scan to translate “Coffee. 12.50” locally. Camera’s Optical Store sample produced separate entries חֲנוּת / Store and אוֹפְּטִיקָה / Optics. |
| 15 | Update and reset | PASS | One touch on Reload now changed the original build a6bbc073 to 4ceb717d in 3.902 s. The previous release 900ff465 updated in 3.739 s. Both tests kept the second document open and preserved the saved voice. Reset on the stamped build restored Sephardi/Noa/dark from Ashkenazi/Ari/light. |
| 16 | Loading speed | PASS | With cache disabled at 1.6 Mbit/s and 150 ms latency, Torah offered its first usable reading link at 2.03 s and five book choices at 4.84 s. Books offered its first link at 2.05 s and 19 named choices at 2.84 s. All 63 decorated shelf entries arrived at 7.65 s. The full Torah index arrived at 11.25 s. A deliberately missing route module exposed “Retry page” after 4.8 s. |


## Update follow-up

The two-tab check runs the application from the earlier commit, including its original worker and cache manifest. With both tabs open, it switches the local server to the new release and taps the first tab’s update button once. It checks that the requesting document was replaced, the About stamp changed, the second tab kept the same document, and the saved voice survived. The second tab is marked busy to represent an exercise with unsaved input.

| Starting release | Visible About stamp after one tap | Time to display the new stamp |
| --- | --- | ---: |
| Original `7f1aced46` · a6bbc073 | 4ceb717d | 3.902 s |
| Initial correctness pass `a56d60ddd` · 900ff465 | 4ceb717d | 3.739 s |

The original tab’s first touch could start loading the companion at the same time the old worker was giving up control. In a control run the old tab showed the failure message and took 301.7 seconds to update after one tap. The follow-up makes the five original companion resources available before the bulk shell download. The optional fetch checks the original file hashes and is limited to four seconds. An ordinary first installation skips it. In six runs with 1.4 seconds of added delay on each companion resource, touch and Enter both applied the update. The second document stayed open. On the final stamped build, an independent run with those delays displayed the new stamp after 3.252 seconds by touch and 4.255 seconds by keyboard.

The corrected banner also handles a worker already installing when the page starts listening. A browser test attached the watcher after the native update notification, observed the worker finish installing, and saw “Reload now” appear. All 44 focused update tests passed.

To repeat the two-tab check from a checkout containing the earlier commit, run `node tools/qa/update.cjs 7f1aced46` or `node tools/qa/update.cjs a56d60ddd` with the project’s browser-test dependency installed. Set `QA_CHROME` to select a browser executable.

## Individual audit items

| Item | Surface | Evidence |
| --- | --- | --- |
| 11a | Prayer count | 86 selectable prayers come from 88 source texts. Three Priestly Blessing texts share a single selection. |
| 11b | Quiz Ladder | Bank and Score both progressed through 10, 20, 30, 50, 70 and 100. |
| 11c | Dictionary | The תשלום card showed “Family letters: שׁ־ל־ם.” |
| 11d | Cookbook | Origin story opens “Shakshuka belongs to the Maghreb”. In Jewish life explains how cafés served it straight from the pan. The timeline reads “CCAR Press published The Sacred Table”. |
| 11e | Clip terminology | About showed “Held for Review: 40 Clips” and “Newer Takes Held Back: 67 Prayer Clips”. Read showed “slow the clip”. The Book 58 note says “This page’s clip is held for review”. |
| 11f | Book 58 completion | On a fresh profile, opening page 12 showed the story question and no completion message. Its correct answer produced “You finished The Story of Moses” and the shelf then showed “Finished”. Four pages remain held. |
| 11g | Blessing navigation | An open Shabbat Candle Blessing retained a working “Back to occasions” control. |
| 11h | Library game status | All four named games displayed “Not played yet” on a fresh profile. A mastered game remained visible with Played selected. |
| 11i | Vowel Catcher | All 12 announced targets had matching Catch buttons. Completion read “Star Shower Complete”. |
| 11j | First 10 Minutes | The browser displayed “Step 1 of 5” through “Step 5 of 5”, including “Step 4 of 5 · about 2 min”. |
| 11k | Lesson duration | Home showed “Continue: Tav and the dot in Bet: Shabbat · about 20 min”. The opened lesson showed “White belt · P0 · about 20 min · Read the prayer book”. This verifies consistency of the stored estimate. |
| 11l | Lesson check | Scrolling and jumping to the check left Start disabled. Acknowledging each of the three named sections enabled it. The acknowledgments survived reload and opened “Question 1 of 5”. |
| 12a | Mini Crossword | “In this puzzle: שוב. עוד also means ‘again’ in Hebrew. The crossing letters use שוב.” |
| 12b | Sukkah Builder | Played rounds accepted an open balcony, three or four walls, and bamboo or palm covering. |
| 12c | Letter Chomp | Level 1 showed the eraser/look-alike explanation before the round began and started with zero erasers. |
| 12d | Hebrew Pinball | After the third correct shot the board showed “Hit Zayin · 3 of 8 matched · Score 36”. |
| 12e | Seder Plate | “Plate 2 of 2 — set it again from memory”. Completion left zero instruction prompts. |
| 12f | Falafel Stand | The order showed “כְּרוּב / cabbage”. Serving olives and hummus immediately cleared the ticket. |


## Prayer file mapping

Durations and starting cues are in seconds. The standalone closing study entry starts from the beginning. The closing in Avot skips the repeated words. All 918 combinations are in [prayer-files.csv](prayer-files.csv).

| Reader title | Line ID | Reading style | Voice | File path | File duration (seconds) | Playback start (seconds) |
| --- | --- | --- | --- | --- | --- | --- |
| Shema Yisrael | shema-1 | israeli | Noa | audio/f/israeli/line/shema-1.mp3 | 5.616 | 0 |
| Shema Yisrael | shema-1 | sephardi | Noa | audio/f/sephardi/line/shema-1.mp3 | 8.255 | 0 |
| Shema Yisrael | shema-1 | ashkenazi | Noa | audio/f/ashkenazi/line/shema-1.mp3 | 5.224 | 0 |
| Amidah opening (Avot) | avot-1 | israeli | Noa | audio/f/israeli/line/avot-1.mp3 | 31.164 | 0 |
| Amidah opening (Avot) | avot-closing | israeli | Noa | audio/f/israeli/line/avot-closing.mp3 | 8.438 | 3.75 |
| Amidah opening (Avot) | avot-1 | sephardi | Noa | audio/f/sephardi/line/avot-1.mp3 | 44.095 | 0 |
| Amidah opening (Avot) | avot-closing | sephardi | Noa | audio/f/sephardi/line/avot-closing.mp3 | 11.755 | 5.74 |
| Amidah opening (Avot) | avot-1 | ashkenazi | Noa | audio/f/ashkenazi/line/avot-1.mp3 | 25.469 | 0 |
| Amidah opening (Avot) | avot-closing | ashkenazi | Noa | audio/f/ashkenazi/line/avot-closing.mp3 | 7.131 | 3.18 |


## Phone screenshots

![Bet tracing at 375 × 667. The canvas fits under the header.](tracing-bet.png)

![First 10 Minutes, step 4. The reading-style status ends 36 px before the instructions.](first-day-step-4.png)

![First 10 Minutes, step 5. The status retains the same clearance.](first-day-step-5.png)

![Settings. The Type DELETE label ends 9 px above the textbox.](settings-delete.png)

![Book page tabs. The first line begins at y=149, below the 50 px header.](book-tabs.png)

![Book illustration shown in full, aligned toward the top.](book-art.png)

![The illustration frame shows a neutral labeled placeholder while the image loads.](book-loading.png)

## Limits and differences from the live audit

- At the start of this pass the review site was serving 0.1.0 built 2026-11-29 08:35 UTC. The owner will deploy the verified revision. Acceptance observations in this report are from the isolated local checkout.
- If the old application first started listening after the browser had already announced an installation, it could miss the prompt for that installation. The follow-up covers that timing for clients running the corrected banner. The pending-button tests start with a visible update offer.
- The original pass reproduced an already-open tab remaining on the previous stamp past the update banner’s failure message. A manual refresh worked in that test. The update follow-up above retested this case from both actual releases using a single tap.
- The intermediate 20-second Torah and 30-second bookshelf timings reported in the audit were not reproduced verbatim. The cold measurements use an uncompressed local server, disabled cache, 150 ms round-trip latency, and 1.6 Mbit/s download. The opening veil was opted out for direct route measurement.
- The first Snake target varied with the randomized board. Each target was checked by its displayed Hebrew syllable. The required fruit remained reachable at each bite across five levels.
- About, Books, Read and the Book 58 finish gate already passed their quoted checks at the repository baseline. The checks are included as verification. The pass leaves the four held pages in place.
- No project audio file was added, converted, substituted or modified. The initial stock test run created temporary mock tones before it was stopped. The owner authorized the built-in fixtures for subsequent test runs.
- The repository-wide text audit reports four inherited findings in a license summary, a negative test and two audio-maintenance references. They are outside the changed files. The changed-file binary metadata and source audits are reported separately.
- The actual pack manifests list 184 MB when their individually rounded estimates are added. They share files, so installing both transfers 178.3 million distinct bytes.
- The eleven skipped tests declared optional runtime or data prerequisites. The phone-layout, prayer-playback, game, update, cold-load and counter sessions recorded above were run separately in a real browser.
