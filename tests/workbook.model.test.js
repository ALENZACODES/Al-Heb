// Printable workbooks per belt (25 Nov 2026 critique, item 7): built only from the app's own data, so they cannot drift.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BELTS, CHAPTERS, buildWorkbook, bookCompanion, clusters, describe, matchSet, PRAYER_MAX } from '../src/workbook/model.js';
import { transliterate } from '../src/pronunciation/transliterate.js';

const j = (p) => JSON.parse(readFileSync(new URL('../data/' + p, import.meta.url), 'utf8'));
const books = j('books/index.json').books;
const bookData = Object.fromEntries(books.map((b) => [b.id, j(`books/${b.id}.json`)]));
const SRC = { lessons: j('curriculum/lessons.json').lessons, letters: j('letters/letters.json'), niqqud: j('pronunciation/niqqud.json').records, registry: j('corpus/registry.json').entries, books, bookData, transliterate };

test('every belt with lessons gives a workbook with something to print', () => {
  for (const b of BELTS) { const wb = buildWorkbook(b.id, SRC); assert.ok(wb.lessons.length > 0, b.id); assert.ok(wb.chapters.length >= 2, `${b.id}: ${describe(wb)}`); }
});

test('the white belt covers exactly its lessons\' letters and vowels, with stroke paths', () => {
  const wb = buildWorkbook('white', SRC);
  const lessons = SRC.lessons.filter((l) => l.level === 'white');
  const letters = new Set(lessons.flatMap((l) => l.letters));
  const ch = wb.chapters.find((c) => c.id === 'letters');
  assert.deepEqual(new Set(ch.letters.map((l) => l.id)), letters);
  assert.ok(ch.letters.every((l) => l.strokes.length > 0 && l.strokes.every((s) => /^M/.test(s.path))));
  assert.equal(ch.letters.find((l) => l.id === 'shin').he, 'שׁ');
});

test('vowel drills put each sign on the belt\'s letters and answer in the chosen reading style', () => {
  const ash = buildWorkbook('white', { ...SRC, tradition: 'ashkenazi' }).chapters.find((c) => c.id === 'vowels');
  const isr = buildWorkbook('white', { ...SRC, tradition: 'israeli' }).chapters.find((c) => c.id === 'vowels');
  const kA = ash.rows.find((r) => r.id === 'kamatz'), kI = isr.rows.find((r) => r.id === 'kamatz');
  assert.ok(kA.cells.every((c) => /ָ/.test(c.he)));
  assert.notDeepEqual(kA.cells.map((c) => c.sound), kI.cells.map((c) => c.sound)); // Ashkenazi kamatz is "o"
});

test('word building tiles hold exactly the word\'s letters, never already in order', () => {
  const ch = buildWorkbook('yellow', SRC).chapters.find((c) => c.id === 'build');
  for (const x of ch.items) {
    assert.deepEqual([...x.tiles].sort(), [...clusters(x.answer)].sort());
    assert.notEqual(x.tiles.join(''), clusters(x.answer).join(''), x.answer);
  }
});

test('match sets: every item has one meaning and the key is right', () => {
  const s = matchSet([{ he: 'א', en: 'one' }, { he: 'ב', en: 'two' }, { he: 'ג', en: 'three' }], 'seed');
  for (const a of s.answers) { const [n, k] = a.split('-'); assert.equal(s.meanings.find((m) => m.key === k).en, ['one', 'two', 'three'][n - 1]); }
});

test('prayer lines never spell out the divine name, carry transliteration, and are capped', () => {
  const wb = buildWorkbook('intermediate', SRC);
  const ch = wb.chapters.find((c) => c.id === 'prayers');
  assert.ok(ch.lines.length <= PRAYER_MAX); assert.ok(ch.more > 0);
  for (const l of ch.lines) { assert.doesNotMatch(l.he.replace(/[֑-ׇ]/g, ''), /יהוה/); assert.ok(l.translit.length > 0, l.id); }
});

test('every one of the 63 books gets a companion whose answers are true to the book', () => {
  for (const b of books) {
    const c = bookCompanion(bookData[b.id], b.id); assert.ok(c, b.id);
    const pages = bookData[b.id].pages;
    for (const w of c.where) assert.equal(pages.find((p) => p.n === w.page).en, w.en);
    for (const a of c.match.answers) { const [n, k] = a.split('-'); const item = c.match.items[n - 1]; assert.equal(pages.find((p) => p.he === item.he).en, c.match.meanings.find((m) => m.key === k).en); }
    if (c.hunt) { const n = pages.reduce((t, p) => t + p.he.replace(/[֑-ׇ]/g, '').replace(/[^א-ת ]/g, '').split(/\s+/).filter((x) => x === c.hunt.he).length, 0); assert.equal(n, c.hunt.count, b.id); }
  }
});

test('chapters can be chosen, and the belt picks its books by level', () => {
  const wb = buildWorkbook('white', { ...SRC, chapters: ['letters'] });
  assert.deepEqual(wb.chapters.map((c) => c.id), ['letters']);
  const all = buildWorkbook('white', { ...SRC, chapters: ['books'] });
  assert.deepEqual(all.chapters[0].books.map((b) => b.id), books.filter((b) => b.level === 'Grade 1').map((b) => b.id));
  assert.equal(buildWorkbook('white', { ...SRC, chapters: ['books'], bookIds: 'all' }).chapters[0].books.length, 63);
  assert.equal(CHAPTERS.length, 9);
});

// ---- 28 Nov 2026: every word of a belt, three more word exercises, and three more kinds of workbook ----
import { buildPackWorkbook, buildVerbWorkbook, buildSpeakingWorkbook, exerciseCount, packTopics, wordChapters, KINDS, WORD_CHAPTERS } from '../src/workbook/model.js';
const PACKS = j('vocab/packs.json');
const packWords = (id) => j(`vocab/packs/${id}.json`).words;
const strip = (s) => String(s).replace(/[֑-ׇ]/g, '');

test('a belt prints every one of its words in every word exercise, not the first dozen', () => {
  const wb = buildWorkbook('blue', SRC);
  const n = wb.counts.words;
  assert.ok(n > 36, `blue has ${n} words`);
  assert.equal(wb.chapters.find((c) => c.id === 'match').sets.reduce((t, s) => t + s.items.length, 0), n);
  assert.equal(wb.chapters.find((c) => c.id === 'copy').items.length, n);
  assert.equal(wb.chapters.find((c) => c.id === 'recall').sets.reduce((t, s) => t + s.items.length, 0), n);
  assert.ok(wb.chapters.find((c) => c.id === 'build').items.length > 12);
});

test('missing letter: the letter put back gives the word, and the first letter is never the one left out', () => {
  for (const p of PACKS.packs.slice(0, 12)) {
    const ch = buildPackWorkbook(p, packWords(p.id)).chapters.find((c) => c.id === 'missing');
    if (!ch) continue;
    for (const x of ch.items) {
      assert.equal(x.cells.filter((c) => c == null).length, 1, x.answer);
      assert.notEqual(x.cells[0], null, x.answer);
      assert.equal(x.cells.map((c) => (c == null ? x.letter : c)).join(''), clusters(x.answer).join(''), x.answer);
    }
  }
});

test('English to Hebrew: the word box holds exactly the answers of its set, in another order', () => {
  const ch = buildPackWorkbook(PACKS.packs[3], packWords(PACKS.packs[3].id)).chapters.find((c) => c.id === 'recall');
  for (const st of ch.sets) assert.deepEqual([...st.bank].sort(), st.items.map((x) => x.answer).sort());
  assert.ok(ch.sets.some((st) => st.bank.join() !== st.items.map((x) => x.answer).join()), 'the box is mixed up');
});

test('every one of the word packs gives a workbook with answers, and no workbook spells the divine name', () => {
  assert.equal(PACKS.packs.length, 146);
  for (const p of PACKS.packs) {
    const wb = buildPackWorkbook(p, packWords(p.id));
    assert.ok(wb.chapters.length >= 3 && wb.key.length >= 2, `${p.id}: ${describe(wb)}`);
    assert.doesNotMatch(strip(JSON.stringify(wb)), /יהוה/, p.id);
  }
  const topics = packTopics(PACKS);
  assert.equal(topics.reduce((n, t) => n + t.packs.length, 0), 146);
  assert.ok(topics.every((t) => /^[A-Z]/.test(t.label) && !t.label.includes('-')), 'topics have plain names');
});

test('verb tables: every form asked is the form in the table file, and the dictionary form is given, not asked', () => {
  const conj = j('roots/conjugations.json');
  const wb = buildVerbWorkbook(conj);
  const ch = wb.chapters[0];
  assert.equal(ch.verbs.length, Object.keys(conj.verbs).length);
  for (const v of ch.verbs) {
    const src = conj.verbs[v.id];
    const asked = v.tenses.flatMap((t) => t.rows.map((r) => r.answer));
    const all = ['past', 'present', 'future', 'imperative'].flatMap((t) => Object.entries(src[t] || {}).filter(([k]) => !(t === 'past' && k === '3ms')).map(([, he]) => he));
    assert.deepEqual(asked.slice().sort(), all.slice().sort(), v.en);
    assert.equal(v.he, src.he);
  }
  assert.match(wb.about, /not yet checked by a Hebrew teacher/);
  assert.equal(buildVerbWorkbook(conj, { ids: Object.keys(conj.verbs).slice(0, 6) }).chapters[0].verbs.length, 6);
});

test('conversations: the order key puts the lines back as written; each pair asks for the other form', () => {
  const dlg = j('curriculum/dialogues.json'), gp = j('curriculum/gender-pairs.json');
  const wb = buildSpeakingWorkbook(dlg, gp);
  const ch = wb.chapters.find((c) => c.id === 'lines');
  for (const d of ch.dialogues) {
    const src = dlg.dialogues.find((x) => x.id === d.id).lines;
    assert.deepEqual(d.order.slice().sort((a, b) => a.at - b.at).map((o) => o.he), src.map((l) => l.he), d.id);
    assert.ok(d.order.some((o, i) => o.at !== i + 1), `${d.id} is printed mixed up`);
  }
  const pairs = wb.chapters.find((c) => c.id === 'pairs');
  assert.ok(pairs.items.length >= 10);
  for (const x of pairs.items) assert.notEqual(x.given, x.answer, x.en);
});

test('the workbooks hold at least 21 times what they held before 28 Nov 2026', () => {
  // Before: 723 answers across the ten belt workbooks plus 819 across the 63 book companions, each book counted once = 1,542
  // (the same exerciseCount rule, run on the model as it was).
  const BEFORE = 1542;
  let now = 0;
  for (const b of BELTS) now += exerciseCount(buildWorkbook(b.id, { ...SRC, chapters: CHAPTERS.map((c) => c.id).filter((c) => c !== 'books') }));
  now += exerciseCount(buildWorkbook('white', { ...SRC, chapters: ['books'], bookIds: 'all' }));
  for (const p of PACKS.packs) now += exerciseCount(buildPackWorkbook(p, packWords(p.id)));
  now += exerciseCount(buildVerbWorkbook(j('roots/conjugations.json')));
  now += exerciseCount(buildSpeakingWorkbook(j('curriculum/dialogues.json'), j('curriculum/gender-pairs.json')));
  assert.ok(now >= 21 * BEFORE, `${now} answers now, ${BEFORE} before: ${(now / BEFORE).toFixed(1)} times`);
  assert.equal(KINDS.length, 4);
  assert.ok(WORD_CHAPTERS.every((c) => CHAPTERS.some((x) => x.id === c)));
  // every chapter a workbook can hold is counted and described
  const one = wordChapters([{ he: 'שָׁלוֹם', en: 'peace', raw: 'שָׁלוֹם' }, { he: 'בַּיִת', en: 'house', raw: 'בַּיִת' }], new Set(WORD_CHAPTERS), 't');
  assert.deepEqual(one.chapters.map((c) => c.id), ['build', 'match', 'missing', 'recall', 'copy']);
});
