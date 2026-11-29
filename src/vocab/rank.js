// Relevance for the vocabulary search. Whole glosses, senses, Hebrew words and
// transliterations rank ahead of letters that merely sit inside another word.
// Nothing here is a special case for one English word.

/** Same mark removal as stripPoints in model.js (kept here so the two files do not import each other). */
function stripMarks(s) {
  return String(s ?? '').normalize('NFD').replace(/[֑-ׇ־]/g, '').replace(/[‎‏"'`]/g, '').normalize('NFC');
}

/** Bands. Lower is a closer match. Alias is a sourced English intent, not a stored gloss. 0-4 are exact list matches; 5-6 are letter matches. */
export const BAND = Object.freeze({
  alias: -1,
  gloss: 0,
  firstSense: 1,
  sense: 2,
  hebrew: 3,
  translit: 4,
  soundsLike: 4.5, // another common spelling of the same transliteration: after the exact spellings, before letter matches
  near: 4.75, // one letter away from a transliteration (shlom for shalom): a likely typing slip, ahead of letter matches
  prefix: 5,
  substring: 6,
});
export const EXACT_MAX = BAND.translit;
/** Latin queries shorter than this do not use prefix or substring matches unless the learner asks. */
export const SHORT_LATIN = 4;
export const SHORT_HEBREW = 3;

const HEBREW_LETTERS = /[א-ת]/;

/**
 * A transliteration's sound outline, so common spellings of one word compare equal: sh and ch (as in French), kh and ch, tz and
 * ts are each one sound; a run of vowels is one vowel; a doubled consonant is one; a final h after a vowel is silent.
 */
export function soundKey(s) {
  return fold(s).replace(/[^a-z ]/g, '').replace(/sh|ch|kh|x/g, 'S').replace(/tz|ts/g, 'C').replace(/([aeiou])h\b/g, '$1')
    .replace(/[aeiouy]+/g, 'V').replace(/([a-zSC])\1+/g, '$1');
}

/** Case, points, punctuation and extra whitespace folded away. Not a regular expression. */
export function fold(s) {
  return stripMarks(s).toLowerCase().replace(/[^a-z0-9א-ת]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function partsOf(gloss) {
  return String(gloss ?? '').split(/[;,/]/).map(fold).filter(Boolean);
}

/**
 * Best band for one entry, or null when it does not match.
 * `translit` is the spelling already computed for the learner's tradition.
 * A query that folds to nothing (only punctuation) matches nothing.
 * @param {{gloss?:string,en?:string,lemma?:string,pointed?:string|null,he?:string,translit?:string}} entry
 * @param {string} query
 * @param {string} [translit]
 * @returns {number|null}
 */
export function matchBand(entry, query, translit = '') {
  const q = fold(query);
  if (!q) return null;
  const qHe = HEBREW_LETTERS.test(q);
  const qLat = /[a-z0-9]/.test(q);
  const glossSrc = entry.gloss ?? entry.en ?? '';
  const gloss = fold(glossSrc);
  const heb = fold(entry.pointed || entry.lemma || entry.he || '');
  const lemma = fold(entry.lemma || entry.he || '');
  const tl = fold(translit || entry.translit || '');
  let best = null;
  const keep = (band) => { if (best == null || band < best) best = band; };

  if (qLat) {
    const senses = partsOf(glossSrc);
    if (gloss === q) keep(BAND.gloss);
    if (senses[0] === q) keep(BAND.firstSense);
    else if (senses.some((p) => p === q)) keep(BAND.sense);
    if (!q.includes(' ')) {
      const tokens = gloss.split(' ').filter(Boolean);
      if (tokens.includes(q)) keep(BAND.sense);
      if (q.length >= 3 && tokens.some((w) => w.startsWith(q))) keep(BAND.prefix);
    } else if (senses.some((p) => p.startsWith(q + ' ') || p.startsWith(q))) {
      // "to be" is the start of the sense "to be late", which is related, not exact.
      if (!senses.includes(q)) keep(BAND.prefix);
    }
    if (tl && (tl === q || (!q.includes(' ') && tl.split(' ').includes(q)))) keep(BAND.translit);
    // The same word spelled another common way (shalom, sholom, shalum, chalom) is still an exact transliteration match:
    // the dictionary stores one tradition's spelling, and "shalom" found nothing when it held "sholom" (review 4).
    if (tl && q.length >= 3 && (soundKey(tl) === soundKey(q) || (!q.includes(' ') && tl.split(' ').some((w) => soundKey(w) === soundKey(q))))) keep(BAND.soundsLike);
    if (tl && q.length >= 4 && !q.includes(' ') && tl.split(' ').some((w) => Math.abs(w.length - q.length) <= 1 && w[0] === q[0] && editDistance(q, w, 1) <= 1)) keep(BAND.near);
    if (tl && q.length >= 3 && (tl.startsWith(q) || tl.split(' ').some((w) => w.startsWith(q)))) keep(BAND.prefix);
    if (q.length >= 2 && gloss.includes(q)) keep(BAND.substring);
    if (tl && q.length >= 3 && tl.includes(q)) keep(BAND.substring);
  }
  if (qHe) {
    if (heb === q || lemma === q) keep(BAND.hebrew);
    if (q.length >= 2 && (heb.startsWith(q) || lemma.startsWith(q))) keep(BAND.prefix);
    if (q.length >= 2 && (heb.includes(q) || lemma.includes(q))) keep(BAND.substring);
  }
  return best;
}

/** @param {Array<{rank?:number,id?:string}>} entries @param {string} query @param {(e:any)=>string} [translitOf] */
export function rankEntries(entries, query, translitOf) {
  const raw = String(query ?? '');
  const folded = fold(raw);
  if (!raw.trim()) return entries.map((entry) => ({ entry, band: null }));
  if (!folded) return [];
  const out = [];
  for (const entry of entries) {
    const band = matchBand(entry, raw, translitOf ? translitOf(entry) : (entry.translit || ''));
    if (band == null) continue;
    out.push({ entry, band });
  }
  out.sort((a, b) => a.band - b.band
    || ((a.entry.rank ?? 1e9) - (b.entry.rank ?? 1e9))
    || String(a.entry.id ?? '').localeCompare(String(b.entry.id ?? '')));
  return out;
}

export const isExactBand = (band) => band != null && band >= BAND.gloss && band <= EXACT_MAX;

/** True when prefix and substring hits are noise unless the learner asks for them. */
export function isShortQuery(query) {
  const q = fold(query);
  if (!q) return false;
  return HEBREW_LETTERS.test(q) ? [...q].length < SHORT_HEBREW : q.length < SHORT_LATIN;
}

export function keepBand(band, query, broad) {
  if (band == null || band <= EXACT_MAX) return true;
  if (broad) return true;
  return !isShortQuery(query);
}

/** Edit distance (insert, delete, change, swap of two neighbours), stopping early past `max`. */
export function editDistance(a, b, max = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v); if (v < low) low = v;
    }
    if (low > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}

/**
 * "Did you mean": close spellings when a search finds nothing (25 Nov 2026 audit: "shlom" gave "No words match" with no help).
 * Compares the folded query with each entry's transliteration, its gloss senses and its unpointed Hebrew; one slip allowed for
 * short queries, two from seven letters. Returns up to `max` distinct suggestions {text, kind}, closest first, then most frequent.
 * @param {any[]} entries @param {string} query @param {(e:any)=>string} [translitOf] @param {number} [max]
 */
export function suggestSpellings(entries, query, translitOf = () => '', max = 5) {
  const q = fold(query);
  if (q.length < 3) return [];
  const he = HEBREW_LETTERS.test(q), limit = q.length >= 7 ? 2 : 1;
  const best = new Map();
  const note = (text, kind, d, rank) => { if (!text || text === q || d > limit) return; const was = best.get(text); if (!was || d < was.d || (d === was.d && rank < was.rank)) best.set(text, { text, kind, d, rank }); };
  (entries || []).forEach((e, i) => {
    const rank = Number(e?.rank ?? e?.freq ?? i) || i;
    if (he) { const w = fold(e?.lemma || e?.he || ''); if (w && !w.includes(' ')) note(w, 'hebrew', editDistance(q, w, limit), rank); return; }
    const tl = fold(translitOf(e) || e?.translit || '');
    if (tl) note(tl, 'transliteration', editDistance(q, tl, limit), rank);
    for (const part of partsOf(e?.gloss ?? e?.en ?? '')) if (!part.includes(' ') || part.length <= q.length + 2) note(part, 'English', editDistance(q, part, limit), rank);
  });
  return [...best.values()].sort((a, b) => a.d - b.d || a.rank - b.rank).slice(0, max).map(({ text, kind }) => ({ text, kind }));
}
