/**
 * Vocabulary screen (#/vocab): browse the dictionary list (totals from src/lib/counts.js) by tier / topic / search, and review words with the app's SRS.
 * Data is loaded lazily, one tier file at a time (data/vocab/packs/vocab5k-tier-<n>.json, see loader.js).
 * Review cards live in store key "srs.vocab" (ids "vocab:<id>") so they never appear in the lesson review queue.
 * The list is a machine-built DRAFT: no Hebrew educator has proofread it, and the screen says so.
 */
/** Dictionary recordings: one list, fetched the first time a dictionary-only clip is played, then given to the player. */
let dictAudio = null;
function loadDictionaryAudio(ctx) {
  if (!dictAudio) dictAudio = fetch(new URL('../../data/vocab/audio-dictionary.json', import.meta.url)).then((r) => (r.ok ? r.json() : [])).then((list) => { ctx.audio?.extend?.(list); return true; }).catch(() => { dictAudio = null; return false; });
  return dictAudio;
}
import { el, heText, tr, storeGet, storeSet } from '../curriculum/dom.js';
import { review, due, MS_DAY } from '../curriculum/srs.js';
import { loadTier, TIER_BANDS } from './loader.js';
import { translitFor, TRAD } from './model.js';
import { TIER_LABEL, POS_LABEL, VOCAB_CARDS_KEY, stripPoints, addCards, cardId, CARD_PREFIX, rankEntries, isExactBand, isShortQuery, keepBand, fold, BAND } from './model.js';
import { aliasHits, aliasNote } from './aliases.js';
import { suggestSpellings } from './rank.js';
import { chipsFor, hyphenated } from '../pronunciation/syllables.js';
import { isFunction } from './vocab.js';
import { plural } from '../shell/plural.js';
import { DICTIONARY, fmt, dictionaryScopeNote } from '../lib/counts.js';
/** The browse total, the same number as the page title (src/lib/counts.js, counted from the served word packs). */
export const ALL_WORDS_LABEL = `All ${fmt(DICTIONARY.words)} words`;
/** What the title's number counts, said once on the page (M-01): the learner list plus how it sits inside the full data file. */
export const SCOPE_NOTE = dictionaryScopeNote();
import { NO_AUDIO, DEVICE_LABEL, NAME_NOT_PLAYED } from '../shell/audio-access.js';
import { isAudioFree } from '../shell/audiofree.js';
import { uiEnglish, displayHebrew, isNameWord, NAME_ABBREV } from '../shell/names.js';
import { sourcesLine } from '../shell/sources.js';
import { loadJson } from '../speak/loader.js';
import { lookupClip, alternateClip, planIsExactFile, clipCaption, unavailableLine, CLIP_RATES, SPEED_BUTTONS, CHECKING } from './clips.js';

/** Shown under the search box. The 5,000 glosses are not rewritten by this screen. */
export const SENSE_NOTE = 'A greeting search such as hi or hello can lead with a word whose stored gloss is different. That lead is labelled, and the gloss on the card is not changed. An exact transliteration is labelled separately. For a short search, words that only contain those letters stay hidden until you ask for them. Glosses in the dictionary list are the stored sense, often only the first dictionary sense.';

const PAGE = 40;          // cards rendered per page
const ADD_LIMIT = 100;    // words added to reviews per click
const SESSION = 20;       // cards per review session
/** Store key for the review option "group words that share family letters" (lane 3, 12 Nov, #15d). */
export const GROUP_KEY = 'vocab.reviewGroup';
const RATINGS = [[1, 'Again', 'forgot it'], [2, 'Hard', 'got it with effort'], [3, 'Good', 'got it'], [4, 'Easy', 'no effort']];
const hasTag = (e, t) => Array.isArray(e.tags) && e.tags.includes(t);
/** Tag filter options: value -> label. 'function' is the closed-class group. */
export const TAG_FILTERS = [['', 'All kinds of words'], ['prayer', 'Prayer'], ['jewish-life', 'Jewish life'], ['function', 'Function words'], ['biblical', 'Biblical'], ['colloquial', 'Colloquial']];
export const FN_TOPIC = '__function';
/** Words that "Add to reviews" in bulk skips: forms of another word and rare senses. A single card's own button still adds them. */
export const skippedInBulk = (e) => !!e.isForm || hasTag(e, 'rare-sense');
/** Browse filter: tag, word forms, and topic, then relevance order. Returns {entry, band}. */
export function applyRanked(entries, { tag = '', topic = '', showForms = false, query = '', broad = false } = {}, translitOf) {
  let out = entries;
  if (!showForms) out = out.filter((e) => !e.isForm);
  if (tag) out = out.filter((e) => hasTag(e, tag));
  if (topic === FN_TOPIC) out = out.filter(isFunction);
  else if (topic) out = out.filter((e) => !isFunction(e) && e.topic === topic);
  const ranked = rankEntries(out, query, translitOf);
  const aliases = aliasHits(out, query, fold);
  const aliasIds = new Set(aliases.map((x) => x.entry.id));
  const merged = [...aliases, ...ranked.filter((x) => !aliasIds.has(x.entry.id))];
  return merged.filter((x) => keepBand(x.band, query, broad));
}
/** Same rows as applyRanked, entries only, for callers that do not need the band. */
export function applyFilters(entries, sel) {
  return applyRanked(entries, sel).map((x) => x.entry);
}

export const ATTRIBUTION = 'Word meanings were written for Aleph by John Khan. Word ranking derived from the OpenSubtitles-based FrequencyWords lists by Hermit Dave (CC BY-SA 4.0). Example sentences: Tatoeba contributors (CC BY 2.0 FR), credited with each sentence.';
export const DRAFT_NOTICE = '';

const CSS = `
.alef-vocab .vc-controls{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));margin-block:1rem}
.alef-vocab label{display:block;font-weight:600;margin-block-end:.25rem}
.alef-vocab select,.alef-vocab input[type=search]{width:100%;min-block-size:var(--tap,48px);font:inherit;padding:.4rem .6rem;border:2px solid var(--border,#999);border-radius:8px;background:var(--card,#fff);color:inherit}
.alef-vocab .vc-list{list-style:none;margin:0;padding:0;display:grid;gap:.75rem}
.alef-vocab .vc-card{display:grid;gap:.25rem}
.alef-vocab .vc-card p{margin:0}
.alef-vocab .vc-card .btn{padding:.3rem .8rem;font-size:.95rem}
.alef-vocab .vc-he{font-size:2rem;line-height:1.3}
.alef-vocab .vc-big{font-size:3.5rem;line-height:1.3;text-align:center}
.alef-vocab .vc-meta{color:var(--muted,#555);font-size:.9rem}
.alef-vocab button.btn{min-inline-size:var(--tap,48px)}
.alef-vocab .vc-modes{display:flex;gap:.5rem;flex-wrap:wrap}
.alef-vocab .vc-modes [aria-pressed=true]{background:var(--accent);color:var(--accent-fg)}
.alef-vocab .vc-modes [aria-pressed=false]{background:transparent;color:var(--accent)}
.alef-vocab .vc-rate{display:grid;grid-template-columns:repeat(auto-fit,minmax(6rem,1fr));gap:.5rem}
.alef-vocab .vc-check{display:flex;align-items:center;gap:.5rem;min-block-size:var(--tap,48px)}
.alef-vocab .vc-check input{inline-size:1.5rem;block-size:1.5rem}
.alef-vocab .vc-check label{margin:0;font-weight:600}
.alef-vocab .vc-speed{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.alef-vocab .vc-badge{display:inline-block;border:1px solid currentColor;border-radius:6px;padding:0 .4rem;font-size:.85rem;font-weight:700}
.alef-vocab .vc-forms{display:flex;flex-wrap:wrap;gap:.25rem .75rem;align-items:baseline}
.alef-vocab .vc-forms span[lang=he]{font-size:1.2rem}
.alef-vocab .vc-example{border-inline-start:3px solid var(--accent,#2a6);padding-inline-start:.6rem;margin-block:.3rem}
.alef-vocab .vc-example p{margin:.1rem 0}
.alef-vocab .vc-example [lang=he]{font-size:1.3rem}
.alef-vocab footer{margin-block-start:1.5rem;font-size:.85rem;color:var(--muted,#555)}
`;
function injectStyle() {
  try {
    if (!document.head || document.getElementById?.('alef-vocab-style')) return;
    const s = document.createElement('style'); s.id = 'alef-vocab-style'; s.textContent = CSS; document.head.append(s);
  } catch { /* styling is optional */ }
}
const focusNode = (n) => { try { n?.focus?.({ preventScroll: false }); } catch { /* ignore */ } };

/** translitFor lives in model.js so global Search (src/shell/search.js) matches the same spelling (M-02). */
export { translitFor };

/** @param {HTMLElement} root @param {any} ctx */
export function mount(root, ctx) {
  injectStyle();
  let alive = true;
  const load = ctx?.vocabLoader?.loadTier || loadTier;
  const tradition = () => { const c = ctx?.settings?.get?.('congregation'); return TRAD[c] ? c : 'sephardi'; };

  const wrap = el('section', { class: 'alef-vocab', 'aria-labelledby': 'view-title' });
  const h1 = el('h1', { id: 'view-title', tabindex: '-1' }, tr(ctx, 'nav.vocab', 'Vocabulary'));
  const notice = el('p', { class: 'draft-flag', role: 'note' }, DRAFT_NOTICE);
  const audioNote = el('p', { class: 'muted', role: 'status', 'aria-live': 'polite' }, '');
  const body = el('div', { class: 'vc-body' });
  const footer = el('footer', {}, sourcesLine(el));
  const modeBrowse = el('button', { type: 'button', class: 'btn', 'aria-pressed': 'true', onclick: () => setMode('browse') }, 'Browse');
  const modeReview = el('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => setMode('review') }, 'Review');
  const modes = el('div', { class: 'vc-modes', role: 'group', 'aria-label': 'Vocabulary mode' }, modeBrowse, modeReview);
  // The counting note sits under the list, one tap away: the first screen is the search box (28 Nov 2026: a paragraph of data
  // counts came before it).
  const scopeNote = el('details', { class: 'vc-about' }, el('summary', {}, 'About this word list'), el('p', { class: 'muted small', id: 'vc-scope' }, SCOPE_NOTE));
  wrap.append(h1, notice, modes, audioNote, body,
    el('p', {}, el('a', { href: 'docs/vocab/first-500.html' }, 'Read example sentences for the first 500 words')),
    scopeNote, footer);
  root.append(wrap);

  /** @type {Record<string, any>} */
  let cards = {};
  const STARTER = 20;
  const vocabCards = () => Object.values(cards).filter((c) => c && String(c.id).startsWith(CARD_PREFIX));
  const dueNow = () => due(vocabCards(), Date.now());
  const refreshModeLabel = () => { const n = dueNow().length; modeReview.textContent = n ? `Review (${n} due)` : 'Review'; };
  async function loadCards() { const c = await storeGet(ctx, VOCAB_CARDS_KEY, {}); cards = Array.isArray(c) ? Object.fromEntries(c.filter((x) => x?.id).map((x) => [x.id, x])) : (c || {}); refreshModeLabel(); }
  async function saveCards(next) { cards = next; await storeSet(ctx, VOCAB_CARDS_KEY, next); refreshModeLabel(); }

  // ---- audio: ctx.audio.play(kind, id, { voice, tradition, rate }) for this word's own manifest id.
  // No other id, and no options.text, is sent when a clip is missing.
  // 'slow' is 0.7× only after the shared player in PR #20 (8f37d4ba) is merged. The sound bar, not this card, says "Playing", and only from a playing event.
  let clipLookup = ctx?.clipLookup || null;
  let clipPromise = null;
  const ensureClips = () => {
    if (clipLookup || !ctx?.audio) return Promise.resolve(clipLookup);
    if (!clipPromise) clipPromise = loadJson('data/vocab/clip-lookup.json').then((j) => { clipLookup = j; return j; }).catch(() => null);
    return clipPromise;
  };
  const voiceSetting = () => { const v = ctx?.settings?.get?.('voice'); return v === 'm' || v === 'f' ? v : ''; };
  const swapNode = (node, next) => {
    if (!next) return;
    if (typeof node?.replaceWith === 'function') { node.replaceWith(next); return; }
    const p = node?.parent; if (!p?.children) return;
    const i = p.children.indexOf(node); if (i >= 0) { next.parent = p; p.children.splice(i, 1, next); }
  };
  const soundControls = (text, name, respelling) => {
    if (isAudioFree(ctx)) return el('span', { class: 'audio-off', hidden: '' });
    if (!ctx?.audio) return el('span', { class: 'audio-none muted', 'data-audio-state': 'none' }, NO_AUDIO, respelling ? ` - say it as written: ${respelling}` : '');
    const voice = voiceSetting();
    const trad = tradition();
    if (!clipLookup) {
      const hold = el('span', { class: 'audio-none muted', 'data-audio-state': 'checking' }, 'Checking audio...');
      ensureClips().then(() => { if (alive) swapNode(hold, soundControls(text, name, respelling)); }).catch(() => {});
      return hold;
    }
    const clip = lookupClip(clipLookup, text, voice, trad);
    if (!clip) {
      // U-02 ladder (journey J13): the learner's own slot is empty (e.g. a
      // Sephardi slot that was never recorded), but another slot has this
      // word's own clip. Offer it, labelled with its real voice and
      // tradition — never a silent "No clip" dead end.
      const alt = alternateClip(clipLookup, text, voice, trad);
      if (!alt) return el('span', { class: 'audio-none muted', 'data-audio-state': 'none' }, unavailableLine(voice, trad));
      return clipControls(alt, name, `${unavailableLine(voice, trad)} You can hear the ${alt.voice === 'm' ? 'man' : 'woman'}’s voice:`);
    }
    return clipControls(clip, name, null);
  };
  // The speed-button group for one specific clip (the learner's own slot, or
  // the ladder's alternate). Playback always asks for the clip's OWN voice
  // and tradition and verifies the plan is that exact file.
  const clipControls = (clip, name, lead) => {
    const cv = clip.voice, ct = clip.tradition;
    const note = el('span', { class: 'audio-chip muted', role: 'status', 'aria-live': 'polite' }, clipCaption(clip));
    const play = async (rateId, btn) => {
      if (!CLIP_RATES.includes(rateId) || typeof ctx.audio.play !== 'function') { note.textContent = unavailableLine(cv, ct); return; }
      const opts = { voice: cv, tradition: ct, rate: rateId, allowMismatchedTts: false };
      if (btn) { btn.disabled = true; if (btn.classList) btn.classList.add('is-playing'); }
      try {
        if (ctx.audio.ensureManifest) await ctx.audio.ensureManifest();
        let plan = ctx.audio.status?.(clip.kind, clip.id, { voice: cv, tradition: ct, allowMismatchedTts: false });
        if (plan?.reason === CHECKING && ctx.audio.ensureManifest) {
          await ctx.audio.ensureManifest();
          plan = ctx.audio.status?.(clip.kind, clip.id, { voice: cv, tradition: ct, allowMismatchedTts: false });
        }
        if (!planIsExactFile(plan, { voice: cv, tradition: ct, id: clip.id }) && String(clip.id).startsWith('dict-')) {
          await loadDictionaryAudio(ctx);
          plan = ctx.audio.status?.(clip.kind, clip.id, { voice: cv, tradition: ct, allowMismatchedTts: false });
        }
        if (!planIsExactFile(plan, { voice: cv, tradition: ct, id: clip.id }) && typeof globalThis.alefShards?.load === 'function') {
          // Many dictionary clips live in the Israeli word list, which the app loads a moment after start-up: wait for it once.
          try { await globalThis.alefShards.load(); } catch { /* fall through to the honest "unavailable" line */ }
          plan = ctx.audio.status?.(clip.kind, clip.id, { voice: cv, tradition: ct, allowMismatchedTts: false });
        }
        if (!planIsExactFile(plan, { voice: cv, tradition: ct, id: clip.id })) { note.textContent = unavailableLine(cv, ct); return; }
        try { ctx.audio.stop?.(); } catch { /* ignore */ }
        const r = await ctx.audio.play(clip.kind, clip.id, opts);
        if (!r || r.source === 'none' || r.fileError) note.textContent = unavailableLine(cv, ct);
        else if (r.source === 'tts-fallback') note.textContent = DEVICE_LABEL;
        else note.textContent = clipCaption({ ...clip, status: r.entryStatus || clip.status, source: r.entrySource || clip.source, tradition: r.tradition || clip.tradition, voice: r.voice || clip.voice });
      } catch { note.textContent = unavailableLine(cv, ct); }
      finally { if (btn) { btn.disabled = false; if (btn.classList) btn.classList.remove('is-playing'); } }
    };
    return el('span', { class: 'vc-speed', role: 'group', 'aria-label': `Play the clip for ${name}` },
      lead ? el('span', { class: 'audio-none muted', 'data-audio-state': 'ladder' }, lead) : null,
      ...SPEED_BUTTONS.map(([rateId, label]) => el('button', {
        type: 'button', class: 'btn secondary', 'data-rate': rateId, 'data-audio': `${clip.kind}/${clip.id}`, 'data-audio-state': 'file',
        'aria-label': `${label}: ${name}`, onclick: (e) => play(rateId, e?.currentTarget),
      }, label)),
      note);
  };
  const listenButton = (e) => {
    const text = String(e.pointed || e.lemma || '');
    if (isNameWord(text) || text === NAME_ABBREV) return el('span', { class: 'audio-none muted', 'data-audio-state': 'held' }, NAME_NOT_PLAYED);
    return soundControls(text, e.gloss || '', translitFor(e, tradition()) || '');
  };
  const heWord = (e, cls) => heText(displayHebrew(e.pointed || e.lemma || '', 'abbrev'), cls);
  // Stress (25 Nov 2026 critique, item 9: "stress marks in CAPS as planned"): the app's syllable model splits the pointed word and
  // puts the stressed syllable in capitals, sha-LOM. Stress is the last syllable unless data/pronunciation/stress.json lists the
  // word; for Ashkenazi reading it is shown only where it was checked. Nothing is shown when the split is not certain.
  let stressData = null;
  fetch(new URL('../../data/pronunciation/stress.json', import.meta.url)).then((r) => (r.ok ? r.json() : null)).then((x) => { stressData = x; }).catch(() => {});
  const stressed = (e) => {
    if (!e.pointed || e.needsPointing || /\s/.test(e.pointed)) return '';
    try { const r = chipsFor(e.pointed, { tradition: tradition(), stress: stressData, pos: e.pos, patterns: true }); return r.ok && r.latinOk && r.checked && r.syllables.length > 1 ? hyphenated(r) : ''; } catch { return ''; }
  };
  const translitLine = (e) => {
    const tl = translitFor(e, tradition());
    const st = tl ? stressed(e) : '';
    return el('p', { class: 'vc-meta' }, `Say it (${TRAD[tradition()]}): `, tl ? el('i', {}, tl) : '(not available: this word has no vowel points yet)',
      st ? el('span', { class: 'vc-stress', title: 'Capitals mark the stressed syllable. Worked out by rule, not yet checked by a teacher.' }, ' · stress: ', el('b', {}, st)) : null);
  };
  const known = new Map(); // id -> entry, for every tier loaded so far (cross-references)
  // Example sentences: real lines from the story books and dialogues, each with its own English (tools/vocab/build-examples.mjs;
  // 25 Nov 2026 critique: entries had no example sentences). Loaded once; cards drawn before it arrives get theirs on the next draw.
  let examples = {};
  let onExamples = () => {};
  fetch(new URL('../../data/vocab/examples.json', import.meta.url)).then((r) => (r.ok ? r.json() : {})).then((x) => { examples = x || {}; onExamples(); }).catch(() => {});
  const exampleLines = (e) => (examples[e.id] || []).map((x) => el('div', { class: 'vc-meta vc-example' },
    el('p', {}, heText(displayHebrew(x.he, 'abbrev'), ''), ' ', el('span', {}, x.en)),
    el('p', { class: 'small muted' }, x.book ? el('a', { href: `#/book/${x.book}` }, `${x.title}, page ${x.page}`) : `Dialogue: ${x.title}`)));
  // ---- lane 3 (12 Nov, #15a/#15d): family letters and verb forms for a word (data/roots/dict-links.json, loaded on demand) ----
  let links = ctx?.dictLinks || null, linksMod = null, linksPromise = null;
  const ensureLinks = () => {
    if (links && linksMod) return Promise.resolve(links);
    if (!linksPromise) linksPromise = import('../roots/links.js').then(async (m) => { linksMod = m; if (!links) links = await m.loadLinks(); else if (!(links instanceof Map)) links = m.indexLinks(links); return links; }).catch(() => { linksPromise = null; return null; });
    return linksPromise;
  };
  /** "Family letters X: n words share them. Open the family" and "Verb forms" links, or nothing when the word has neither. */
  const familyLine = (e) => {
    const l = linksMod && links instanceof Map ? links.get(e.id) : null;
    if (!l) return null;
    return el('p', { class: 'vc-meta vc-family', 'data-letters': l.letters || '' }, ...(l.letters ? [...glossNodes(linksMod.linkText(l)), ' '] : []),
      linksMod.hasFamily(l) ? el('a', { href: linksMod.familyHref(l.letters), 'aria-label': `Open the word family for the letters ${l.letters}` }, 'Open the family') : null,
      linksMod.hasFamily(l) && l.verb ? ' · ' : null,
      l.verb ? el('a', { href: linksMod.verbHref(l.verb), 'aria-label': `Verb forms for ${e.gloss}` }, 'Verb forms') : null);
  };
  /** Wrap runs of Hebrew letters (with points) inside an English string in lang=he spans. */
  const HE_RUN = /[\u0590-\u05FF\uFB1D-\uFB4F]+(?:[\s\u05BE\u05F3\u05F4'\"-]+[\u0590-\u05FF\uFB1D-\uFB4F]+)*/g;
  const glossNodes = (text) => {
    const str = uiEnglish(ctx, String(text ?? '')); const out = []; let last = 0;
    for (const m of str.matchAll(HE_RUN)) {
      if (m.index > last) out.push(str.slice(last, m.index));
      out.push(el('span', { lang: 'he', dir: 'rtl' }, m[0])); last = m.index + m[0].length;
    }
    if (last < str.length) out.push(str.slice(last));
    return out;
  };
  const label = (e) => [`${e.pointed || e.lemma} (`, ...glossNodes(e.gloss), ')'];
  const translitCache = new Map();
  const translitOf = (e) => {
    const key = tradition() + '\n' + (e.pointed || '');
    if (translitCache.has(key)) return translitCache.get(key);
    const v = translitFor({ pointed: e.pointed || null }, tradition());
    translitCache.set(key, v);
    return v;
  };
  const metaLine = (e) => {
    const kind = isFunction(e) ? `function word${e.fn ? ` (${e.fn})` : ''}` : e.topic;
    const extra = [];
    if (hasTag(e, 'prayer')) extra.push('prayer');
    if (hasTag(e, 'jewish-life')) extra.push('Jewish life');
    if (hasTag(e, 'biblical')) extra.push('biblical');
    if (hasTag(e, 'colloquial')) extra.push('colloquial');
    return el('p', { class: 'vc-meta' }, `${POS_LABEL[e.pos] || e.pos} · ${kind} · rank ${e.rank}${extra.length ? ' · ' + extra.join(', ') : ''}`,
      hasTag(e, 'needs-check') ? ' ' : null, hasTag(e, 'needs-check') ? el('span', { class: 'vc-badge' }, 'needs check') : null);
  };
  /** Notes under a card: form-of link, word forms, rare sense / homograph hints, same-spelling cross-references. */
  const noteLines = (e) => {
    const out = [];
    if (e.isForm) {
      const base = known.get(e.formOf);
      out.push(el('p', { class: 'vc-meta' }, 'This is a form of another word: ',
        base ? el('button', { type: 'button', class: 'btn secondary', 'aria-label': `Show the main word ${base.gloss}`, onclick: () => showWord(base) }, ...label(base)) : `(open "${ALL_WORDS_LABEL}" to see it).`));
    }
    if (Array.isArray(e.forms) && e.forms.length) {
      out.push(el('div', { class: 'vc-meta' }, el('span', {}, 'Forms: '),
        el('span', { class: 'vc-forms' }, ...e.forms.filter((f, i, a) => a.findIndex((g) => g.pointed === f.pointed && g.label === f.label) === i).map((f) => el('span', {}, heText(f.pointed || f.he, ''), ` ${f.label}`)))));
    }
    if (hasTag(e, 'rare-sense')) out.push(el('p', { class: 'vc-meta' }, 'Rare sense: this spelling is mostly used for a different, more common word.'));
    else if (hasTag(e, 'homograph')) out.push(el('p', { class: 'vc-meta' }, 'Homograph: shares its spelling with another word; the frequency rank belongs to the spelling, not to this word alone.'));
    if (Array.isArray(e.sameSpelling) && e.sameSpelling.length) {
      const seen = e.sameSpelling.map((id) => known.get(id)).filter(Boolean);
      const missing = e.sameSpelling.length - seen.length;
      out.push(el('p', { class: 'vc-meta' }, 'Also spelled the same: ', seen.map(label).join('; '),
        missing ? `${seen.length ? '; ' : ''}${missing} more in other tiers (choose "${ALL_WORDS_LABEL}")` : '', '.'));
    }
    return out;
  };
  const showWord = (w) => { sel.tier = 'all'; sel.topic = ''; sel.tag = ''; sel.showForms = true; sel.query = stripPoints(w.lemma); setMode('browse'); };

  // ---- browse
  const sel = { tier: 'all', topic: '', tag: '', showForms: false, broad: false, query: String(ctx?.query?.q || '') }; // M-02: a Search result opens the Dictionary on the same query
  let gen = 0;
  async function entriesFor(tierSel) {
    const tiers = tierSel === 'all' ? TIER_BANDS : [Number(tierSel)];
    const es = (await Promise.all(tiers.map((t) => load(t)))).flat();
    for (const e of es) known.set(e.id, e);
    return es;
  }
  function renderBrowse() {
    const my = ++gen;
    const tierSel = el('select', { id: 'vc-tier' }, el('option', { value: 'all' }, ALL_WORDS_LABEL), ...TIER_BANDS.map((t) => el('option', { value: String(t) }, TIER_LABEL[t])));
    tierSel.value = sel.tier;
    const topicSel = el('select', { id: 'vc-topic' }, el('option', { value: '' }, 'All topics'));
    const tagSel = el('select', { id: 'vc-tag' }, ...TAG_FILTERS.map(([v, l]) => el('option', { value: v }, l)));
    tagSel.value = sel.tag;
    const formsBox = el('input', { id: 'vc-forms', type: 'checkbox' });
    if (sel.showForms) formsBox.setAttribute('checked', '');
    formsBox.checked = sel.showForms;
    const broadBox = el('input', { id: 'vc-broad', type: 'checkbox' });
    if (sel.broad) broadBox.setAttribute('checked', '');
    broadBox.checked = sel.broad;
    const heading = el('h2', { class: 'vc-group' }); heading.hidden = true; // filled (and shown) by renderRows only for the function-words group; hidden until then so no empty heading exists while words load
    const search = el('input', { id: 'vc-search', type: 'search', dir: 'auto', autocomplete: 'off', placeholder: 'שלום or hello or hi' });
    search.value = sel.query;
    const sense = el('details', { class: 'muted small' }, el('summary', {}, 'How search works'), el('p', { id: 'vc-sense' }, SENSE_NOTE));
    const status = el('p', { id: 'vc-status', role: 'status', 'aria-live': 'polite', class: 'muted' }, 'Loading words…');
    const addRow = el('div', { class: 'row' });
    const list = el('ul', { id: 'vc-list', class: 'vc-list', 'aria-label': 'Words' });
    const moreRow = el('div', { class: 'row' });
    body.replaceChildren(
      // Search first: on a phone the three filters filled the first screen and the search box was the fourth control (28 Nov walk).
      el('div', { class: 'vc-controls vc-search-first' },
        el('div', {}, el('label', { for: 'vc-search' }, 'Search ', el('span', { class: 'small muted' }, '(Hebrew with or without vowel points, English, or how it sounds)')), search)),
      el('details', { class: 'vc-filters', id: 'vc-filters', open: (sel.tier !== 'all' || sel.topic || sel.tag || sel.showForms || sel.broad) ? true : undefined }, el('summary', {}, 'Filter the list: tier, topic, kind of word'),
        el('div', { class: 'vc-controls' },
          el('div', {}, el('label', { for: 'vc-tier' }, 'Tier'), tierSel),
          el('div', {}, el('label', { for: 'vc-topic' }, 'Topic'), topicSel),
          el('div', {}, el('label', { for: 'vc-tag' }, 'Kind of word'), tagSel)),
        el('div', { class: 'vc-check' }, el('label', { for: 'vc-forms' }, formsBox, ' Show word forms ', el('span', { class: 'small muted' }, '(spellings that are only a form of another word; a rank held by a form, such as rank 5, is skipped while forms are hidden)'))),
        el('div', { class: 'vc-check' }, el('label', { for: 'vc-broad' }, broadBox, ' Also show words that only contain these letters'))),
      sense, status, addRow, heading, list, moreRow);
    let all = [], ranked = [], matches = [], shown = 0, hiddenNoise = 0;

    const fillTopics = () => {
      const topics = [...new Set(all.filter((e) => !isFunction(e)).map((e) => e.topic))].sort();
      topicSel.replaceChildren(el('option', { value: '' }, 'All topics'), ...topics.map((tp) => el('option', { value: tp }, tp)), el('option', { value: FN_TOPIC }, 'Function words (no topic)'));
      if (!topics.includes(sel.topic) && sel.topic !== FN_TOPIC) sel.topic = '';
      topicSel.value = sel.topic;
    };
    const cardItem = (row) => {
      const e = row.entry;
      const band = row.band;
      const alias = row.alias;
      const bandAttr = band == null ? '' : String(band);
      const inRev = !!cards[cardId(e)];
      const add = el('button', { type: 'button', class: 'btn secondary', 'aria-label': inRev ? `In reviews: ${e.gloss}` : `Add to reviews: ${e.gloss}`, ...(inRev ? { disabled: true } : {}),
        onclick: async () => { const r = addCards(cards, [e], Date.now()); await saveCards(r.cards); add.setAttribute('disabled', ''); add.textContent = 'In reviews'; add.setAttribute('aria-label', `In reviews: ${e.gloss}`); updateAdd(); } }, inRev ? 'In reviews' : 'Add to reviews');
      const match = band === BAND.alias ? 'alias' : band === BAND.translit ? 'translit' : (band != null && band <= BAND.sense) ? 'gloss' : (band === BAND.hebrew) ? 'hebrew' : (band == null ? '' : 'related');
      return el('li', { class: 'card vc-card', 'data-id': e.id, 'data-kind': 'word', 'data-band': bandAttr, 'data-match': match },
        ctx.img?.(el, { kind: 'word', id: e.id, class: 'vc-pic', width: 400 }),
        heWord(e, 'vc-he'), el('p', { tabindex: '-1', class: 'vc-gloss' }, ...glossNodes(e.gloss)),
        alias ? el('p', { class: 'vc-alias' }, aliasNote(alias)) : null,
        band === BAND.translit ? el('p', { class: 'vc-meta' }, 'Transliteration match. This is not an English gloss.') : null,
        metaLine(e), ...noteLines(e), ...exampleLines(e), familyLine(e), translitLine(e),
        el('div', { class: 'row' }, listenButton(e), add));
    };
    const updateAdd = () => {
      const eligible = matches.filter((e) => !skippedInBulk(e));
      const skipped = matches.length - eligible.length;
      const fresh = eligible.filter((e) => !cards[cardId(e)]).length;
      if (!matches.length) { addRow.replaceChildren(); return; }
      const what = sel.topic || (sel.tier === 'all' ? 'all tiers' : TIER_LABEL[sel.tier]);
      addRow.replaceChildren(...[
        fresh ? el('button', { type: 'button', class: 'btn', id: 'vc-add-all', onclick: async () => {
          const r = addCards(cards, eligible, Date.now(), ADD_LIMIT); await saveCards(r.cards);
          renderRows(true); updateAdd();
          status.textContent = `Added ${r.added} word${r.added === 1 ? '' : 's'} to your reviews${fresh > r.added ? `; ${fresh - r.added} more can be added with another click` : ''}.`; } }, `Add ${Math.min(fresh, ADD_LIMIT)} of ${eligible.length === 1 ? 'this 1 word' : `these ${eligible.length} words`} to reviews`)
          : el('p', { class: 'muted' }, 'All of these words are already in your reviews.'),
        el('span', { class: 'muted' }, `(${what}${sel.query ? ', matching your search' : ''})`),
        skipped ? el('p', { class: 'muted' }, `${skipped} word form${skipped === 1 ? '' : 's'} and rare-sense word${skipped === 1 ? '' : 's'} in this list are skipped here; use a card's own button to add one.`) : null].filter(Boolean));
    };
    const statusText = () => {
      const q = sel.query.trim();
      if (!q) return `Showing ${shown} of ${ranked.length === DICTIONARY.words ? 'all ' : ''}${fmt(ranked.length)} word${ranked.length === 1 ? '' : 's'}${ranked.length === DICTIONARY.words ? '' : ' in this view'}.`;
      if (!ranked.length && !hiddenNoise) return 'No words match. Try fewer letters, or another tier or topic.';
      const aliasN = ranked.filter((x) => x.band === BAND.alias).length;
      const glossN = ranked.filter((x) => x.band != null && x.band >= BAND.gloss && x.band <= BAND.sense).length;
      const heN = ranked.filter((x) => x.band === BAND.hebrew).length;
      const tlN = ranked.filter((x) => x.band === BAND.translit).length;
      const nearN = ranked.filter((x) => x.band === BAND.soundsLike || x.band === BAND.near).length;
      const relW = ranked.filter((x) => x.band != null && x.band >= BAND.prefix).length;
      let s = '';
      if (aliasN) s += `${aliasN} English greeting ${aliasN === 1 ? 'match' : 'matches'} (the stored gloss is not that English word). `;
      if (glossN) s += `${glossN} exact gloss ${glossN === 1 ? 'match' : 'matches'}. `;
      else if (!aliasN && !heN && !tlN && !nearN) s += `No exact English gloss for “${q}” in the dictionary list. `;
      if (heN) s += `${heN} exact Hebrew ${heN === 1 ? 'match' : 'matches'}. `;
      if (tlN) s += `${tlN} transliteration ${tlN === 1 ? 'match' : 'matches'} (not an English gloss). `;
      if (nearN) s += `${nearN} close spelling ${nearN === 1 ? 'match' : 'matches'}. `;
      if (relW) s += `${relW} related (those letters sit inside another word). `;
      if (hiddenNoise) s += `${hiddenNoise} more words only contain those letters. Tick “Also show words that only contain these letters” to list them. `;
      s += `Showing ${shown} of ${ranked.length} word${ranked.length === 1 ? '' : 's'}.`;
      return s;
    };
    const renderRows = (keep) => {
      const n = keep ? Math.max(shown, PAGE) : PAGE;
      shown = Math.min(n, ranked.length);
      heading.textContent = sel.topic === FN_TOPIC || sel.tag === 'function' ? 'Function words (closed class; topic does not apply)' : '';
      heading.hidden = !heading.textContent;
      list.replaceChildren(...ranked.slice(0, shown).map(cardItem));
      status.textContent = statusText();
      // Nothing found: offer close spellings as buttons that run the search again (src/vocab/rank.js suggestSpellings).
      if (!ranked.length && !hiddenNoise && sel.query.trim()) {
        const tips = suggestSpellings(all, sel.query, translitOf);
        if (tips.length) list.replaceChildren(el('li', { class: 'vc-suggest' }, el('p', {}, 'Did you mean: '),
          ...tips.map((tip) => el('button', { type: 'button', class: 'btn secondary', lang: tip.kind === 'hebrew' ? 'he' : null, dir: tip.kind === 'hebrew' ? 'rtl' : null,
            onclick: () => { search.value = tip.text; search.dispatchEvent(new Event('input', { bubbles: true })); search.focus(); } }, tip.text, tip.kind === 'hebrew' ? '' : ` (${tip.kind})`))));
      }
      moreRow.replaceChildren(...(shown < ranked.length ? [el('button', { type: 'button', class: 'btn secondary', id: 'vc-more', onclick: () => {
        const from = shown; shown = Math.min(shown + PAGE, ranked.length);
        list.append(...ranked.slice(from, shown).map(cardItem));
        status.textContent = statusText();
        if (shown >= ranked.length) moreRow.replaceChildren();
        focusNode(list.children?.[from]?.querySelector?.('.vc-gloss'));
      } }, `Show ${Math.min(PAGE, ranked.length - shown)} more`)] : []));
    };
    const refilter = () => {
      const full = applyRanked(all, { ...sel, broad: true }, translitOf);
      ranked = sel.broad ? full : applyRanked(all, sel, translitOf);
      hiddenNoise = Math.max(0, full.length - ranked.length);
      matches = ranked.map((x) => x.entry);
      renderRows(false); updateAdd();
    };
    const reload = async () => {
      const id = ++gen; status.textContent = 'Loading words…'; list.replaceChildren(); moreRow.replaceChildren(); addRow.replaceChildren();
      try { [all] = await Promise.all([entriesFor(sel.tier), ensureLinks()]); } catch (err) {
        if (!alive || id !== gen) return;
        status.textContent = ''; list.replaceChildren(); addRow.replaceChildren(el('p', { role: 'alert' }, 'Could not load the word list. Check your connection, then try again.'), el('button', { type: 'button', class: 'btn', onclick: reload }, 'Try again')); return;
      }
      if (!alive || id !== gen) return;
      fillTopics(); refilter();
    };
    tagSel.addEventListener('change', () => { sel.tag = tagSel.value; refilter(); });
    formsBox.addEventListener('change', () => { sel.showForms = !!formsBox.checked; refilter(); });
    broadBox.addEventListener('change', () => { sel.broad = !!broadBox.checked; refilter(); });
    tierSel.addEventListener('change', () => { sel.tier = tierSel.value; sel.topic = ''; reload(); });
    topicSel.addEventListener('change', () => { sel.topic = topicSel.value; refilter(); });
    search.addEventListener('input', () => { sel.query = search.value; refilter(); });
    onExamples = () => { if (alive) refilter(); }; // redraw once the example sentences arrive
    gen = my; reload();
  }

  // ---- review
  let rv = null;
  async function renderReview() {
    const my = ++gen;
    body.replaceChildren(el('p', { role: 'status' }, 'Loading your review words…'));
    await loadCards();
    const total = vocabCards();
    if (!total.length) {
      body.replaceChildren(el('div', { class: 'card' }, el('h2', {}, 'No words in your reviews yet'),
        el('p', {}, `Start with the ${STARTER} most common words, or open Browse, pick a tier or topic, and choose "Add ... to reviews". Words you add come back here on a spaced schedule.`),
        el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', id: 'vc-starter', onclick: startStarter }, `Start with the ${STARTER} most common words`),
          el('button', { type: 'button', class: 'btn secondary', onclick: () => setMode('browse') }, 'Browse words'))));
      return;
    }
    // lane 3 (12 Nov, #15d): the learner can review due words grouped by family letters (same cards, same count, new order)
    const grouped = !!(await storeGet(ctx, GROUP_KEY, false));
    let groupOf = new Map(), dueCards = dueNow();
    const haveLinks = await ensureLinks(); // also gives each answer its family letters line
    if (grouped && haveLinks) { const g = linksMod.groupByFamily(dueCards, links, (c) => String(c.id).slice(CARD_PREFIX.length)); dueCards = g.cards; }
    const queueCards = dueCards.slice(0, SESSION);
    if (grouped && linksMod) groupOf = linksMod.groupByFamily(queueCards, links, (c) => String(c.id).slice(CARD_PREFIX.length)).groupOf;
    const byTier = {};
    try { for (const t of new Set(queueCards.map((c) => c.tier))) for (const e of await load(t)) { byTier[e.id] = e; known.set(e.id, e); } }
    catch (err) { if (!alive || my !== gen) return; body.replaceChildren(el('p', { role: 'alert' }, 'Could not load the word list. Check your connection, then try again.'), el('button', { type: 'button', class: 'btn', onclick: renderReview }, 'Try again')); return; }
    if (!alive || my !== gen) return;
    const queue = queueCards.map((c) => c.id).filter((id) => byTier[id.slice(CARD_PREFIX.length)]);
    rv = { queue, pos: 0, revealed: false, stats: { 1: 0, 2: 0, 3: 0, 4: 0 }, byTier, requeued: new Set(), grouped, groupOf };
    showCard();
  }
  /** Starter deck (25 Nov 2026 audit: review began empty with no preset deck): the STARTER most frequent words of the first tier (no word forms, no rare senses, no function words), then review them. */
  async function startStarter() {
    try {
      const first = await load(TIER_BANDS[0]);
      const picks = (first || []).filter((e) => !skippedInBulk(e) && !isFunction(e)).slice(0, STARTER);
      const r = addCards(cards, picks, Date.now(), STARTER); await saveCards(r.cards);
      renderReview();
    } catch { body.append(el('p', { role: 'alert' }, 'Could not load the starter words. Check your connection, then try again.')); }
  }
  function summary() {
    const s = rv.stats, n = s[1] + s[2] + s[3] + s[4], left = dueNow().length;
    const future = vocabCards().filter((c) => c.due > Date.now()).sort((a, b) => a.due - b.due)[0];
    body.replaceChildren(el('div', { class: 'card' }, el('h2', { tabindex: '-1', id: 'vc-done' }, n ? 'Session done' : 'Nothing due'),
      n ? el('p', {}, `${n} word${n === 1 ? '' : 's'} reviewed: ${s[1]} again, ${s[2]} hard, ${s[3]} good, ${s[4]} easy.`) : el('p', {}, 'No vocabulary reviews are due right now.'),
      el('p', { class: 'muted' }, left ? `${left} still due.` : (future ? `Next one is due in about ${(() => { const d = Math.max(1, Math.round((future.due - Date.now()) / MS_DAY)); return `${d} ${plural(d, 'day')}`; })()} (or minutes, for words rated Again).` : 'All caught up.')),
      el('div', { class: 'row' }, left ? el('button', { type: 'button', class: 'btn', onclick: renderReview }, 'Keep reviewing') : null,
        el('button', { type: 'button', class: 'btn secondary', onclick: () => setMode('browse') }, 'Browse words'))));
    focusNode(body.querySelector?.('#vc-done'));
  }
  function showCard() {
    if (rv.pos >= rv.queue.length) { summary(); return; }
    const id = rv.queue[rv.pos], e = rv.byTier[id.slice(CARD_PREFIX.length)];
    rv.revealed = false; rv.current = e;
    const grp = rv.groupOf?.get(id);
    const prompt = el('div', { class: 'card vc-card', tabindex: '-1', id: 'vc-q', role: 'group', 'aria-label': `Word ${rv.pos + 1} of ${rv.queue.length}` },
      el('p', { class: 'vc-meta' }, `Word ${rv.pos + 1} of ${rv.queue.length}. Say what it means, then check.`),
      grp ? el('p', { class: 'vc-meta vc-group-line', 'data-letters': grp.letters }, 'Family letters ', el('span', { lang: 'he', dir: 'rtl' }, grp.letters), `: word ${grp.i} of ${grp.n} due today that share them.`) : null,
      heWord(e, 'vc-big'));
    const reveal = el('button', { type: 'button', class: 'btn', id: 'vc-show', onclick: () => showAnswer(prompt, reveal) }, 'Show answer');
    const groupBox = el('input', { id: 'vc-group', type: 'checkbox' });
    if (rv.grouped) groupBox.setAttribute('checked', '');
    groupBox.checked = !!rv.grouped;
    groupBox.addEventListener('change', async () => { await storeSet(ctx, GROUP_KEY, !!groupBox.checked); renderReview(); });
    body.replaceChildren(prompt, el('div', { class: 'row' }, reveal),
      rv.pos === 0 ? el('div', { class: 'vc-check' }, el('label', { for: 'vc-group' }, groupBox, ' Group words that share family letters (the same due words, in a new order)')) : null);
    focusNode(prompt);
  }
  function showAnswer(prompt, reveal) {
    const e = rv.current; rv.revealed = true;
    reveal.remove?.();
    const answer = el('div', { class: 'vc-answer', 'aria-live': 'polite' }, ctx.img?.(el, { kind: 'word', id: e.id, class: 'vc-pic', width: 400 }), el('p', { class: 'vc-gloss', tabindex: '-1', id: 'vc-a' }, ...glossNodes(e.gloss)), metaLine(e), ...noteLines(e), ...exampleLines(e), familyLine(e), translitLine(e), el('div', { class: 'row' }, listenButton(e)));
    const rate = el('div', { class: 'vc-rate', role: 'group', 'aria-label': 'How well did you remember it?' },
      ...RATINGS.map(([r, name, hint]) => el('button', { type: 'button', class: 'btn' + (r === 3 ? '' : ' secondary'), 'data-rating': String(r), 'aria-label': `${name} (${r}): ${hint}`, onclick: () => rate_(r) }, `${name} (${r})`)));
    prompt.append(answer); body.append(rate);
    focusNode(answer.querySelector?.('#vc-a') || answer);
  }
  async function rate_(rating) {
    if (!rv?.revealed) return;
    rv.revealed = false;
    const id = rv.queue[rv.pos];
    await loadCards();
    const card = cards[id];
    if (card) await saveCards({ ...cards, [id]: review(card, rating, Date.now()) });
    rv.stats[rating]++;
    if (rating === 1 && !rv.requeued.has(id)) { rv.requeued.add(id); rv.queue.push(id); } // see it once more this session
    rv.pos++;
    if (!alive) return;
    showCard();
  }
  const onKey = (ev) => {
    if (mode !== 'review' || !rv?.revealed) return;
    const t = ev.target?.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (['1', '2', '3', '4'].includes(ev.key)) { ev.preventDefault?.(); rate_(Number(ev.key)); }
  };
  wrap.addEventListener('keydown', onKey);

  let mode = 'browse';
  function setMode(m) {
    mode = m;
    modeBrowse.setAttribute('aria-pressed', String(m === 'browse')); modeReview.setAttribute('aria-pressed', String(m === 'review'));
    audioNote.textContent = '';
    if (m === 'browse') { loadCards().then(() => { if (alive && mode === 'browse') renderBrowse(); }); } else renderReview();
  }
  loadCards().then(() => { if (!alive) return; setMode(ctx?.query?.review === '1' || ctx?.query?.mode === 'review' ? 'review' : 'browse'); });

  return () => { alive = false; gen++; try { ctx?.audio?.stop?.(); } catch { /* ignore */ } try { globalThis.speechSynthesis?.cancel?.(); } catch { /* ignore */ } wrap.remove?.(); };
}
