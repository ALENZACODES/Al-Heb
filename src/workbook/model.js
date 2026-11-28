// @ts-check
// Printable workbook per belt (25 Nov 2026 critique, item 7). Pure: every page is built from the app's own data, so the workbook can
// never drift from the lessons: the belt's lessons (data/curriculum/lessons.json) give the letters, vowel signs, words and prayer lines;
// data/letters/letters.json the shapes and stroke paths; data/pronunciation/niqqud.json the vowel shapes; data/corpus/registry.json the
// prayer lines; data/books/*.json the story books. Transliteration is computed for the learner's reading style by the app's own
// transliterator and is marked as a draft. Nothing here invents Hebrew; the divine name is shown as ה׳ and never spelled out.
import { seededOrder } from '../platform/worksheet.js';
import { showName } from '../games/tg-core.js';

/** Belts in course order, with the story-book levels a belt's companion pages default to. */
export const BELTS = Object.freeze([
  { id: 'white', track: 'read', label: 'White belt', books: ['Grade 1'] },
  { id: 'yellow', track: 'read', label: 'Yellow belt', books: ['Beginner 1'] },
  { id: 'orange', track: 'read', label: 'Orange belt', books: ['Beginner 2'] },
  { id: 'green', track: 'read', label: 'Green belt', books: ['Beginner 3'] },
  { id: 'blue', track: 'read', label: 'Blue belt', books: ['Beginner 3'] },
  { id: 'brown', track: 'read', label: 'Brown belt', books: ['Beginner 3', 'Advanced'] },
  { id: 'intermediate', track: 'read', label: 'Intermediate', books: ['Advanced'] },
  { id: 'A1', track: 'israel', label: 'Speak in Israel A1', books: ['Grade 1', 'Beginner 1'] },
  { id: 'A2', track: 'israel', label: 'Speak in Israel A2', books: ['Beginner 2'] },
  { id: 'B1', track: 'israel', label: 'Speak in Israel B1', books: ['Beginner 3'] },
]);

/** Chapters a workbook can hold, in printing order. */
export const CHAPTERS = Object.freeze([
  { id: 'letters', label: 'Letters: stroke order and tracing' },
  { id: 'vowels', label: 'Vowel drills' },
  { id: 'build', label: 'Word building' },
  { id: 'match', label: 'Word meanings' },
  { id: 'missing', label: 'Missing letter' },
  { id: 'recall', label: 'From English to Hebrew' },
  { id: 'copy', label: 'Copy every word' },
  { id: 'prayers', label: 'Prayer practice' },
  { id: 'books', label: 'Story-book companions' },
]);

const HEB = /[\u05D0-\u05EA]/;
const MARKS = /[\u0591-\u05C7]/g;
const SHIN = 'שׁ';
/** Display Hebrew with every spelling of the four-letter name shown as ה׳ (the app's one rule, src/games/tg-core.js). */
export const showDivineName = (he) => showName(he);
/** Letters with no points, for counting and comparing. */
export const bare = (he) => String(he ?? '').replace(MARKS, '').replace(/[^א-ת ]/g, '');
/** Split pointed Hebrew into letter clusters (a letter and the points on it). */
export function clusters(he) {
  const out = [];
  for (const ch of String(he ?? '')) { if (HEB.test(ch)) out.push(ch); else if (out.length && /[֑-ׇ]/.test(ch)) out[out.length - 1] += ch; }
  return out;
}
/** At most this many prayer lines in one workbook (the intermediate belt has 113 across its lessons). */
export const PRAYER_MAX = 30;
const pickN = (list, n, seed) => seededOrder(list.length, seed).slice(0, n).map((i) => list[i]);
const MATCH_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A match exercise: numbered Hebrew items, lettered meanings in a fixed shuffled order, and the answers. */
export function matchSet(items, seed) {
  const order = seededOrder(items.length, seed);
  const meanings = order.map((wi, k) => ({ key: MATCH_LABELS[k], en: items[wi].en, wi }));
  return {
    items: items.map((w, i) => ({ n: i + 1, he: w.he, sub: w.sub || '' })),
    meanings: meanings.map(({ key, en }) => ({ key, en })),
    answers: items.map((_, wi) => `${wi + 1}-${meanings.find((m) => m.wi === wi)?.key}`),
  };
}

/** Words in one match or recall set. Twelve fits one printed page with its copy lines. */
export const SET_SIZE = 12;
const oneWord = (raw) => !/\s/.test(raw);
const buildable = (w) => { const n = clusters(w.he).length; return n >= 2 && n <= 7 && n === clusters(w.raw).length && oneWord(w.raw); };

/**
 * The word exercises every workbook shares, built from a word list ({he, en, raw}). Each is made only from the words given:
 * build (mixed-up letters), match (word to meaning), missing (one letter left out), recall (English to Hebrew from a word bank)
 * and copy (trace, then write). Nothing is capped: a belt with 90 words gets 90 of each (28 Nov 2026: build stopped at 12 words
 * and match at 36, so most of a belt's words never reached paper).
 * @param {{he:string,en:string,raw:string}[]} words @param {Set<string>} want @param {string} seed
 * @returns {{ chapters: any[], key: any[] }}
 */
export function wordChapters(words, want, seed) {
  const chapters = [], key = [];
  if (want.has('build') && words.length) {
    const items = words.filter(buildable).map((w, i) => { const cl = clusters(w.he); const order = seededOrder(cl.length, w.raw + i); let tiles = order.map((k) => cl[k]); if (tiles.join('') === cl.join('') && cl.length > 1) tiles = [...cl.slice(1), cl[0]]; return { en: w.en, tiles, answer: w.he, count: cl.length }; });
    if (items.length) {
      chapters.push({ id: 'build', title: 'Word building', intro: 'The letters of each word are mixed up. Write them in the right order, from right to left, one letter in each box.', items });
      key.push({ title: 'Word building', lines: items.map((x, i) => [`${i + 1}. `, { he: x.answer }, ` (${x.en})`]) });
    }
  }
  if (want.has('match') && words.length > 1) {
    const sets = [];
    for (let i = 0; i < words.length; i += SET_SIZE) { const part = words.slice(i, i + SET_SIZE); if (part.length > 1) sets.push(matchSet(part.map((w) => ({ he: w.he, en: w.en })), seed + i)); }
    if (sets.length) {
      chapters.push({ id: 'match', title: 'Word meanings', intro: 'Write the letter of the meaning next to each word. Then copy the word on its line.', sets });
      key.push({ title: 'Word meanings', lines: sets.map((s, i) => `Set ${i + 1}: ${s.answers.join(', ')}`) });
    }
  }
  if (want.has('missing') && words.length) {
    // One letter of the word is left out, never the first (the first letter is the reader's way in).
    const items = words.filter((w) => oneWord(w.raw) && clusters(w.he).length >= 3 && clusters(w.he).length <= 8 && clusters(w.he).length === clusters(w.raw).length).map((w, i) => {
      const cl = clusters(w.he); const at = 1 + (seededOrder(cl.length - 1, seed + w.raw + i)[0] || 0);
      return { en: w.en, cells: cl.map((c, k) => (k === at ? null : c)), letter: cl[at], answer: w.he };
    });
    if (items.length) {
      chapters.push({ id: 'missing', title: 'Missing letter', intro: 'One letter is missing from each word. Read the meaning, then write the missing letter, with its vowel sign, in the empty box.', items });
      key.push({ title: 'Missing letter', lines: items.map((x, i) => [`${i + 1}. `, { he: x.letter }, ' in ', { he: x.answer }]) });
    }
  }
  if (want.has('recall') && words.length > 1) {
    const sets = [];
    for (let i = 0; i < words.length; i += SET_SIZE) {
      const part = words.slice(i, i + SET_SIZE); if (part.length < 2) continue;
      const bank = seededOrder(part.length, seed + ':bank' + i).map((k) => part[k].he);
      sets.push({ bank, items: part.map((w, k) => ({ n: k + 1, en: w.en, answer: w.he })) });
    }
    if (sets.length) {
      chapters.push({ id: 'recall', title: 'From English to Hebrew', intro: 'Cover the other pages. Write the Hebrew word for each meaning. The words are in the box, mixed up; try without looking first.', sets });
      key.push({ title: 'From English to Hebrew', lines: sets.flatMap((st, i) => [`Set ${i + 1}:`, ...st.items.map((x) => [`${x.n}. `, { he: x.answer }, ` (${x.en})`])]) });
    }
  }
  if (want.has('copy') && words.length) {
    chapters.push({ id: 'copy', title: 'Copy every word', intro: 'Say the word aloud, trace the grey word, then write it twice on the line.', items: words.map((w) => ({ he: w.he, en: w.en })) });
  }
  return { chapters, key };
}

/**
 * How many answers a workbook asks for: one per thing the learner writes, traces or matches. The same rule for every kind of
 * workbook, so "how much is in the workbooks" is one number that can be compared over time.
 */
export function exerciseCount(wb) {
  let n = 0;
  for (const c of wb?.chapters || []) {
    if (c.id === 'letters') n += c.letters.length * 2;                                   // a trace row and a write row
    else if (c.id === 'vowels') n += c.rows.reduce((t, r) => t + r.cells.length, 0);
    else if (c.id === 'build' || c.id === 'missing' || c.id === 'copy') n += c.items.length;
    else if (c.id === 'match') n += c.sets.reduce((t, st) => t + st.items.length + Math.min(4, st.items.length), 0); // match, then copy lines
    else if (c.id === 'recall') n += c.sets.reduce((t, st) => t + st.items.length, 0);
    else if (c.id === 'prayers') n += c.lines.length;
    else if (c.id === 'books') n += c.books.reduce((t, b) => t + b.match.items.length + b.copy.length + b.where.length + (b.hunt ? 1 : 0) + (b.draw ? 1 : 0), 0);
    else if (c.id === 'verbs') n += c.verbs.reduce((t, v) => t + v.tenses.reduce((u, x) => u + x.rows.length, 0), 0);
    else if (c.id === 'lines') n += c.dialogues.reduce((t, d) => t + d.order.length + d.match.items.length + d.copy.length, 0);
    else if (c.id === 'pairs') n += c.items.length;
  }
  return n;
}

/**
 * Build one belt's workbook.
 * @param {string} beltId
 * @param {{ lessons: any[], letters: any[], niqqud: any[], registry?: any[], books?: {id:string,level:string,titleHe?:string,titleEn?:string}[],
 *   bookData?: Record<string, any>, tradition?: 'israeli'|'sephardi'|'ashkenazi', transliterate?: (he:string, o:object)=>string,
 *   chapters?: string[], bookIds?: string[] | 'belt' | 'all' }} src
 */
export function buildWorkbook(beltId, src) {
  const belt = BELTS.find((b) => b.id === beltId) || BELTS[0];
  const tradition = src.tradition || 'sephardi';
  const tl = (he) => { try { return src.transliterate ? src.transliterate(he, { tradition }) : ''; } catch { return ''; } };
  const want = new Set(src.chapters && src.chapters.length ? src.chapters : CHAPTERS.map((c) => c.id));
  const lessons = (src.lessons || []).filter((l) => l.level === belt.id && (l.track || 'read') === belt.track);
  const uniq = (a) => [...new Set(a)];
  const letterById = Object.fromEntries((src.letters || []).map((l) => [l.id, l]));
  const vowelById = Object.fromEntries((src.niqqud || []).filter((n) => n.kind === 'vowel').map((n) => [n.id, n]));

  const letterIds = uniq(lessons.flatMap((l) => l.letters || [])).filter((id) => letterById[id]);
  const vowelIds = uniq(lessons.flatMap((l) => l.vowels || [])).filter((id) => vowelById[id]);
  const words = [];
  const seenW = new Set();
  for (const l of lessons) for (const w of l.words || []) { if (!w?.he || !w?.en || seenW.has(w.he)) continue; seenW.add(w.he); words.push({ he: showDivineName(w.he), en: w.en, raw: w.he, lesson: l.id }); }
  const prayerIds = uniq(lessons.flatMap((l) => l.prayerLines || []));
  const regById = Object.fromEntries((src.registry || []).map((r) => [r.id, r]));

  const chapters = [];
  const key = []; // answer key sections

  // 1. Letters: stroke order, a large outline to trace, a row to trace, a row to write.
  if (want.has('letters') && letterIds.length) {
    chapters.push({ id: 'letters', title: 'Letters: stroke order and tracing', intro: 'Follow the numbered strokes, trace the grey letters, then write your own in the empty boxes.',
      letters: letterIds.map((id) => { const l = letterById[id]; return { id, he: id === 'shin' ? SHIN : l.he, name: l.name, sound: l.sound?.en || '', strokes: (l.print?.strokes || []).map((s) => ({ path: s.path, start: s.median?.[0] || null, next: s.median?.[Math.min(3, (s.median?.length || 1) - 1)] || null })) }; }) });
  }

  // 2. Vowel drills: each vowel sign on each of the belt's letters (or the first letters of the alphabet when the belt has none).
  if (want.has('vowels') && vowelIds.length) {
    const base = (letterIds.length ? letterIds : ['alef', 'bet', 'dalet', 'lamed', 'mem', 'shin']).filter((id) => !id.endsWith('-final') && letterById[id]);
    const rows = vowelIds.map((vid) => {
      const v = vowelById[vid];
      const cells = base.map((id) => { const glyph = id === 'shin' ? SHIN : letterById[id].he; const he = String(v.shape).replace(v.base || 'ב', glyph); return { he, sound: tl(he) }; });
      return { id: vid, name: v.name, shape: v.shape, hint: (v.english && (v.english[tradition] || v.english.israeli)) || '', cells };
    });
    chapters.push({ id: 'vowels', title: 'Vowel drills', intro: 'Read each row aloud. Then write how each one sounds on the line under it. The answers are at the back.', rows });
    key.push({ title: 'Vowel drills', lines: rows.map((r) => `${r.name}: ${r.cells.map((c) => c.sound).join(', ')}`) });
  }

  // 3 and 4. Word building, word meanings, missing letter, English to Hebrew, copy: every word of the belt (wordChapters).
  { const wc = wordChapters(words, want, belt.id); chapters.push(...wc.chapters); key.push(...wc.key); }

  // 5. Prayer practice: read with the transliteration for your reading style, copy, then read again without help.
  if (want.has('prayers') && prayerIds.length) {
    const lines = prayerIds.map((id) => regById[id]).filter((r) => r && r.he).slice(0, PRAYER_MAX).map((r) => ({ id: r.id, title: r.title || r.id, ref: r.ref || '', he: showDivineName(r.he), translit: tl(r.he), en: r.english || '' }));
    if (lines.length) chapters.push({ id: 'prayers', title: 'Prayer practice', more: Math.max(0, prayerIds.length - lines.length), intro: `Read each line with the help of the ${tradition === 'ashkenazi' ? 'Ashkenazi' : tradition === 'israeli' ? 'Israeli' : 'Sephardi'} transliteration. Copy it. Then cover the transliteration and read it again.`, lines });
  }

  // 6. Story-book companions.
  if (want.has('books')) {
    const shelf = src.books || [];
    const ids = src.bookIds === 'all' ? shelf.map((b) => b.id) : Array.isArray(src.bookIds) ? src.bookIds : shelf.filter((b) => belt.books.includes(b.level)).map((b) => b.id);
    const companions = ids.map((id) => bookCompanion(src.bookData?.[id], id)).filter(Boolean);
    if (companions.length) {
      chapters.push({ id: 'books', title: 'Story-book companions', intro: 'Read the book in the app first. Then answer the questions from memory, and look back at the book to check.', books: companions });
      key.push({ title: 'Story-book companions', lines: companions.map((b) => [`${b.titleEn}: 1. ${b.match.answers.join(', ')}; 3. ${b.where.map((w) => `${w.n}: page ${w.page}`).join(', ')}`, ...(b.hunt ? ['; 4. ', { he: b.hunt.he }, ` ${b.hunt.count} times`] : [])]) });
    }
  }

  return {
    belt: { id: belt.id, label: belt.label, track: belt.track }, tradition,
    lessons: lessons.map((l) => ({ id: l.id, title: l.title })),
    counts: { letters: letterIds.length, vowels: vowelIds.length, words: words.length, prayers: prayerIds.length },
    chapters, key,
  };
}

/**
 * Companion pages for one book: match lines to their meaning, copy two lines, say which page says something, count a word, draw a page.
 * @param {any} book data/books/<id>.json  @param {string} id
 */
export function bookCompanion(book, id) {
  const pages = (book?.pages || []).filter((p) => p && p.he && p.en);
  if (pages.length < 3) return null;
  const short = pages.filter((p) => bare(p.he).length <= 60);
  const pool = short.length >= 4 ? short : pages;
  const matchPages = pickN(pool, Math.min(6, pool.length), id + ':m').sort((a, b) => a.n - b.n);
  const copyPages = pickN(pool.filter((p) => !matchPages.includes(p)).length >= 2 ? pool.filter((p) => !matchPages.includes(p)) : pool, 2, id + ':c').sort((a, b) => a.n - b.n);
  const rest = pages.filter((p) => !matchPages.includes(p) && !copyPages.includes(p)); // "which page" never asks about a line printed elsewhere in the companion
  const where = pickN(rest.length >= 3 ? rest : pages, Math.min(3, (rest.length >= 3 ? rest : pages).length), id + ':w').sort((a, b) => a.n - b.n).map((p, i) => ({ n: i + 1, en: p.en, page: p.n }));
  // Word hunt: the longest word (3+ letters) that appears on at least two pages, counted across the whole book.
  const count = new Map(), onPages = new Map();
  for (const p of pages) for (const w of bare(p.he).split(/\s+/).filter((x) => x.length >= 3)) { count.set(w, (count.get(w) || 0) + 1); (onPages.get(w) || onPages.set(w, new Set()).get(w)).add(p.n); }
  const huntWord = [...count.keys()].filter((w) => onPages.get(w).size >= 2).sort((a, b) => b.length - a.length || count.get(b) - count.get(a) || (a < b ? -1 : 1))[0];
  const drawPage = pickN(pages, 1, id + ':d')[0];
  return {
    id, titleHe: book.titleHe || '', titleEn: book.titleEn || id, level: book.level || '', pageCount: pages.length,
    match: matchSet(matchPages.map((p) => ({ he: p.he, en: p.en })), id),
    copy: copyPages.map((p) => ({ n: p.n, he: p.he, en: p.en })),
    where,
    hunt: huntWord ? { he: huntWord, count: count.get(huntWord) } : null,
    draw: drawPage ? { n: drawPage.n, he: drawPage.he, en: drawPage.en } : null,
  };
}

/** Summary line for the picker: what this belt's workbook will hold. */
export function describe(wb) {
  const parts = [];
  for (const c of wb.chapters) {
    if (c.id === 'letters') parts.push(`${c.letters.length} letters`);
    if (c.id === 'vowels') parts.push(`${c.rows.length} vowel drills`);
    if (c.id === 'build') parts.push(`${c.items.length} words to build`);
    if (c.id === 'match') parts.push(`${c.sets.reduce((n, s) => n + s.items.length, 0)} words to match`);
    if (c.id === 'missing') parts.push(`${c.items.length} missing letters`);
    if (c.id === 'recall') parts.push(`${c.sets.reduce((n, st) => n + st.items.length, 0)} words from English`);
    if (c.id === 'copy') parts.push(`${c.items.length} words to copy`);
    if (c.id === 'verbs') parts.push(`${c.verbs.length} verb tables`);
    if (c.id === 'lines') parts.push(`${c.dialogues.length} conversations`);
    if (c.id === 'pairs') parts.push(`${c.items.length} he-and-she pairs`);
    if (c.id === 'prayers') parts.push(`${c.lines.length} prayer lines`);
    if (c.id === 'books') parts.push(`${c.books.length} book companions`);
  }
  return parts.length ? parts.join(', ') : 'nothing for this belt with the chapters chosen';
}

// ---------------------------------------------------------------------------------------------------------------------------------
// More kinds of workbook (28 Nov 2026). The belt workbooks cover the lessons; these cover the rest of what Aleph teaches, from the
// same files the app reads: the 146 dictionary word packs (data/vocab/packs), the 24 core verb tables (data/roots/conjugations.json),
// and the conversations and he-and-she pairs of the Israel track (data/curriculum/dialogues.json, gender-pairs.json).

/** The kinds of workbook the page offers, in the order of the picker. */
export const KINDS = Object.freeze([
  { id: 'belt', label: 'A belt of the course' },
  { id: 'words', label: 'A dictionary word pack' },
  { id: 'verbs', label: 'Verb tables' },
  { id: 'speaking', label: 'Conversations and he-and-she pairs' },
]);
/** Chapters each kind can hold (the belt kind uses CHAPTERS). */
export const WORD_CHAPTERS = Object.freeze(['match', 'build', 'missing', 'recall', 'copy']);
const TOPIC_NAMES = Object.freeze({ 'arts-sports': 'Arts and sports', 'body-health': 'Body and health', 'clothes-shopping': 'Clothes and shopping', 'describing-words': 'Describing words', 'doing-verbs': 'Doing words (verbs)',
  'feelings-mind': 'Feelings and the mind', 'food-drink': 'Food and drink', 'general-things': 'General things', 'home-things': 'Home', 'moving-doing': 'Moving and doing', 'nature-animals': 'Nature and animals',
  'people-family': 'People and family', 'places-travel': 'Places and travel', 'religion-prayer': 'Religion and prayer', 'school-learning': 'School and learning', 'science-ideas': 'Science and ideas', 'small-words': 'Small words',
  'society-work-law': 'Society, work and law', 'talking-asking': 'Talking and asking', 'tech-media': 'Technology and media', 'time-numbers': 'Time and numbers' });
const TOPIC_LABEL = (t) => TOPIC_NAMES[t] || String(t || '').split('-').map((x, i) => (i ? x : x.charAt(0).toUpperCase() + x.slice(1))).join(' ');
/** Topics of the word packs, with their packs, in dictionary order. @param {{packs:any[]}} packsIndex */
export function packTopics(packsIndex) {
  const by = new Map();
  for (const p of packsIndex?.packs || []) { if (!by.has(p.topic)) by.set(p.topic, { id: p.topic, label: TOPIC_LABEL(p.topic), packs: [], words: 0 }); const t = by.get(p.topic); t.packs.push({ id: p.id, title: p.title, level: p.level, size: p.size }); t.words += p.size; }
  return [...by.values()].sort((a, b) => (a.label < b.label ? -1 : 1));
}

const shell = (label, track, tradition, about, built) => ({
  belt: { id: 'extra', label, track }, tradition: tradition || 'sephardi', lessons: [], about,
  counts: { letters: 0, vowels: 0, words: 0, prayers: 0 }, chapters: built.chapters, key: built.key,
});

/**
 * A workbook for one dictionary word pack. @param {{id:string,title:string,level?:string,topic?:string}} pack the row in packs.json
 * @param {{he:string,en:string}[]} words the pack file's words  @param {{chapters?:string[], tradition?:string}} [o]
 */
export function buildPackWorkbook(pack, words, o = {}) {
  const seen = new Set(), list = [];
  for (const w of words || []) { if (!w?.he || !w?.en || seen.has(w.he)) continue; seen.add(w.he); list.push({ he: showDivineName(w.he), en: w.en, raw: w.he }); }
  const want = new Set(o.chapters && o.chapters.length ? o.chapters : WORD_CHAPTERS);
  const built = wordChapters(list, want, 'pack:' + pack.id);
  const wb = shell(`Word pack: ${pack.title}`, 'israel', o.tradition, `${list.length} dictionary words${pack.level ? `, level ${pack.level}` : ''}. Study them in the app first: Dictionary, then Decks.`, built);
  wb.counts.words = list.length;
  return wb;
}

const TENSES = Object.freeze([['present', 'Present'], ['past', 'Past'], ['future', 'Future'], ['imperative', 'Command']]);
const PRESENT_WHO = Object.freeze({ ms: 'one man', fs: 'one woman', mp: 'men or a mixed group', fp: 'women' });
const COMMAND_WHO = Object.freeze({ ms: 'to a man', fs: 'to a woman', p: 'to a group' });
const PERSON_WHO = Object.freeze({ '1s': 'I', '2ms': 'you (to a man)', '2fs': 'you (to a woman)', '3ms': 'he', '3fs': 'she', '1p': 'we', '2mp': 'you (to men)', '2fp': 'you (to women)', '2p': 'you (to a group)', '3p': 'they' });
/**
 * Verb tables to fill in. The word-list form ("he" in the past) is printed as the model; every other form is a blank, answered at
 * the back. @param {{verbs:Record<string,any>, order?:Record<string,string[]>}} conj data/roots/conjugations.json
 * @param {{ids?:string[], tradition?:string}} [o]
 */
export function buildVerbWorkbook(conj, o = {}) {
  const all = Object.entries(conj?.verbs || {});
  const pick = o.ids && o.ids.length ? all.filter(([id]) => o.ids.includes(id)) : all;
  const verbs = pick.map(([id, v]) => ({
    id, he: v.he, en: v.en, infinitive: v.infinitive || '',
    tenses: TENSES.filter(([t]) => v[t]).map(([t, label]) => ({
      id: t, label,
      rows: (conj.order?.[t] || Object.keys(v[t])).filter((k) => v[t][k] && !(t === 'past' && k === '3ms'))
        .map((k) => ({ who: (t === 'present' ? PRESENT_WHO : t === 'imperative' ? COMMAND_WHO : PERSON_WHO)[k] || k, answer: v[t][k] })),
    })),
  }));
  const chapters = verbs.length ? [{ id: 'verbs', title: 'Verb tables', intro: 'Each verb is printed once, in the form the dictionary uses ("he" in the past). Write every other form. Say each one aloud as you write it.', verbs }] : [];
  const key = verbs.length ? [{ title: 'Verb tables', lines: verbs.flatMap((v) => [[{ he: v.he }, ` (${v.en})`], ...v.tenses.map((t) => [`${t.label}: `, ...t.rows.flatMap((r, i) => [i ? '; ' : '', `${r.who} `, { he: r.answer }])])]) }] : [];
  const wb = shell(verbs.length === all.length ? 'Verb tables: the core verbs' : `Verb tables: ${verbs.map((v) => v.en.replace(/^to /, '')).join(', ')}`, 'israel', o.tradition,
    `${verbs.length} verbs, every person in the past and future, the four present forms and the commands. These tables are a draft and are not yet checked by a Hebrew teacher.`, { chapters, key });
  return wb;
}

/**
 * Conversations and he-and-she pairs. For each conversation: put the lines back in order, match each line to its meaning, copy two
 * lines. For each pair: one form is printed, the learner writes the other.
 * @param {{dialogues:any[]}} dlg data/curriculum/dialogues.json  @param {{pairs:any[]}} gp data/curriculum/gender-pairs.json
 * @param {{ids?:string[], tradition?:string}} [o]
 */
export function buildSpeakingWorkbook(dlg, gp, o = {}) {
  const chapters = [], key = [];
  const ds = (dlg?.dialogues || []).filter((d) => !o.ids || !o.ids.length || o.ids.includes(d.id)).map((d) => {
    const lines = (d.lines || []).filter((l) => l?.he && l?.en);
    if (lines.length < 3) return null;
    const mixed = seededOrder(lines.length, d.id + ':o');
    if (mixed.every((k, i) => k === i)) mixed.push(mixed.shift());
    const label = 'abcdefghijklmnop';
    const order = mixed.map((k, i) => ({ key: label[i], he: showDivineName(lines[k].he), at: k + 1 }));
    const short = lines.filter((l) => bare(l.he).length <= 40);
    const pool = short.length >= 4 ? short : lines;
    const matchLines = pickN(pool, Math.min(6, pool.length), d.id + ':m');
    const copy = pickN(lines, Math.min(2, lines.length), d.id + ':c').map((l) => ({ he: showDivineName(l.he), en: l.en }));
    return { id: d.id, title: d.title, setting: d.setting || '', level: d.level || '', order, match: matchSet(matchLines.map((l) => ({ he: showDivineName(l.he), en: l.en })), d.id), copy };
  }).filter(Boolean);
  if (ds.length) {
    chapters.push({ id: 'lines', title: 'Conversations', intro: 'Read the conversation in the app first (Talk, then Conversations). Here the lines are mixed up: number them in the order they are said. Then match and copy.', dialogues: ds });
    key.push({ title: 'Conversations', lines: ds.flatMap((d) => [`${d.title}. Order: ${d.order.slice().sort((a, b) => a.at - b.at).map((x) => x.key).join(', ')}. Meanings: ${d.match.answers.join(', ')}`]) });
  }
  const pairs = (gp?.pairs || []).filter((p) => p?.forms?.m?.he && p?.forms?.f?.he && p.forms.m.he !== p.forms.f.he);
  if (pairs.length && (!o.ids || !o.ids.length)) {
    const items = pairs.map((p, i) => { const given = i % 2 ? 'f' : 'm', ask = given === 'm' ? 'f' : 'm'; return { en: p.en, given: showDivineName(p.forms[given].he), givenWho: given === 'm' ? 'said by or to a man' : 'said by or to a woman', askWho: ask === 'm' ? 'a man' : 'a woman', answer: showDivineName(p.forms[ask].he) }; });
    chapters.push({ id: 'pairs', title: 'He and she', intro: 'Hebrew changes a word when a woman says it or is spoken to. One form is printed. Write the other.', items });
    key.push({ title: 'He and she', lines: items.map((x, i) => [`${i + 1}. `, { he: x.answer }, ` (${x.en})`]) });
  }
  return shell('Conversations and he-and-she pairs', 'israel', o.tradition, 'From the Speak in Israel course. The sentences are original to Aleph and are not yet checked by a native speaker.', { chapters, key });
}
