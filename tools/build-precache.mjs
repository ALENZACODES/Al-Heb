import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
// Generates precache-manifest.js (list of app-shell + data files and a content-hash version) for sw.js.
// Run: node tools/build-precache.mjs   (re-run whenever files under src/, data/, assets/ change)
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const INCLUDE_DIRS = ['src', 'assets', 'data'];
// Files bigger than this are runtime-cached (or not cached) instead of installed up front, so first install stays small.
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
// alef-tools lane 7 (12 Nov): the pinned alef-tools code (assets/vendor/_alef-tools/<pkg>@<version>/*.js, small ES modules) is the one
// thing under assets/vendor/ that is listed, and only ON DEMAND: fetched the first time a screen needs it, or by "Download everything",
// so Talk still opens offline. Never installed up front. A package's own vendor/ folder (a third-party runtime) and every language
// pack (assets/vendor/_nmt, _ort, _packs) stay unlisted: packs are downloaded only on the learner's tap, into their own caches.
export const isToolCode = (rel) => /^assets\/vendor\/_alef-tools\/[a-z0-9-]+@\d+\.\d+\.\d+\/(?!vendor\/)[A-Za-z0-9._/-]+\.js$/.test(rel);
const SKIP = (rel) => !isToolCode(rel) && SKIP_REST(rel);
const SKIP_REST = (rel) => (rel.startsWith('assets/img/') && !rel.startsWith('assets/img/rimon/web/')) || rel.startsWith('assets/images/') || rel.startsWith('data/images/sheets/') || rel.startsWith('assets/vendor/') /* OCR engine + language data: opt-in, runtime-cached */
  || rel.startsWith('assets/workbook/') /* printable PDFs (several MB): downloaded on demand */ || /\.pdf$/i.test(rel)
  || rel.startsWith('data/vocab/packs/') /* ~150 pack files: fetched when a pack is opened, then cached at runtime */ /* big, runtime-cached */ || rel.split('/').some((p) => p.startsWith('_') || p === 'node_modules')
  || rel.endsWith('.py') || rel.endsWith('.md') || (rel.startsWith('src/') && rel.endsWith('.mjs')) /* node build/dev scripts that live under src/ (data builders, tier splitter): run by hand, never loaded by the app */
  || /\.(mp3|wav|ogg|m4a|svg\.src|ttf|otf|txt)$/i.test(rel)  // original TTFs and licence texts are not precached; woff2 in assets/fonts/web/ is
  || rel.split('/').includes('tools')
  || (rel.startsWith('data/images/') && rel !== 'data/images/approvals.json' && rel !== 'data/images/word-cues.json' /* read live by the image resolver */) || rel === 'data/corpus/source-snapshot.json' || rel === 'data/audio/tts-prices.json'
  || rel.startsWith('data/tts/') /* respelling files for the offline TTS factory: build-time inputs, never fetched by the app */
  || /^data\/audio\/manifest-words-[a-z]+\.json$/.test(rel)
  || rel === 'data/alef-tools.lock.json' /* the alef-tools pin: read by tools/alef-tools/sync.mjs, never by the app */
  || rel === 'data/curriculum/practical/gcloud-results.json' || rel.endsWith('/_gcloud-checkpoint.json'); /* lazy per-tradition word shards: fetched after first paint, runtime-cached by sw.js */ /* tts-prices: build-time cost plan input */ // build-time inputs, not fetched by the app
// ON-DEMAND (not installed up front): data that only preview routes read, plus the audio manifest (every clip is still "missing", so it
// buys nothing offline). sw.js already stale-while-revalidates every same-origin non-media GET into the runtime cache, so these files
// are cached the first time a learner opens the page that needs them, or all at once from "Use Aleph offline" -> Download everything
// (they are listed in precache-manifest.js as ALEF_ON_DEMAND; src/shell/offline.js ON_DEMAND_GROUPS names them for the learner).
// Source code under src/ is never deferred, EXCEPT lazy route modules the router loads with dynamic import():
// src/games/ (preview games) and src/books/ (little books). The service worker runtime-caches them on first
// view, so first install stays the v0 core only (fix #4: first-install precache under 4 MiB; #8 groups).
// Everything NOT listed here stays in the install.
// Letter memory pictures (assets/letters/morph/<id>.svg, 4 to 5 KB each, 28 files, about 125 KB): data/letters/memory-chain.json and the code stay installed (the card
// works from text alone); only the pictures of the letters a learner meets on day one are installed: the first-day on-ramp (shin, bet), the older
// first-ten preview (shin, lamed, vav, mem, he), lessons r01 to r03 (shin, bet, tav, lamed, final mem, vav) and alef (the first card the letters pages show). The other pictures (and sin.svg, which no
// view reads) are fetched the first time a letter page, the atlas or a review card shows them (sw.js caches them) or by "Download everything".
// tests/offline.test.js checks this list against data/firstday and data/curriculum/lessons.json.
export const FIRST_DAY_LETTERS = ['shin', 'bet', 'lamed', 'vav', 'mem', 'he', 'tav', 'mem-final', 'alef'];
const KEEP_DATA = new Set(['data/pronunciation/consonants.json', 'data/pronunciation/niqqud.json', 'data/calendar/locations.json', 'data/audio/equivalence.json',
  ...FIRST_DAY_LETTERS.map((id) => `assets/letters/morph/${id}.svg`)]);
const ON_DEMAND_PREFIXES = ['data/vocab/', 'data/roots/', 'data/knownwords/', 'data/nikkudfade/', 'data/gender/', 'data/pronunciation/', 'data/speak/', 'data/talk/', 'data/israel/', 'data/calendar/', 'data/festivals/', 'data/torahread/', 'data/corpus/torah/', 'data/typing/',
  'data/traditions/', 'data/trope-trainer/', 'data/listen/', 'data/grammar/', 'data/wordtrace/', 'data/corpus/reader/', 'data/corpus/trope/', 'data/curriculum/lessons-intermediate/', 'data/curriculum/practical/',
  'data/curriculum/practical-pages/', // Practical course outline and written pages: not read at first install
  'assets/screens/', 'assets/screenshots/', 'assets/letters/morph/',
  // course lane (12 Nov): every course-map page (syllabus, time budget, map, checkpoints, mixed review, daily set, benchmarks, rules) is a lazy route; fetched on first open.
  'src/coursemap/', 'src/trip/',
  // Light WebP copies of Rimon's animated sheets and still sprite (originals stay as PNG under assets/img/rimon/ and are not listed).
  'assets/img/rimon/web/',
  // Large image sets: runtime-cached on first view (and listed for "Download everything"), never installed up front (fix #4 / R39).
  'assets/game-art/', 'assets/letter-cartoons/', 'assets/books/', 'assets/speak-hold/', 'assets/speak-candidates/',
  // Lazy preview-route code + book content + image indexes: fetched on first view, runtime-cached (fix #4; #8 groups).
  'src/games/', 'src/books/', 'data/books/', 'data/images/',
  'src/words/', // word notes (tap a Hebrew word): card, tap handling and the lesson section, fetched when a lesson first shows its Word Notes
  'src/alef-tools/', // reader for the pinned alef-tools build in assets/vendor/_alef-tools/ (search index, checked extras): loaded when Ask the Torah or a unit page needs it
  'src/importer/', // group Q: Read Your Own Text (#/import), fetched on first open
  'src/collection/', // My Collection, reading shelf, timeline, My Hebrew, interest paths and the Save button: fetched on first use
  'src/bridge/', // lane 6: Reading Without Vowels (#/bridge), view, model and loader, fetched on first open
  'src/handcheck/', // letter check for the tracing screens and the photo-text tidy-up: hooks, pack handling and vendored-tool paths, fetched on first use
  'src/readlab/', 'data/readlab/', // reading lane: Reading Tools (#/readlab), code and its two lookup files, fetched on first open
  // Camera Translator (preview route /camera): view code, word list and config are fetched when the screen first opens, runtime-cached.
  'src/camera/', 'data/camera/',
  // Vowel marks on this device (lane hf-nikud, 12 Nov): the panel and its service load only when Talk, the Camera Translator or the
  // Settings group asks for them. The vendored alef-tools code and the per-unit nikud files live under assets/vendor/, which is never installed.
  'src/nikud/',
  // Game data (word bank, prefix deck, arcade lists, the laws) and arcade art (backdrops, cast and letter sprites): fetched when a game first opens, runtime-cached.
  'data/games/', 'assets/games/',
  // Preview-route view code (pronunciation styles, vocabulary browser): not v0, fetched on first view, runtime-cached.
  'src/traditions/', 'src/vocab/', 'src/wordtrace/', 'src/typing/', 'src/writing/',
  // Reform synagogues in Canada: the directory data, the view and 66 pictures (about 9 MB), fetched on first view, runtime-cached.
  'src/synagogues/', 'data/synagogues/', 'assets/synagogues/',
  // Follow the Service screen code: fetched when the screen first opens, runtime-cached (its service orders stay installed for the v0 offline contract).
  'src/service/',
  // Brain Lab: drill code and its two small lists, fetched when the Lab first opens, runtime-cached.
  'src/lab/', 'data/lab/',
  // Retention (streak freezes, XP, gems, hearts, practice league, reminders): loaded after first paint by boot-hooks.js armRetention, runtime-cached.
  'src/retention/',
  // Library: the article view and the articles, fetched when the Library first opens, runtime-cached.
  'src/library/', 'data/library/',
  // Star of David light: route code, style and stencil, fetched when #/light first opens.
  'src/light/', 'assets/light/',
  // Letter videos (about 70 KB each) and their list: streamed when watched, runtime-cached.
  'assets/videos/', 'data/videos/',
  // Ask the Torah answer bank (about 14 MB raw, 2.8 MB compressed, 32 answer files): fetched when #/ask opens, one answer file per question asked.
  'data/ask/',
  // lane 4 (12 Nov): Move to another device and the learner's certificate (route code, fetched on first open), and the
  // offline pack lists read by the Use Aleph offline page (data/offline/packs.json, built by tools/offline-packs.mjs).
  'src/sync/', 'data/offline/',
  // Data health inventory (builder page #/about/data): fetched on first open, not in the first install.
  'data/dev/',
  // audio lane (12 Nov): playback bar, play-all queues, listening drills, tradition compare, karaoke and audio packs: loaded after boot or on first open.
  'src/audiolab/',
  // siddur-speaking lane (12 Nov, CODER-100 G): Speaking Studio route code, fetched when #/speak-studio first opens.
  'src/voice/',
  // lane platform (12 Nov, CODER-100 H, I, J): its screens and models (scheduler state and fit, cram, mastery, weekly report, goals,
  // badges, data export, shortcuts, what's new) live under src/platform/ and are fetched on first open, runtime-cached.
  'src/platform/', 'data/platform/',
  // Printable workbooks per belt (src/workbook/, 25 Nov 2026 critique): only the Workbook page imports them.
  'src/workbook/', 'src/shell/workbook.view.js',
  // Grammar notes (optional preview route /grammar; its data was already on demand) and the unused speaking-check model (no screen imports
  // src/speak/dss.model.js; only its tests do): 44 KB moved out of the first install by lane platform (12 Nov) to pay for its route entries.
  'src/grammar/', 'src/speak/dss.model.js',
  // alef-tools lane 7 (12 Nov): the Language packs page (#/packs), the Shabbat-safe check and the list of packs, fetched on first open.
  'src/settings/', 'data/packs/',
  // together lane (12 Nov, R1 to R10): Profiles, Study Hall, Challenge A Friend, Buddy Pairing, Gift A Lesson, My Ratings: fetched on first open.
  // (src/shell/profile-slots.js and src/shell/together-routes.js are the only installed files of the lane.)
  'src/together/',
  // lane games-books (12 Nov): This Week's Parashah, Torah Search (its 0.7 MB letters-only index) and the Verse Notebook, fetched on first open.
  'src/torahstudy/', 'data/torahstudy/',
  // Torah and text study: the Trope Melody page, its note patterns and tone player, fetched when #/trope/melody first opens.
  // (Word by Word and Cross-References live in src/torahstudy/ above.)
  'src/chant/'];
const ON_DEMAND_FILES = new Set([
  // Loaded by the Torah reader or when a learner chooses a photo to scan.
  'src/photo/preprocess.js', 'src/photo/match-prayer.js', 'src/photo/word-card.js',
  'src/torahreader/finger-follow.js', 'src/torahreader/loader.js',
  'src/photo/engines/tesseract-browser.js', 'src/photo/engines/local-server.js', 'src/photo/engines/index.js', 'src/photo/engines/mock.js',
  // Word-id aliases (26 Nov): lets the dictionary page (on demand itself) find Block J pictures under their older word ids.
  // Only word pictures use it, and those pictures are on demand too, so it is fetched on first use (about 18 KB).
  'data/img/word-aliases.json',
  // The picture index (26 Nov): about 250 KB and growing with every approved picture. Every picture it points to is fetched
  // on demand already, so installing the index up front bought nothing offline that the pictures themselves did not; it is
  // fetched with the first picture-showing page and runtime-cached (frees about 250 KB of first install).
  'data/img/index.json',
  // lane games-books (12 Nov): Word Sprint's model and loader and the known-word validator are imported only by lazy views (Word Sprint,
  // Known-word checker, the little books' word marks), so they are fetched on first use, runtime-cached (frees about 16 KB of first install).
  'src/sprint/model.js', 'src/sprint/loader.js', 'src/knownwords/validate.js',
  // Rimon's stills (src/app.js imports the stage after boot; it shows nothing until the pictures exist, and the pictures are fetched on demand too),
  // and two older Rimon modules no screen imports (kept for reference and their tests).
  'src/shell/rimon-stage.js', 'src/shell/rimon-triggers.js', 'src/shell/rimon-stills.generated.js', 'assets/css/rimon-stills.css',
  'src/shell/rimon-model.js', 'src/shell/mascot.js',
  // Shared playing / finished / failed state (src/app.js imports it after boot; runtime-cached).
  'src/shell/play-state.js',
  'data/audio/manifest.json', 'data/audio/manifest-kind-word.json', 'data/audio/manifest-torah.json', 'data/audio/manifest-torah-he.json', 'src/shell/torah-he-index.js', 'data/curriculum/intermediate-index.json', 'data/curriculum/intermediate-image-slots.json', 'data/curriculum/class-track.json', 'data/curriculum/practical-units.json', 'data/curriculum/lesson-lexicon.json',
  // Word-builder bank (63 KB): fetched when the builder first opens, runtime-cached (keeps first install under 3.95 MiB after Hallel and festival Kiddush landed in the installed registry).
  'data/builder_words.json',
  // Share my progress and Class summary (optional routes /share and /classsummary, 22 KB with their summary helpers): fetched on first open
  // and runtime-cached (keeps first install under 3.95 MiB after the 100 new games' route entries landed).
  'src/teacher/teacher.view.js', 'src/teacher/summary.js', 'src/teacher/aggregate.js',
  // Word-builder symbols (11 KB) and six preview practice pages (recordcompare, roots, nikkudfade, genderdrill, knownwords, scheduler; 40 KB):
  // fetched on first open and runtime-cached (keeps first install under 3.95 MiB after the 11 November site-check fixes).
  'data/builder_symbols.json', 'src/recordcompare/recordcompare.view.js', 'src/roots/roots.view.js', 'src/nikkudfade/nikkudfade.view.js',
  'src/genderdrill/genderdrill.view.js', 'src/knownwords/knownwords.view.js', 'src/fsrs/scheduler.view.js',
  // The FSRS-6 formulas (5 KB): imported only by the scheduler page above and the on-device fit (src/platform/), so they load with them.
  'src/fsrs/fsrs6.js',
  // The Roots page model (11 KB): imported only by roots.view.js above, so it loads with the page (moved on 11 November when the
  // Sacred Listen Hebrew titles and the shared Roots and activity-point counts landed; keeps first install under 3.95 MiB).
  'src/roots/model.js',
  // lane 3 (12 Nov, points plan #15): the seven-patterns pages and the Dictionary's family links, loaded with the Roots page or when
  // the Dictionary first shows a family line (data/roots/dict-links.json is on demand through the data/roots/ prefix).
  'src/roots/binyanim.js', 'src/roots/links.js',
  // vocabulary systems (12 Nov): the family tree and the shared Listen button load with the Roots page; Look-Alike Words (#/pairs) is a
  // lazy route, and its pair list (data/vocab/confusables.json) is on demand through the data/vocab/ prefix.
  'src/roots/tree.js', 'src/roots/listen.js', 'src/pairs/pairs.view.js', 'src/pairs/model.js', 'src/pairs/loader.js',
  // Non-v0 data (the integration test's must-install list is the v0 offline contract; these are fetched on first use, then runtime-cached).
  'data/audio/english-glosses.json',
  // Book 63's clip record (37 KB): no screen reads it (the reader plays the page files directly), so it stays out of the first install.
  'data/audio/manifest-book63.json',
  // Lane 1 (M-08, 12 Nov): About's Held Recordings section, its code and list (14 KB together), fetched when About opens.
  'src/shell/held-recordings.js', 'data/audio/held-recordings.json',
  // Word Finder bank (51 KB): preview-game data, fetched when the game first opens, runtime-cached by sw.js (keeps first install under 3.95 MiB).
  'data/games/firstwords.json',
  // Awards gallery view: route code only (the router loads views lazily; its engine files stay installed), fetched when Awards first opens, runtime-cached by sw.js (keeps first install under 3.95 MiB after the 25-badge engine landed).
  'src/awards/gallery.view.js',
  // Preview routes Class track and Compare pronunciations: view code only, fetched on first view, runtime-cached (keeps first install under 3.95 MiB after the Torah verse index).
  'src/classtrack/classtrack.view.js', 'src/pronunciation/compare.view.js',
  // Certificate drawing and its embedded PDF font are dependencies of the
  // optional Awards gallery. Cache them on first gallery visit, preserving
  // the existing 3.95 MiB first-install target and its 0.05 MiB headroom.
  'src/awards/proof-font.js', 'src/awards/certificate.js', 'src/awards/icons.js',
  // Live camera viewfinder (Scan, Camera Translator) and the finger guide's word timing: each is imported only when first used
  // (Live camera pressed; a verse played with the guide on), runtime-cached by sw.js (keeps first install headroom).
  'src/photo/live-capture.js', 'src/torahreader/word-timing.js',
  // Day page (preview route /day/<date>): its view and model are loaded lazily by the router when a day is opened, runtime-cached by sw.js; the markers module stays installed because the Calendar (v0) draws them. Morning screen view (optional route /morning): route code only, its verses/model files stay installed. Both moved here when the day pages landed (keeps first install under 3.95 MiB).
  'src/curriculum/day.view.js', 'src/curriculum/calendar.day.js', 'src/morning/morning.view.js',
  'src/curriculum/calendar.addpanel.js', 'src/curriculum/calendar.quickadd.js' /* calendar quick-add box: loaded when the Calendar opens */,
  // Syllabus and Time budget (preview routes /syllabus and /time-budget): view code and their pure model, fetched on first open and runtime-cached
  // (keeps first install under 3.95 MiB after the Krav Maga style ranks module landed; src/shell/offline.js already lists them in its "practice" group).
  'src/coursemap/model.js', 'src/coursemap/syllabus.view.js', 'src/coursemap/timebudget.view.js',
  // Intermediate lessons view (optional preview route /intermediate, 30 KB): route code only, loaded lazily on first open and runtime-cached; its adapter and data stay as they were.
  'src/curriculum/intermediate.view.js',
  // Timed read-aloud (optional preview route /timedread, 13 KB): view code only, fetched on first open and runtime-cached; its gates data stays installed. Moved when lessons gained a pass mark, test-out and one-feedback rendering (keeps first install under 3.95 MiB).
  'src/timedread/timedread.view.js',
  // Israel units (preview route /israel-units): view, model and data are loaded on first open and runtime-cached.
  'src/curriculum/practical.view.js', 'src/curriculum/practical-progress.js', 'src/curriculum/practical-written.js',
  // Curriculum page (the whole course in one order): fetched when it is opened
  'src/curriculum/path.view.js', 'src/curriculum/path.model.js', 'data/curriculum/path.json', 'assets/css/curriculum.css',
  'src/curriculum/israel-units.view.js', 'src/curriculum/israel-units.js', 'data/curriculum/israel-units.json',
  // Learn map sub-screens: dynamically imported by learn.view.js when their query is opened; the map itself uses the slim lessons-index and stays installed.
  'src/curriculum/review.view.js', 'src/curriculum/loanwords.view.js', 'src/curriculum/spotit.view.js', 'src/curriculum/checkpoint.view.js', 'src/curriculum/dialogues.view.js', 'src/curriculum/ladder.view.js', 'src/curriculum/fade.view.js', 'src/curriculum/gender.view.js', 'src/curriculum/scaffold.view.js',
  // Speak screen engine (preview route /speak, 58 KB): imported only by speak.view.js, which the router loads lazily; fetched on first open and runtime-cached (keeps first install under 3.95 MiB after the tracing pointer fix).
  'src/speak/speak.js',
  // Speaking score (word-by-word scoring from the browser recognizer) and the small check control used by the practical units' speaking cards:
  // imported by speak.js and loaded by practical.view.js on first use, runtime-cached.
  'src/speak/score.js', 'src/speak/check.js',
  // Listening on this device (speech lane): the glue and the letter check are fetched the first time a screen listens with a pack;
  // sw.js runtime-caches them. The packs themselves are never listed anywhere here.
  'src/speak/ondevice.js', 'src/speak/lettercheck.js',
  // Talk screen (preview route /talk): route code and its on-device phrase engine, fetched on first open and runtime-cached (keeps first install under 3.95 MiB). Its sentence pairs are data/talk/.
  'src/talk/talk.view.js', 'src/talk/talk.model.js', 'src/talk/engine.js', 'src/talk/data.js', 'src/talk/speech.js',
  // Talk language pack code (tokenizer, decoding loop, downloader, worker): fetched with the Talk screen, runtime-cached. The packs themselves
  // (assets/vendor/_nmt, about 80 MB a direction) and their runtime (assets/vendor/_ort) are never listed here: assets/vendor/ is skipped above.
  'src/talk/hybrid.js', 'src/talk/nmt/tokenizer.js', 'src/talk/nmt/decode.js', 'src/talk/nmt/runtime.js', 'src/talk/nmt/postedit.js', 'src/talk/nmt/pack.js', 'src/talk/nmt/worker.js', 'src/talk/nmt/client.js', 'src/talk/nmt/memory.js', 'src/talk/nmt/tools.js',
  'src/talk/nmt/sentences.js', 'src/talk/nmt/numbers.js', // what is done around a pack line (one sentence at a time; numbers, money and units as typed)
  // Torah reader view: route code only (the router loads views lazily; its model/loader files stay installed), fetched when the reader first opens, runtime-cached by sw.js (keeps first install under 3.95 MiB after the full-Torah reader landed).
  'src/torahreader/torahreader.view.js',
  // Ask the Torah (#/ask): route code only, fetched on first open, runtime-cached (keeps first install under 3.95 MiB).
  'src/ask/ask.view.js', 'src/ask/model.js', 'src/ask/match.js',
  // Grammar notes page and its model (optional route /grammar and three preview games, about 27 KB): fetched on first open and
  // runtime-cached; src/grammar/loader.js stays installed (Practical reads it). Moved by the course lane to keep first install under 3.95 MiB.
  'src/grammar/grammar.view.js', 'src/grammar/model.js',
  'data/corpus/maoz-tzur-full.json', 'data/corpus/prayer-meta.json', 'data/corpus/torah-service-guide.json', 'data/corpus/gaps.json',
  // lane 5 (12 Nov, plan #10): Shabbat Companion drills and home steps, read only by #/shabbat (its code is under src/service/, already on demand).
  'data/service/companion.json',
  'data/curriculum/dialogues.json', 'data/curriculum/gender-pairs.json', 'data/curriculum/loanwords.json', 'data/curriculum/prompts.json', 'data/curriculum/word-vocab-map.json',
  'data/firstday/minute-one.json', 'data/firstday/buildable-words.json' /* word builder list (168 KB): preview route #/firstwin, fetched when it opens, runtime-cached */, 'data/homepage/prayers.json', 'data/morning-verses.json', 'data/torah-quotes.json',
  'data/letters/art-concept-map.json', 'data/letters/keyboard-si1452.json',
  // Game-music engine (~20 KB): imported only when Play music is first pressed (src/audio/music.js), then runtime-cached.
  'src/audio/synth-music.js',
  // Songs page and the celebration sting: loaded on first open / first lesson finished with music on, then runtime-cached.
  'src/listen/songs.view.js', 'src/audio/sting.js',
  // Optional 'Sound like a local' view (18 KB): loaded when #/israel first opens, runtime-cached.
  // Restores 0.05 MiB of first-install headroom after the Brain Lab warm-up landed on a tighter main.
  'src/israel/israel.view.js',
  // Calendar view (30 KB): loaded when #/calendar first opens, runtime-cached. Keeps first-install headroom for the overnight feedback layer.
  'src/curriculum/calendar.view.js',
  // Privacy screen (26 KB): loaded on first open, runtime-cached; offline group od-preview-pages.
  'src/shell/privacy.view.js',
  'src/shell/data-health.view.js',
  // English read-aloud helper (~4 KB): imported when "Hear ... in English" is first pressed, then runtime-cached.
  'src/shell/speak-english.js',
  // Preview-route view code only (their models and data stay as they were): the word builder (#/firstwin, its data was already on demand),
  // Sound like a local (#/israel) and Common phrases (#/phrases). Fetched on first open and runtime-cached; moved here when the
  // first-minute pass added the design tokens, the polish layer, the header stat bar and Rimon in the page (keeps first install under 3.95 MiB).
  'src/firstday/minuteone.view.js', 'src/israel/israel.view.js', 'src/phrases/phrases.view.js',
  // Scan a photo, Sounds and Word Sprint (preview routes): view code only, fetched on first open (keeps first install under 3.95 MiB with the launch branch).
  'src/photo/scan.view.js', 'src/pronunciation/sounds.view.js', 'src/sprint/sprint.view.js',
  // lane 6 (12 Nov round 2): the placement check's page, item builder and loader (preview route /placement, about 19 KB; Home and the
  // welcome flow use only src/placement/start.js and data/placement/config.json, which stay installed), and the trope families and
  // per-aliyah practice page: fetched on first open, runtime-cached.
  'src/placement/placement.view.js', 'src/placement/model.js', 'src/placement/loader.js', 'src/trope/families.js', 'src/trope/practice.view.js',
  // Cursive display font: only fetched when the cursive script setting is on (font-display: swap falls back otherwise).
  'assets/fonts/web/gveret-levin.woff2',
  // Star of David light stylesheet: loaded when #/light first opens, runtime-cached.
  'assets/css/light.css',
  // Word notes stylesheet: loaded with the first Word Notes section, runtime-cached.
  'assets/css/words.css']);
export const isOnDemand = (rel) => !KEEP_DATA.has(rel) && (isToolCode(rel) || ON_DEMAND_FILES.has(rel) || /^data\/curriculum\/resource-concepts-/.test(rel) || ON_DEMAND_PREFIXES.some((p) => rel.startsWith(p)));
const DATA_ONLY_JSON = (rel) => !rel.startsWith('data/') || rel.endsWith('.json');

function walk(dir, out = [], root = repoRoot) {
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out, root); else out.push(relative(root, p).split(sep).join('/'));
  }
  return out;
}

/** @param {string} [root] site root to scan (repo root by default; tools/build-static.mjs passes dist/) */
export function computeManifest(root = repoRoot) {
  const all = ['index.html', 'offline.html', 'manifest.webmanifest'];
  for (const d of INCLUDE_DIRS) { try { all.push(...walk(join(root, d), [], root).filter((r) => !SKIP(r) && DATA_ONLY_JSON(r) && statSync(join(root, r)).size <= MAX_FILE_BYTES)); } catch { /* dir missing */ } }
  const files = all.filter((f) => !isOnDemand(f)), onDemand = all.filter(isOnDemand);
  const hash = createHash('sha256'); // covers on-demand files too, so a change to them still raises the update banner as before
  for (const f of all) {
    hash.update(f);
    const bytes = readFileSync(join(root, f));
    // Git normalizes text to LF. Existing Windows checkouts can still contain
    // CRLF, so hash the committed text representation on every platform.
    // Binary assets must retain their exact bytes.
    hash.update(/\.(?:js|json|html|css|svg|webmanifest)$/i.test(f)
      ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes);
  }
  return { files, onDemand, version: hash.digest('hex').slice(0, 12) };
}

/**
 * J8 performance budget: the first install (every installed file) must stay under FIRST_INSTALL_BUDGET and its JavaScript under
 * JS_BUDGET. The main block below prints both and exits non-zero when either is exceeded, so CI's precache step fails the build.
 */
export const FIRST_INSTALL_BUDGET = Math.round(3.95 * 1048576), JS_BUDGET = Math.round(2.2 * 1048576);
export function budget(m, root = repoRoot) {
  let bytes = 0, js = 0;
  for (const f of m.files) { const n = statSync(join(root, f)).size; bytes += n; if (/\.m?js$/.test(f)) js += n; }
  const problems = [];
  if (bytes > FIRST_INSTALL_BUDGET) problems.push(`first install ${(bytes / 1048576).toFixed(3)} MiB is over the ${(FIRST_INSTALL_BUDGET / 1048576).toFixed(2)} MiB budget: move files to ON_DEMAND in tools/build-precache.mjs`);
  if (js > JS_BUDGET) problems.push(`installed JavaScript ${(js / 1048576).toFixed(3)} MiB is over the ${(JS_BUDGET / 1048576).toFixed(2)} MiB budget: load the new code lazily (a route view or a dynamic import)`);
  return { bytes, js, ok: !problems.length, problems };
}

/** Text of precache-manifest.js: ALEF_PRECACHE (installed by sw.js) and ALEF_ON_DEMAND (listed for the offline download card only). */
export function manifestText(m, by = 'tools/build-precache.mjs') {
  return `// GENERATED by ${by} - do not edit.\nself.ALEF_VERSION = ${JSON.stringify(m.version)};\nself.ALEF_PRECACHE = ${JSON.stringify(m.files, null, 1)};\nself.ALEF_ON_DEMAND = ${JSON.stringify(m.onDemand || [], null, 1)};\n`;
}

/** Writes src/shell/views.generated.js: every src/**\/*.view.js on disk, so the shell can hide routes whose view is not built yet. */
export function writeViewList(root = repoRoot) {
  const views = walk(join(root, 'src'), [], join(root, 'src')).filter((r) => r.endsWith('.view.js') && !r.startsWith('_'));
  writeFileSync(join(root, 'src/shell/views.generated.js'), `// GENERATED by tools/build-precache.mjs - do not edit. View modules present in this build (paths relative to src/).\nexport const VIEW_FILES = ${JSON.stringify(views)};\n`);
  return views;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Course totals, audio catalogue counts and the build stamp first (src/lib/counts.generated.js, index.html meta), so the
  // precache hash below covers them and every deploy that refreshes the precache list also refreshes the app's own figures.
  const { writeCounts } = await import('./counts/build-counts.mjs');
  // lane1112-2 (M-04, R-12): a release build (--stamp, run by npm run release) runs the deploy-time asset check first and stops on any
  // gap, so no release is stamped with one; the evidence file (audit/asset-check.json) is written after the stamp, so it names this build.
  const release = process.argv.includes('--stamp');
  const assets = release ? await import('./deploy/check-assets.mjs') : null;
  const checked = release ? await assets.checkAssets({ files: !process.argv.includes('--no-files') }) : null;
  if (checked && !checked.ok) {
    console.error(`release stopped: the asset check found ${checked.gaps.length} gap(s); run node tools/deploy/check-assets.mjs for the list`);
    process.exit(1);
  }
  // The build time moves when a total or the version changes, or when asked with --stamp (do that for a release build).
  // A plain rebuild is reproducible, so CI's "Precache manifest is current" check (rebuild, then git diff) passes.
  const c = await writeCounts({ force: release });
  console.log(`src/lib/counts.generated.js: build ${c.build.version} ${c.build.builtAt}`);
  if (checked?.report.filesChecked) console.log(`asset check passed, evidence: ${assets.writeEvidence({ ...checked.report, build: c.build })}`);
  writeViewList();
  // lane 4: offline pack lists and sizes, before the hash covers them. Run in its own process: offline-packs.mjs imports this
  // module, and importing it from here would wait on this module's own top-level await (a module cycle that never settles).
  execFileSync(process.execPath, [join(repoRoot, 'tools/offline-packs.mjs')], { stdio: 'inherit' });
  const m = computeManifest();
  const root = repoRoot;
  writeFileSync(join(root, 'precache-manifest.js'), manifestText(m));
  console.log(`precache-manifest.js: ${m.files.length} files installed, ${m.onDemand.length} on demand, version ${m.version}`);
  const b = budget(m);
  console.log(`first install: ${(b.bytes / 1048576).toFixed(3)} MiB of ${(FIRST_INSTALL_BUDGET / 1048576).toFixed(2)} MiB (headroom ${Math.round((FIRST_INSTALL_BUDGET - b.bytes) / 1024)} KB); installed JavaScript ${(b.js / 1048576).toFixed(3)} MiB of ${(JS_BUDGET / 1048576).toFixed(2)} MiB`);
  if (!b.ok) { for (const p of b.problems) console.error('budget: ' + p); process.exit(1); }
}
