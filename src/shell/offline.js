// @ts-check
// Offline readiness (shell). Everything here is DOM-free and takes its environment as arguments (fetch, caches, navigator,
// localStorage) so it runs in Node tests. See docs/offline/README in docs/offline/SW-PROPOSALS.md for what sw.js does and does not do.
//
// WHAT "READY" MEANS HERE: every file of a feature group is present in a Cache Storage cache of this origin ("alef-shell-<version>"
// from the install-time precache, or "alef-runtime-v1" from runtime caching). It does NOT prove the feature works offline end to end:
// no browser has been run in airplane mode for this module. Audio clips are not part of any group (no recorded teacher; the few synthetic word clips are fetched when played and not tested offline).
import { requestPersistence, storageStatus } from "./backup.js";
import { MUSIC_BASE, MUSIC_TRACKS, ORIGINAL_MUSIC_TRACKS, ORIGINAL_SONG_TRACKS, playableFile } from "../listen/catalog.js";

export const PRECACHE_URL = "precache-manifest.js";
/** Approximate Web Storage limit in UTF-16 code units per origin: browsers differ (about 5 million characters in Chromium and Firefox, about 5 MB in Safari); used only for a warning. */
export const LOCAL_LIMIT_CHARS = 5_000_000;
export const WARN_RATIO = 0.7, CRITICAL_RATIO = 0.9;

// ---------- feature groups (by path prefix of precached files) ----------
/** First match wins. `route` is where a learner finds it; `needs` lists optional downloads that feature also wants. */
export const GROUPS = Object.freeze([
  { id: "calendar", label: "Calendar and reminders", test: /^(src\/curriculum\/(calendar|reminders)[^/]*|data\/calendar\/.*)$/, route: "#/calendar" },
  { id: "lessons", label: "Lessons, review and Israel dialogues", test: /^(src\/curriculum\/|data\/curriculum\/|data\/speak\/|src\/israel\/|data\/israel\/|src\/firstday\/|data\/firstday\/|src\/placement\/|data\/placement\/|src\/speak\/|src\/listen\/|data\/listen\/|src\/typing\/|data\/typing\/|src\/trope\/|data\/trope-trainer\/|src\/home\/)/, route: "#/learn" },
  { id: "letters", label: "Letters and tracing", test: /^(src\/letters\/|data\/letters\/|assets\/letters\/|src\/wordtrace\/|data\/wordtrace\/)/, route: "#/letters" },
  { id: "pronunciation", label: "Sounds and pronunciation", test: /^(src\/pronunciation\/|data\/pronunciation\/)/, route: "#/sounds" },
  { id: "reading", label: "Reading, Torah and prayer", test: /^(src\/corpus\/|data\/corpus\/|src\/torahread\/|data\/torahread\/|src\/torahreader\/|src\/ask\/|src\/festivals\/|data\/festivals\/|src\/grammar\/|data\/grammar\/|src\/service\/|src\/morning\/|data\/morning-verses\.json|data\/torah-quotes\.json|data\/service\/|src\/timedread\/|data\/timedread\/)/, route: "#/read" },
  { id: "vocab", label: "Vocabulary and Word Sprint", test: /^(src\/vocab\/|data\/vocab\/|src\/sprint\/|data\/sprint\/)/, route: "#/vocab", needs: ["vocab-packs"] },
  { id: "photo", label: "Scan a photo", test: /^(src\/photo\/|data\/photo\/)/, route: "#/scan", needs: ["ocr"] },
  { id: "progress", label: "Progress, class track and sharing", test: /^(src\/progress\/|data\/progress\/|src\/awards\/|src\/classtrack\/|data\/classtrack\/|src\/teacher\/|src\/traditions\/|data\/traditions\/)/, route: "#/progress" },
  { id: "practice", label: "Vowel points, roots, gender, record-and-compare, review-spacing preview, known-word checker, syllabus and time budget", test: /^(src\/(nikkudfade|roots|genderdrill|recordcompare|hebrewtext|fsrs|knownwords|coursemap)\/)/, route: "#/nikkud-fade" },
  { id: "phrases", label: "Common phrases and sentences", test: /^(src\/phrases\/|data\/phrases\/)/, route: "#/phrases" },
  { id: "games", label: "Hebrew games", test: /^src\/games\//, route: "#/learn" },
  { id: "books", label: "Little Books (read-aloud stories)", test: /^(src\/books\/|data\/books\/)/, route: "#/books" },
  { id: "light", label: "Star of David light", test: /^(src\/light\/|assets\/light\/|assets\/css\/light\.css$)/, route: "#/light" },
  { id: "shell", label: "App shell, settings and install", test: /^(index\.html|offline\.html|manifest\.webmanifest|src\/(app|store)\.js|src\/shell\/|src\/lib\/|data\/fun\/|src\/motion\/|src\/img\/|data\/img\/|data\/images\/|data\/legal\/|src\/audio\/|data\/audio\/|src\/onboarding\/|data\/onboarding\/|assets\/)/, route: "#/" },
]);
export const groupOf = (path) => GROUPS.find((g) => g.test.test(path))?.id || "other";

/** Optional downloads that are NOT in the install-time precache (see tools/build-precache.mjs SKIP). Names verified on disk by tests/offline.test.js. */
export function optionalGroups(tradition = "sephardi") {
  const t = ["israeli", "sephardi", "ashkenazi"].includes(tradition) ? tradition : "sephardi";
  return [
    { id: "audio-shard", label: `Word audio list (${t})`, urls: [`data/audio/manifest-words-${t}.json`], approxMB: 0.9 },
    { id: "vocab-packs", label: "Vocabulary lists (5,000 words)", urls: [500, 1000, 2000, 5000].map((n) => `data/vocab/packs/vocab5k-tier-${n}.json`), approxMB: 0.95 },
    // Music is optional, so it is never part of "ready": these let a learner take it offline on purpose (sw.js keeps it in alef-music-v1).
    { id: "music-beds", label: "Game music (optional)", urls: [...MUSIC_TRACKS, ...ORIGINAL_MUSIC_TRACKS].map((m) => MUSIC_BASE + playableFile(m.file)), approxMB: 27.4 },
    { id: "songs", label: "Songs (optional)", urls: ORIGINAL_SONG_TRACKS.map((m) => MUSIC_BASE + m.file), approxMB: 16.3 },
    { id: "ocr", label: "Photo reader (text recognition)", urls: ["assets/vendor/_tesseract/tesseract.esm.min.js", "assets/vendor/_tesseract/worker.min.js", "assets/vendor/_tesseract/tesseract-core-simd-lstm.wasm.js", "assets/vendor/_tesseract/heb.traineddata"], approxMB: 5.0 },
  ];
}

/**
 * Files that tools/build-precache.mjs lists as ALEF_ON_DEMAND: NOT installed with the app (first install is small, v0 pages only),
 * fetched when a learner first opens the page that needs them or all at once by "Download everything". Same shape as optionalGroups()
 * so the Use-Aleph-offline card can list them; `approxMB` is measured from the repo on 2026-11-04 and only a hint.
 * First match wins; anything unmatched lands in "More pages and data".
 */
export const ON_DEMAND_GROUPS = Object.freeze([
  { id: "od-practice", label: "Vowel-point, root, gender, known-word and record-and-compare practice data", test: /^(data\/(nikkudfade|roots|gender|knownwords)\/|src\/(recordcompare|roots|nikkudfade|genderdrill|knownwords|fsrs)\/[a-z]+\.view\.js$|src\/roots\/(model|binyanim|links|tree|listen)\.js$|src\/pairs\/)/, approxMB: 1.3 }, // lane 3 (12 Nov): + binyanim.js, links.js, dict-links.json
  { id: "od-picture-index", label: "Picture index (which picture goes with which word, letter and lesson)", test: /^data\/img\/index\.json$/, approxMB: 0.26 },
  { id: "od-vocab", label: "Vocabulary data and theme packs", test: /^(data\/vocab\/|data\/img\/word-aliases\.json$)/, approxMB: 5.9 }, // the aliases let the dictionary find its word pictures
  { id: "od-listen-tools", label: "Playback bar, Listening Practice, play-all lists and audio packs", test: /^src\/audiolab\//, approxMB: 0.1 }, // audio lane
  { id: "od-audio-index", label: "Audio clip list (core)", test: /^data\/audio\//, approxMB: 2.6 },
  { id: "od-pronunciation", label: "Sounds and pronunciation data", test: /^data\/pronunciation\//, approxMB: 0.8 },
  { id: "od-speak", label: "Speaking, Israel dialogues, everyday phrases, listening, typing, writing, word tracing", test: /^(data\/(speak|israel|listen|typing|wordtrace)\/|src\/(wordtrace|typing|handcheck|writing)\/|src\/israel\/israel\.view\.js$|src\/phrases\/phrases\.view\.js$)/, approxMB: 0.53 },
  { id: "od-trip", label: "Israel trip: the Trip Planner and the restaurant scene", test: /^src\/trip\//, approxMB: 0.03 },
  { id: "od-reading", label: "Reading, festivals, calendar, grammar and pronunciation-style data", test: /^data\/((corpus|torahread|festivals|calendar|grammar|traditions|trope-trainer)\/|torah-quotes\.json$)/, approxMB: 0.5 },
  { id: "od-intermediate", label: "Intermediate lessons and class track", test: /^data\/curriculum\//, approxMB: 0.6 },
  { id: "od-letter-pictures", label: "Letter memory pictures (the rest of the alphabet)", test: /^assets\/letters\/morph\//, approxMB: 0.09 },
  { id: "od-screens", label: "Install-prompt screenshots", test: /^assets\/screen(s|shots)\//, approxMB: 0.5 },
  { id: "od-pictures", label: "Book, story and speaking-practice pictures", test: /^assets\/(game-art|letter-cartoons|books|speak-hold|speak-candidates)\//, approxMB: 123.45 },
  { id: "od-games", label: "Games (preview-game code, word data and arcade art)", test: /^(src\/games\/|data\/games\/|assets\/games\/)/, approxMB: 1.4 },
  { id: "od-camera", label: "Scan and Camera Translator (reading tools and sign word list)", test: /^((src\/camera|data\/camera)\/|src\/photo\/(live-capture|match-prayer|preprocess|word-card|engines\/(index|local-server|mock|tesseract-browser))\.js$)/, approxMB: 0.08 },
  { id: "od-vowel-marks", label: "Vowel mark button (code only; the vowel mark packs are downloaded separately)", test: /^src\/nikud\//, approxMB: 0.02 },
  { id: "od-books", label: "Little books (code and book texts)", test: /^(src\/books|data\/books)\//, approxMB: 0.04 },
  { id: "od-synagogues", label: "Reform Synagogues", test: /^(src\/synagogues|data\/synagogues|assets\/synagogues)\//, approxMB: 111 },
  { id: "od-library", label: "Library articles", test: /^(src\/library|data\/library)\//, approxMB: 0.07 },
  { id: "od-videos", label: "Letter videos", test: /^(assets\/videos|data\/videos)\//, approxMB: 2 },
  { id: "od-lab", label: "Brain Lab", test: /^(src\/lab|data\/lab)\//, approxMB: 0.06 },
  { id: "od-retention", label: "Streak, gems, hearts and practice league", test: /^src\/retention\//, approxMB: 0.1 },
  { id: "od-service", label: "Follow the Service, the Shabbat Companion and Prayer Practice", test: /^(src\/service\/|data\/service\/companion\.json$)/, approxMB: 0.1 }, // lane 5: Shabbat Companion data
  { id: "od-awards", label: "Awards gallery and certificate", test: /^src\/awards\/(?:gallery\.view|proof-font|certificate|icons)\.js$/, approxMB: 0.11 },
  { id: "od-torahreader", label: "Torah reader page, its Hebrew recording index and the finger guide's word timing", test: /^src\/(torahreader\/(torahreader\.view|word-timing|finger-follow|loader)|shell\/torah-he-index)\.js$/, approxMB: 0.06 },
  { id: "od-preview-pages", label: "Class track, pronunciation comparison, Sound like a local, the calendar, the privacy screen, Sounds, Scan a photo, Word Sprint and Timed read-aloud (route code)", test: /^src\/(classtrack\/classtrack|pronunciation\/compare|israel\/israel|curriculum\/calendar|shell\/privacy|photo\/scan|pronunciation\/sounds|sprint\/sprint|timedread\/timedread)\.view\.js$/, approxMB: 0.09 },
  { id: "od-rimon", label: "Rimon's stills (code, styles and light WebP sheets)", test: /^(src\/shell\/(rimon-(stage|triggers|stills\.generated|model)|mascot)\.js|assets\/css\/rimon-stills.css|assets\/img\/rimon\/web\/)/, approxMB: 1.6 },
  { id: "od-images", label: "Picture approvals and word cues", test: /^data\/images\//, approxMB: 0.20 },
  { id: "od-letters", label: "Letter art concepts and keyboard layout", test: /^data\/letters\//, approxMB: 0.08 },
  { id: "od-home", label: "Home prayers and morning verses", test: /^(data\/homepage\/|data\/morning-verses\.json)/, approxMB: 0.09 },
  { id: "od-ask", label: "Ask the Torah: the checked answers", test: /^(data\/ask\/|src\/ask\/|src\/alef-tools\/)/, approxMB: 2.8 },
  { id: "od-firstday", label: "First-day minute-one data and the word builder", test: /^(data\/builder_symbols\.json$|data\/firstday\/|src\/firstday\/minuteone\.view\.js$|data\/builder_words\.json$)/, approxMB: 0.2 },
  { id: "od-fonts", label: "Cursive display font (used only with the cursive script setting)", test: /^assets\/fonts\//, approxMB: 0.03 },
  { id: "od-traditions-code", label: "Traditions pages (preview-route code)", test: /^src\/traditions\//, approxMB: 0.04 },
  { id: "od-coursemap", label: "Syllabus, time budget, course map, checkpoints, mixed review, benchmarks, rules and grammar notes (page code)", test: /^src\/(coursemap\/|grammar\/(grammar\.view|model)\.js$)/, approxMB: 0.15 },
  { id: "od-vocab-code", label: "Vocabulary browser (preview-route code)", test: /^src\/vocab\//, approxMB: 0.06 },
  { id: "od-talk", label: "Talk page and its stored lines", test: /^(src\/talk\/|data\/talk\/)/, approxMB: 0.25 },
  { id: "od-speak-code", label: "Say it page and speaking scores (preview-route code)", test: /^src\/speak\/(speak|score|check)\.js$/, approxMB: 0.08 },
  { id: "od-voice", label: "Speaking Studio (record and compare, shadowing, voice journal)", test: /^src\/voice\//, approxMB: 0.04 }, // siddur-speaking lane
  { id: "od-listen-device", label: "Listening on this device (the code only; the listening packs are downloaded on the Language Packs page)", test: /^(src\/speak\/(ondevice|lettercheck)\.js$)/, approxMB: 0.03 }, // speech lane
  { id: "od-music", label: "Game music player, Songs page, English read-aloud and the playing state", test: /^src\/(audio\/(synth-music|sting)|shell\/(speak-english|play-state)|listen\/songs\.view)\.js$/, approxMB: 0.04 },
  { id: "od-day-code", label: "Calendar day pages, add-to-calendar box, morning screen, intermediate lessons, practical units, the Curriculum page and Israel units (route code)", test: /^(src\/curriculum\/(day\.view|calendar\.day|calendar\.addpanel|calendar\.quickadd|intermediate\.view|practical\.view|practical-progress|practical-written|israel-units|israel-units\.view|path\.view|path\.model)\.js|src\/morning\/morning\.view\.js|assets\/css\/curriculum\.css)$/, approxMB: 0.11 },
  { id: "od-learn-practice", label: "Learn practice screens (review, loanwords, drills and dialogues)", test: /^src\/curriculum\/(review|loanwords|spotit|checkpoint|dialogues|ladder|fade|gender|scaffold)\.view\.js$/, approxMB: 0.07 },
  { id: "od-teacher", label: "Share my progress and class summary", test: /^src\/teacher\//, approxMB: 0.02 },
  { id: "od-light", label: "Star of David light (page, style and printable stencil)", test: /^(src\/light\/|assets\/light\/|assets\/css\/light\.css$)/, approxMB: 0.02 },
  // Lane 1 (M-08, 12 Nov): the code for About's Held Recordings list (its data file is in "Audio clip list" above).
  { id: "od-held", label: "Held Recordings list on About", test: /^src\/shell\/held-recordings\.js$/, approxMB: 0.01 },
  { id: "od-data-health", label: "Data health (the file-check page)", test: /^(data\/dev\/|src\/shell\/data-health\.view\.js$)/, approxMB: 0.22 },
  // Word notes (12 Nov): the per-lesson notes and the card code. Listed before the Language Packs group, which would otherwise claim the tools folder.
  { id: "od-words", label: "Word notes for every lesson (tap a Hebrew word)", test: /^(src\/words\/|assets\/vendor\/_alef-tools\/morph@|assets\/css\/words\.css$)/, approxMB: 1.2 },
  // alef-tools lane 7 (12 Nov): the Language Packs page and the pack downloader. Code only: a pack itself is downloaded on that page, on request.
  { id: "od-packs", label: "Language Packs page and the pack downloader (the packs themselves are downloaded on that page)", test: /^(src\/settings\/|data\/packs\/|assets\/vendor\/_alef-tools\/)/, approxMB: 0.05 },
  // together lane (12 Nov, R1 to R10): profiles, Study Hall, challenge codes, buddy pairing, gifts and ratings (page code)
  { id: "od-together", label: "Profiles, Study Hall, Challenge A Friend, Buddy Pairing, Gift A Lesson and My Ratings (page code)", test: /^src\/together\//, approxMB: 0.08 },
  { id: "od-sync", label: "Move to another device, your certificate and the offline pack lists", test: /^(src\/sync\/|data\/offline\/)/, approxMB: 0.08 }, // lane 4 (12 Nov)
  // lane 6 (12 Nov round 2): Reading Without Vowels, the placement check page, trope families and per-aliyah practice (route code)
  { id: "od-bridge-trope-placement", label: "Reading without vowels, the placement check, trope families and aliyah practice (route code)", test: /^src\/(bridge\/|placement\/(placement\.view|model|loader)\.js$|trope\/(families|practice\.view)\.js$)/, approxMB: 0.07 },
  // lane platform (12 Nov): its pages and models (scheduler state and fit, what's new, my data, mastery, cram, my week, shortcuts) and the change list
  // printable workbooks per belt (25 Nov 2026 critique): the Workbook page and the code that builds the pages from the lessons
  { id: "od-workbook", label: "Printable workbooks (the Workbook page and its page builder)", test: /^(src\/workbook\/|src\/shell\/workbook\.view\.js$)/, approxMB: 0.04 },
  { id: "od-platform", label: "Review scheduler details, What's New, My Data, Mastery Map, Cram, My Week and Keyboard Shortcuts (route code and the change list)", test: /^(src\/(platform|collection)\/|data\/platform\/|src\/fsrs\/fsrs6\.js$)/, approxMB: 0.06 },
  { id: "od-grammar", label: "Grammar notes (route code) and a speaking-check model", test: /^src\/(grammar\/|speak\/dss\.model\.js$)/, approxMB: 0.05 },
  // reading lane (12 Nov): Reading Tools (#/readlab), its code and its two word lookups (family letters and patterns; stress)
  { id: "od-importer", label: "Read Your Own Text and the reading-ladder stage line (code only; it uses the dictionary already listed)", test: /^src\/importer\//, approxMB: 0.02 }, // group Q
  { id: "od-readlab", label: "Reading Tools: code, family-letter and stress word lists", test: /^(src|data)\/readlab\//, approxMB: 0.6 },
  { id: "od-torah-study", label: "This week's parashah, Torah Search, Word by Word, Cross-References, Trope Melody, the verse notebook, and the word tools behind Word Sprint and the books' word marks", test: /^(src\/torahstudy\/|data\/torahstudy\/|src\/chant\/|src\/sprint\/(model|loader)\.js$|src\/knownwords\/validate\.js$)/, approxMB: 0.75 }, // lane games-books
]);
/** Group a list of ALEF_ON_DEMAND paths into optional-download entries ({id,label,urls,approxMB}); empty groups are dropped. */
export function onDemandGroups(onDemand = []) {
  const by = new Map(); const rest = [];
  for (const u of onDemand) { const g = ON_DEMAND_GROUPS.find((x) => x.test.test(u)); if (!g) rest.push(u); else by.set(g.id, [...(by.get(g.id) || []), u]); }
  const out = ON_DEMAND_GROUPS.filter((g) => by.has(g.id)).map((g) => ({ id: g.id, label: g.label, urls: by.get(g.id), approxMB: g.approxMB }));
  if (rest.length) out.push({ id: "od-other", label: "More pages and data", urls: rest, approxMB: 0.1 });
  return out;
}

// ---------- the precache list, read from the page ----------
/**
 * Parse tools/build-precache.mjs output WITHOUT eval (the site CSP has no unsafe-eval): version string and the JSON array.
 * `onDemand` is ALEF_ON_DEMAND (files that are not installed up front; empty for older manifests).
 * @returns {{version:string|null, files:string[], onDemand:string[]}}
 */
export function parsePrecacheText(text) {
  const v = /self\.ALEF_VERSION\s*=\s*("(?:[^"\\]|\\.)*")/.exec(text);
  const a = /self\.ALEF_PRECACHE\s*=\s*(\[[\s\S]*?\])\s*;/.exec(text);
  let files = [];
  try { if (a) { const j = JSON.parse(a[1]); if (Array.isArray(j)) files = j.filter((x) => typeof x === "string"); } } catch { /* leave empty */ }
  let version = null; try { if (v) version = JSON.parse(v[1]); } catch { /* ignore */ }
  let onDemand = [];
  try { const o = /self\.ALEF_ON_DEMAND\s*=\s*(\[[\s\S]*?\])\s*;/.exec(text); if (o) { const j = JSON.parse(o[1]); if (Array.isArray(j)) onDemand = j.filter((x) => typeof x === "string"); } } catch { /* leave empty */ }
  return { version, files, onDemand };
}
/** Fetch and parse precache-manifest.js (served by the worker/cache, so it works offline once installed). Throws on HTTP failure. */
export async function loadPrecacheList(fetchFn = globalThis.fetch?.bind(globalThis), url = PRECACHE_URL) {
  if (!fetchFn) throw new Error("fetch is not available");
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`could not read ${url}: HTTP ${res.status}`);
  return parsePrecacheText(await res.text());
}

// ---------- what is in the caches ----------
/**
 * Compare a file list with Cache Storage. Never throws (no Cache API => everything "missing", supported:false).
 * @param {string[]} files
 * @param {{caches?:any, measure?:boolean, concurrency?:number}} [opt]
 * @returns {Promise<{supported:boolean, cacheNames:string[], total:number, cached:number, missing:string[], bytes:number|null, groups:{id:string,label:string,route?:string,total:number,cached:number,bytes:number|null,state:"ready"|"partial"|"missing",needs?:string[]}[]}>}
 */
export async function cacheReport(files, opt = {}) {
  const C = opt.caches ?? globalThis.caches;
  const measure = opt.measure !== false;
  const empty = (supported) => ({ supported, cacheNames: [], total: files.length, cached: 0, missing: [...files], bytes: null, groups: buildGroups(files, new Map(), measure) });
  if (!C || typeof C.keys !== "function") return empty(false);
  let names = [];
  const opened = [];
  try {
    names = (await C.keys()).filter((k) => /^alef-/.test(k));
    for (const n of names) opened.push(await C.open(n));
  } catch { return empty(true); }
  const hit = new Map(); // path -> size|null
  const queue = [...files];
  const worker = async () => {
    while (queue.length) {
      const f = queue.shift();
      for (const c of opened) {
        let res = null;
        try { res = await c.match(f); } catch { res = null; }
        if (!res) continue;
        let size = null;
        if (measure) { try { size = (await res.clone().blob()).size; } catch { const cl = Number(res.headers?.get?.("content-length")); size = Number.isFinite(cl) ? cl : null; } }
        hit.set(f, size); break;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, opt.concurrency ?? 8) }, worker));
  const missing = files.filter((f) => !hit.has(f));
  const bytes = measure ? [...hit.values()].reduce((s, n) => s + (n || 0), 0) : null;
  return { supported: true, cacheNames: names, total: files.length, cached: hit.size, missing, bytes, groups: buildGroups(files, hit, measure) };
}
function buildGroups(files, hit, measure) {
  const by = new Map();
  for (const f of files) {
    const id = groupOf(f);
    const g = by.get(id) || { id, total: 0, cached: 0, bytes: measure ? 0 : null };
    g.total++; if (hit.has(f)) { g.cached++; if (measure) g.bytes += hit.get(f) || 0; }
    by.set(id, g);
  }
  const out = [];
  for (const def of [...GROUPS, { id: "other", label: "Other files", route: undefined }]) {
    const g = by.get(def.id); if (!g) continue;
    out.push({ ...g, label: def.label, route: def.route, needs: def.needs, state: g.cached === g.total ? "ready" : g.cached === 0 ? "missing" : "partial" });
  }
  return out;
}

// ---------- warming the cache ----------
/**
 * Fetch URLs so the service worker caches them (its fetch handler stores same-origin GETs: precache hits in the shell cache,
 * everything else in "alef-runtime-v1"). Concurrency-limited, one retry, resumable (call again with only the failed urls), cancellable.
 * @param {string[]} urls
 * @param {{fetch?:Function, concurrency?:number, retries?:number, signal?:AbortSignal, onProgress?:(p:{done:number,total:number,url:string,ok:boolean,bytes:number})=>void, sleep?:(ms:number)=>Promise<void>, online?:()=>boolean}} [opt]
 * @returns {Promise<{total:number, done:number, ok:number, failed:{url:string, reason:string}[], bytes:number, aborted:boolean, offline:boolean}>}
 */
export async function warmCache(urls, opt = {}) {
  const f = opt.fetch ?? globalThis.fetch?.bind(globalThis);
  const sleep = opt.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const out = { total: urls.length, done: 0, ok: 0, failed: [], bytes: 0, aborted: false, offline: false };
  if (!f) { out.failed = urls.map((url) => ({ url, reason: "fetch is not available" })); return out; }
  if (opt.online && !opt.online()) { out.offline = true; out.failed = urls.map((url) => ({ url, reason: "offline" })); return out; }
  const queue = [...urls];
  const one = async (url) => {
    let reason = "unknown";
    for (let attempt = 0; attempt <= (opt.retries ?? 1); attempt++) {
      if (opt.signal?.aborted) { out.aborted = true; return { ok: false, reason: "cancelled", bytes: 0, cancelled: true }; }
      try {
        const res = await f(url, { cache: "reload", signal: opt.signal });
        if (!res.ok) { reason = `HTTP ${res.status}`; if (res.status === 404) break; }
        else { const buf = await res.arrayBuffer(); return { ok: true, reason: "", bytes: buf.byteLength }; } // reading the body lets the worker finish its cache write
      } catch (e) {
        if (opt.signal?.aborted) { out.aborted = true; return { ok: false, reason: "cancelled", bytes: 0, cancelled: true }; }
        reason = String(e?.message || e || "network error");
      }
      if (attempt < (opt.retries ?? 1)) await sleep(500);
    }
    return { ok: false, reason, bytes: 0 };
  };
  const worker = async () => {
    while (queue.length && !out.aborted) {
      const url = queue.shift();
      const r = await one(url);
      if (r.cancelled) { out.aborted = true; break; }
      out.done++; out.bytes += r.bytes;
      if (r.ok) out.ok++; else out.failed.push({ url, reason: r.reason });
      try { opt.onProgress?.({ done: out.done, total: out.total, url, ok: r.ok, bytes: out.bytes }); } catch { /* listener bug */ }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, opt.concurrency ?? 4) }, worker));
  if (out.aborted) out.failed.push(...queue.map((url) => ({ url, reason: "cancelled" })));
  return out;
}

/**
 * "Download everything": fetch precache files that are missing from the caches (the installed worker already holds the rest),
 * plus the chosen optional groups (skipping any file already cached). Returns the warm summary plus a fresh report.
 */
export async function downloadEverything(opt = {}) {
  const list = opt.files ?? (await loadPrecacheList(opt.fetch)).files;
  const before = await cacheReport([...list, ...(opt.extraUrls ?? [])], { caches: opt.caches, measure: false });
  const todo = opt.force ? [...list, ...(opt.extraUrls ?? [])] : before.missing;
  const summary = await warmCache(todo, opt);
  const after = await cacheReport(list, { caches: opt.caches });
  return { ...summary, skipped: before.total - before.missing.length, requested: todo.length, report: after };
}

// ---------- storage health ----------
const level = (r) => (r == null ? "unknown" : r >= CRITICAL_RATIO ? "critical" : r >= WARN_RATIO ? "warn" : "ok");

/** Characters held in Web Storage (all keys of the origin; the quota is per origin) and the part under `prefix`. Never throws. */
export function localStorageUsage(storage = globalThis.localStorage, prefix = "alef:") {
  let used = 0, mine = 0, keys = 0;
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i); if (k == null) continue;
      const n = k.length + String(storage.getItem(k) ?? "").length;
      used += n; keys++; if (k.startsWith(prefix)) mine += n;
    }
  } catch { return { supported: false, usedChars: 0, alefChars: 0, keys: 0, limitChars: LOCAL_LIMIT_CHARS, ratio: null, level: "unknown" }; }
  const ratio = used / LOCAL_LIMIT_CHARS;
  return { supported: true, usedChars: used, alefChars: mine, keys, limitChars: LOCAL_LIMIT_CHARS, ratio, level: level(ratio) };
}

/**
 * Whole picture for the card. `exportRoute` is where the backup download lives (the Settings screen); null when that route is absent.
 * @param {{navigator?:any, localStorage?:any, hasRoute?:(name:string)=>boolean}} [env]
 */
export async function storageHealth(env = {}) {
  const nav = env.navigator ?? globalThis.navigator;
  const st = await storageStatus(nav);
  const originRatio = st.usage != null && st.quota ? st.usage / st.quota : null;
  const local = localStorageUsage(env.localStorage ?? globalThis.localStorage);
  const rank = { unknown: 0, ok: 1, warn: 2, critical: 3 };
  const overall = [level(originRatio), local.level].sort((a, b) => rank[b] - rank[a])[0];
  const exportRoute = env.hasRoute ? (env.hasRoute("settings") ? "#/settings" : null) : "#/settings";
  const advice = [];
  if (local.level === "warn" || local.level === "critical") advice.push(`Saved progress and settings use about ${Math.round(local.ratio * 100)}% of the space this browser gives the site for them. Download a backup${exportRoute ? " from Settings" : ""} and tell whoever looks after Aleph; saving may start failing near the limit.`);
  if (level(originRatio) === "warn" || level(originRatio) === "critical") advice.push("The browser says this site uses most of its allowed storage (mostly offline copies). Clearing the offline copies is safe; progress is kept separately.");
  if (st.supported && st.persisted === false) advice.push("Progress is not protected from automatic browser clean-up. Use \"Protect my progress\", and keep a backup file.");
  return { persist: { supported: st.supported, persisted: st.persisted }, origin: { usage: st.usage, quota: st.quota, ratio: originRatio, level: level(originRatio) }, local, level: overall, exportRoute, advice };
}
/** Call from a click only. */
export const protectProgress = (nav) => requestPersistence(nav);

export const fmtBytes = (n) => (n == null ? "unknown" : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);
