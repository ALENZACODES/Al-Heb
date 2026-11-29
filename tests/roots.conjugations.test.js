// Full verb tables (data/roots/conjugations.json): every person of the core verbs, written for the app as a draft.
// These checks tie the tables to the word list so a typo cannot slip in unnoticed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { N, tick, memStore } from './torahread.fakedom.js';
import * as M from '../src/roots/model.js';

const rd = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const CONJ = rd('data/roots/conjugations.json'), VERBS = rd('data/roots/verbs.json');
const nfc = (s) => String(s).normalize('NFC');
const POINTED = /^[א-תְ-ׇּׁׂ]+$/;

test('conjugations.json: each table belongs to a verb in the word list and agrees with its listed forms', () => {
  assert.equal(CONJ.count, Object.keys(CONJ.verbs).length);
  assert.ok(CONJ.count >= 24);
  assert.deepEqual(CONJ.differs, []);
  assert.match(CONJ.note, /not yet checked by a Hebrew teacher/);
  for (const [id, c] of Object.entries(CONJ.verbs)) {
    const v = VERBS.verbs.find((x) => x.id === id);
    assert.ok(v, id);
    assert.equal(nfc(c.he), nfc(v.he), id);
    assert.equal(nfc(c.past['3ms']), nfc(v.he), `${id}: the "he did" form is the dictionary form`);
    assert.equal(nfc(c.future['3ms']), nfc(v.forms.future), `${id} future`);
    assert.equal(nfc(c.infinitive), nfc(v.forms.infinitive), `${id} infinitive`);
    if (c.present) assert.equal(nfc(c.present.ms), nfc(v.forms.present), `${id} present`);
  }
});

test('conjugations.json: every table is complete and every form is pointed Hebrew', () => {
  const o = CONJ.order;
  for (const [id, c] of Object.entries(CONJ.verbs)) {
    assert.deepEqual(Object.keys(c.past), o.past, id);
    assert.deepEqual(Object.keys(c.future), o.future, id);
    assert.deepEqual(Object.keys(c.imperative), o.imperative, id);
    if (c.present) assert.deepEqual(Object.keys(c.present), o.present, id);
    const forms = [...Object.values(c.past), ...Object.values(c.future), ...Object.values(c.imperative), ...Object.values(c.present || {}), c.infinitive];
    for (const f of forms) { assert.match(f, POINTED, `${id} ${f}`); assert.ok(/[ְ-ּ]/.test(f), `${id} ${f} has vowel points`); }
    // "you (to a man)" and "she" share one future form in Hebrew
    assert.equal(c.future['2ms'], c.future['3fs'], id);
    // past endings: I -ti, we -nu, you plural -tem / -ten, they -u
    assert.match(c.past['1s'], /תִּי$|תִי$/, id); assert.match(c.past['1p'], /נוּ$|נּוּ$/, id);
    assert.match(c.past['2mp'], /תֶּם$|תֶם$/, id); assert.match(c.past['2fp'], /תֶּן$|תֶן$/, id); assert.match(c.past['3p'], /וּ$/, id);
    // future prefixes: I alef, we nun, he yod, you / she tav
    assert.match(c.future['1s'], /^א/, id); assert.match(c.future['1p'], /^נ/, id); assert.match(c.future['3ms'], /^י/, id); assert.match(c.future['3p'], /^י/, id);
    for (const k of ['2ms', '2fs', '3fs', '2p']) assert.match(c.future[k], /^ת/, `${id} ${k}`);
    assert.match(c.infinitive, /^ל/, id);
  }
});

test('fullTable: sections in teaching order, with pronouns for past and future and plain words for the rest', () => {
  const c = Object.values(CONJ.verbs).find((x) => x.present);
  const t = M.fullTable(c);
  assert.deepEqual(t.map((s) => s.tense), ['present', 'past', 'future', 'imperative', 'infinitive']);
  assert.deepEqual(t.map((s) => s.rows.length), [4, 9, 8, 3, 1]);
  assert.equal(t[1].rows[0].pronoun, M.PERSON['1s'][0]); assert.equal(t[1].rows[0].who, 'I');
  assert.equal(t[0].rows[0].pronoun, null); assert.match(t[0].rows[0].who, /one man/);
  assert.match(t[4].rows[0].who, /^to /);
  const be = Object.values(CONJ.verbs).find((x) => !x.present);
  const tb = M.fullTable(be);
  assert.equal(tb[0].rows.length, 0); assert.match(tb[0].gist, /no present form/);
  assert.deepEqual(M.fullTable(null), []);
});

test('view: a core verb shows the every-person table under the short one, with a Listen button only where a clip exists', async () => {
  const V = await import('../src/roots/roots.view.js');
  const data = { families: rd('data/roots/families.json'), verbs: VERBS };
  const id = Object.keys(CONJ.verbs)[0], v = VERBS.verbs.find((x) => x.id === id), c = CONJ.verbs[id];
  const clip = { id: 'dict-test', kind: 'word', path: 'audio/f/israeli/dictionary/dict-test.mp3', status: 'tts', source: '', voice: 'f', tradition: 'israeli' };
  const clipLookup = { clips: { [c.past['1s']]: { 'f|israeli': clip } } };
  const audio = { status: () => ({ source: 'file', path: clip.path, id: clip.id, voice: 'f', tradition: 'israeli' }), play: async () => ({ source: 'file' }), stop() {} };
  const root = new N('main');
  const un = V.mount(root, { store: memStore(), rootsData: data, conjugations: CONJ, query: { verb: v.id }, audio, clipLookup, settings: { get: (k) => (k === 'voice' ? 'f' : k === 'congregation' ? 'israeli' : undefined) } });
  await tick(80);
  const full = root.all((n) => n.attrs && n.attrs['data-full-table'] === id)[0];
  assert.ok(full, 'full table drawn');
  const tenses = full.all((n) => n.tag === 'table').map((n) => n.attrs['data-tense']);
  assert.deepEqual(tenses, ['present', 'past', 'future', 'imperative', 'infinitive']);
  assert.equal(full.all((n) => n.tag === 'tr').length, 25);
  assert.match(full.textContent, /not yet checked by a Hebrew teacher/);
  assert.match(full.textContent, /Sound: 1 of 25 forms have a clip so far/);
  assert.equal(full.all((n) => n.tag === 'button' && /^Listen/.test(n.attrs['aria-label'] || '')).length, 1);
  assert.doesNotMatch(full.textContent, /No clip for this form/);
  // the short table's "the app does not make them up" note is gone for this verb
  assert.doesNotMatch(root.textContent, /Only one form per tense is in the data/);
  // the shortcut row lists every core verb
  const core = root.all((n) => n.attrs && n.attrs['data-core-verbs'] === '1')[0];
  assert.equal(core.all((n) => n.tag === 'button').length, CONJ.count);
  un?.();
});
