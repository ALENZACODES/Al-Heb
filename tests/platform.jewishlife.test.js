// New to Jewish Life (#/jewish-life): the guide's links and words hold together, and the class notebook keeps clean notes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeNotes, addNote, removeNote, openQuestions, NOTE_MAX, NOTEBOOK_KEY } from '../src/platform/jewishlife.view.js';
import { GOALS } from '../src/platform/profile.view.js';
import { ROUTES } from '../src/shell/router.js';

const guide = JSON.parse(readFileSync(new URL('../data/jewishlife/guide.json', import.meta.url), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('../data/corpus/registry.json', import.meta.url), 'utf8'));

test('guide: each Friday-night moment opens a prayer text Aleph holds, and says where it happens', () => {
  const ids = new Set(registry.entries.map((e) => e.id));
  assert.equal(guide.friday.moments.length, 4);
  for (const m of guide.friday.moments) { assert.ok(ids.has(m.text), m.text); assert.ok(m.where && m.what && m.listenFor && m.linkLabel, m.id); }
});

test('guide: every in-app link is a real page, and every goal is one My Profile can save', () => {
  const pages = new Set(ROUTES.map((r) => r.pattern));
  for (const n of guide.friday.next) assert.ok(pages.has(n.href.replace(/^#/, '')), n.href);
  const goals = new Set(GOALS.map(([id]) => id));
  for (const x of guide.goals) assert.ok(goals.has(x.id), x.id);
  assert.ok(ROUTES.some((r) => r.name === 'jewish-life' && r.pattern === '/jewish-life'));
});

test('guide: at least ten words to know, each with pointed Hebrew in normal form and a one-sentence meaning', () => {
  assert.ok(guide.terms.length >= 10);
  for (const t of guide.terms) {
    assert.match(t.he, /^[ְ-ׇא-ת]+$/, t.word);
    assert.equal(t.he, t.he.normalize('NFC'), t.word);
    assert.ok(t.means.length > 15 && t.means.endsWith('.'), t.word);
  }
  for (const w of ['siddur', 'parashah', 'aliyah', 'haftarah']) assert.ok(guide.terms.some((t) => t.word.startsWith(w)), w);
});

test('guide: the newcomer sections are all there and say customs differ', () => {
  assert.ok(guide.visit.steps.length >= 6 && guide.people.roles.length >= 5 && guide.singing.options.length === 3);
  assert.ok(guide.dinner.steps.length >= 3 && guide.phrases.items.includes('Which page are we on?') && guide.hebrewName.card.length > 40);
  assert.match(guide.intro, /Customs differ/);
});

test('notebook: a note needs some writing, is trimmed and capped, and the newest comes first', () => {
  let notes = addNote([], { learned: '  ', question: '' }, '2026-11-29', 1);
  assert.deepEqual(notes, []);
  notes = addNote(notes, { learned: '  Kiddush   is over wine ', question: '' }, '2026-11-29', 1);
  notes = addNote(notes, { learned: 'x'.repeat(NOTE_MAX + 50), question: 'Why two candles?' }, '2026-12-05', 2);
  assert.equal(notes.length, 2);
  assert.equal(notes[0].id, '2');
  assert.equal(notes[0].learned.length, NOTE_MAX);
  assert.equal(notes[1].learned, 'Kiddush is over wine');
  assert.deepEqual(openQuestions(notes), ['Why two candles?']);
});

test('notebook: removing a note leaves the rest, damaged storage reads as empty, and the key is stable', () => {
  const notes = addNote(addNote([], { learned: 'a', question: '' }, '2026-11-29', 1), { learned: 'b', question: '' }, '2026-11-30', 2);
  assert.deepEqual(removeNote(notes, 2).map((n) => n.id), ['1']);
  assert.deepEqual(normalizeNotes('oops'), []);
  assert.deepEqual(normalizeNotes([{ id: 1, date: 'soon', learned: 'x' }, null]), []);
  assert.equal(NOTEBOOK_KEY, 'jewishlife.notebook.v1');
});
