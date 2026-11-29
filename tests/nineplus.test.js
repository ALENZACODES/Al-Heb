// Phone play mode for games, the lesson "go on from where I stopped" note, and first-session wording that matches what comes next
// (28 Nov 2026 sweeps: 186 games at phone width, the first three days walked as a new learner).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sectionAt, worthOffering, keepPlace } from '../src/curriculum/lesson-place.js';
import { sanitizeResume, setResume, getResume } from '../src/curriculum/chunks.js';

const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('lesson place: the section in view is the last heading at or above the line', () => {
  const heads = [{ id: 'l-goals', top: -900 }, { id: 'l-letters', top: -300 }, { id: 'l-words', top: 120 }, { id: 'l-check', top: 700 }];
  assert.equal(sectionAt(heads), 'l-words'); assert.equal(sectionAt(heads, 100), 'l-letters'); assert.equal(sectionAt([{ id: 'a', top: 400 }]), '');
  assert.equal(worthOffering(['a', 'b', 'c', 'd'], 'c'), true);
  assert.equal(worthOffering(['a', 'b', 'c'], 'b'), false, 'the first two sections are the top of the page: nothing to offer');
  assert.equal(worthOffering(['a', 'b', 'c'], 'gone'), false); assert.equal(worthOffering(['a', 'b', 'c'], ''), false);
});

test('lesson place: the section is kept in the lesson\'s resume record beside the quick-check answers', () => {
  let all = setResume({}, 'r02', { results: { q1: true } }, 1000);
  all = setResume(all, 'r02', { sec: 'l-words' }, 2000);
  assert.deepEqual(sanitizeResume(all).r02, { chunk: 0, results: { q1: true }, at: 2000, sec: 'l-words' });
  assert.equal(getResume(all, 'r02').results.q1, true);
  assert.equal('sec' in sanitizeResume({ r03: { chunk: 1, results: {}, at: 5 } }).r03, false, 'a record without a section stays as it was');
  assert.equal('sec' in sanitizeResume({ r03: { sec: 42 } }).r03, false);
});

test('lesson place: a note under the title offers the saved section, and scrolling saves the section in view', () => {
  const mk = (id, top) => ({ id, textContent: id.toUpperCase(), top, attrs: {}, getBoundingClientRect() { return { top: this.top }; }, setAttribute(k, v) { this.attrs[k] = v; }, scrollIntoView() { this.scrolled = true; }, focus() { this.focused = true; } });
  const heads = [mk('a', -800), mk('b', -500), mk('c', -100), mk('d', 600)];
  const wrap = { querySelectorAll: () => heads };
  let banner = null; const h1 = { after(n) { banner = n; } };
  const make = (tag, attrs, ...kids) => ({ tag, attrs, kids, remove() { this.removed = true; } });
  const saved = []; let onScroll = null, timer = null;
  const win = { addEventListener: (t, f) => { if (t === 'scroll') onScroll = f; }, removeEventListener() {}, setTimeout: (f) => { timer = f; return 1; }, clearTimeout() {} };
  const off = keepPlace(wrap, h1, { savedId: 'c', save: (id) => saved.push(id), make, win });
  assert.ok(banner, 'the note is shown'); assert.equal(banner.attrs.class, 'alef-resume');
  const btn = banner.kids.find((k) => k && k.tag === 'button'); assert.match(btn.kids[0], /Go on from “C”/);
  btn.attrs.onclick(); assert.equal(heads[2].scrolled, true); assert.equal(heads[2].focused, true); assert.equal(banner.removed, true);
  heads[3].top = 90; onScroll(); timer(); assert.deepEqual(saved, ['d'], 'moving into another section saves it');
  onScroll(); timer(); assert.deepEqual(saved, ['d'], 'the same section is not saved twice');
  off();
});

test('first session: when lesson 1 was not credited, the ending and the Learn page say the full lesson comes next', () => {
  const data = JSON.parse(src('data/firstday/onramp.json'));
  assert.match(data.done.bodyRepeat, /the next step is the full lesson on these same two letters/);
  assert.doesNotMatch(data.done.bodyRepeat, /The next lesson adds one more letter/);
  const v = src('src/firstday/firstday.view.js');
  assert.match(v, /const repeat = !practice && !!\(nextLesson && lesson && nextLesson\.id === lesson\.id\);/);
  assert.match(v, /\(repeat && d\.bodyRepeat\) \|\| d\.body/);
  const learn = src('src/curriculum/learn.view.js');
  assert.match(learn, /"Start the full first lesson"/); assert.match(learn, /You have met Shin and Bet\./);
});

test('games on a phone: a round hides the introduction, the teachers\' strip and the title, and keeps one line of score', () => {
  const css = src('assets/css/arcade.css');
  assert.match(css, /body:has\(\.arcade\.is-playing\) #alef-companions \{ display: none !important; \}/);
  assert.match(css, /\.arcade\.is-playing > \.arc-hud \.arc-hud-best, \.arcade\.is-playing > \.arc-hud \.arc-hud-best \+ \.arc-sep \{ display: none; \}/);
  assert.match(css, /\.arcade\.is-playing > h1, \.arcade\.is-playing > h2 \{ position: absolute;/);
  assert.match(css, /\.arc-hud \{ scroll-margin-top: 1rem; \}/, 'the page already keeps room for the sticky header');
  assert.match(src('src/games/arcade.js'), /const sep = \(\) => h\('span', \{ class: 'arc-sep' \}, ' · '\);/);
  const games = src('assets/css/games.css');
  assert.match(games, /\.game-card \{ overflow: hidden; overflow: clip; \}/, 'a sticky tray inside a game card can follow the screen');
  assert.match(games, /\.game-card:not\(\.arcade\) \.game-env \{ max-block-size: 5\.25rem;/);
  assert.match(games, /\.s60\.is-playing \.s60-intro \{ display: none; \}/);
  assert.match(src('src/games/sprint60.view.js'), /playing\(true\); stop\(\);/);
  assert.match(src('src/games/g5-ui.js'), /\.g5-steps-tray\{position:sticky;/);
  assert.match(src('assets/css/play-art.css'), /@media \(max-width: 480px\) \{ body\[data-route="tg-numerals"\][^}]*min-width: min\(150px, calc\(50% - \.3rem\)\);/);
});
