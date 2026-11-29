import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { N, memStore, tick } from './torahread.fakedom.js';
import { matchRoute } from '../src/shell/router.js';
import { GAMES, LEVEL_BY_GAME, STARTER_ORDER } from '../src/games/games.view.js';
import { TG_GAMES } from '../src/games/tg-catalog.js';
import { assertWordBank, recordFound, nextRound, choiceWords, STORE_KEY } from '../src/games/wordfinder.model.js';
import { mount } from '../src/games/wordfinder.view.js';

const bankData = JSON.parse(readFileSync(new URL('../data/games/firstwords.json', import.meta.url), 'utf8'));
const indexData = JSON.parse(readFileSync(new URL('../data/vocab/index.json', import.meta.url), 'utf8'));
const bank = assertWordBank(bankData);
// New words come shortest first (two letters, then three, then longer); ties keep the bank's order.
const letterCount = (w) => (w.he.match(/[\u05D0-\u05EA]/g) || []).length;
const shortFirst = (list) => list.map((w, i) => [w, i]).sort((a, b) => letterCount(a[0]) - letterCount(b[0]) || a[1] - b[1]).map(([w]) => w);
const ordered = shortFirst(bank.slice(0, 24)); // the 'first words' pool

test('Word Finder: 240 distinct sourced pointed Hebrew words, first 24 truly easy', () => {
  assert.equal(bank.length, 240);
  assert.equal(new Set(bank.map((w) => w.id)).size, 240);
  assert.equal(new Set(bank.map((w) => w.he)).size, 240);
  assert.ok(bankData.status.includes('native-educator review'));
  const sourceById = new Map(indexData.rows.map((row) => [row[0], row]));
  for (const w of bank) {
    const src = sourceById.get(w.id);
    assert.ok(src, 'word id exists in source: ' + w.id);
    assert.equal(w.he, src[1], 'copied pointed Hebrew: ' + w.id);
    assert.equal(w.translit, src[11], 'copied pronunciation guide: ' + w.id);
    assert.match(w.he, /[\u05B0-\u05C7]/u);
    assert.ok(w.en.length && w.use.length && w.theme.length);
  }
  assert.deepEqual(bank.slice(0, 5).map((w) => w.en),
    ['hello / peace', 'yes', 'no / not', 'thank you', 'please / you\'re welcome']);
});

test('Word Finder: five new words per gentle round, then review without resetting all progress', () => {
  let progress = { found: [] };
  const first = nextRound(bank, progress);
  assert.equal(first.length, 5);
  assert.deepEqual(first.map((w) => w.id), ordered.slice(0, 5).map((w) => w.id));
  assert.ok(first.every((w) => letterCount(w) <= 3), 'a first round is only two- and three-letter words');
  for (const w of first) progress = recordFound(progress, w.id, bank);
  assert.equal(progress.found.length, 5);
  assert.equal(nextRound(bank, progress)[0].id, ordered[5].id);
  for (let i = 5; i < 24; i++) progress = recordFound(progress, ordered[i].id, bank);
  const review = nextRound(bank, progress, 'first', 5, () => 0);
  assert.equal(review.length, 5);
  assert.ok(review.every((w) => progress.found.includes(w.id)));
  assert.equal(nextRound(bank, progress, 'all')[0].id, shortFirst(bank.slice(24))[0].id);
  assert.equal(nextRound(bank, progress, 'Food & drinks').length, 5);
  const duplicate = recordFound(progress, bank[0].id, bank);
  assert.equal(duplicate.found.length, progress.found.length);
});

test('Word Finder: three distinct choices, only one target and no made-up alternatives', () => {
  const allIds = new Set(bank.map((w) => w.id));
  for (const word of bank) {
    for (const rng of [() => 0, () => .55, () => .999]) {
      const choices = choiceWords(bank, word, 3, rng);
      assert.equal(choices.length, 3);
      assert.equal(new Set(choices.map((w) => w.id)).size, 3);
      assert.equal(choices.filter((w) => w.id === word.id).length, 1);
      assert.ok(choices.every((w) => allIds.has(w.id)));
    }
  }
});

test('Every existing game has a suggested skill level 1–9 without reclassifying as certified', () => {
  assert.equal(GAMES.length, 24);
  assert.equal(Object.keys(LEVEL_BY_GAME).length, 26 + 30 + TG_GAMES.length, 'the 26 originals, the 30 arcade games and the Torah and Hebrew games');
  const beginnerIds = Object.keys(LEVEL_BY_GAME).filter((id) => LEVEL_BY_GAME[id] === 1);
  assert.deepEqual([...STARTER_ORDER].sort(), beginnerIds.sort(), 'every first-level game appears once');
  assert.deepEqual(STARTER_ORDER.slice(0, 3), ['archbuilder', 'lettertwins', 'lookalikes']);
  assert.equal(STARTER_ORDER.at(-1), 'letterchomp', 'the moving maze follows the shape and matching games');
  assert.equal(LEVEL_BY_GAME.wordfinder, 2, 'whole words come after the single-letter games');
  for (const [id] of GAMES) assert.ok(LEVEL_BY_GAME[id] >= 1 && LEVEL_BY_GAME[id] <= 9);
  assert.deepEqual([...new Set(Object.values(LEVEL_BY_GAME))].sort((a, b) => a - b), [1,2,3,4,5,6,7,8,9]);
  const route = matchRoute('#/wordfinder').route;
  assert.equal(route?.title, 'Hebrew Word Finder: Level 2');
  assert.equal(route?.module, '../games/wordfinder.view.js');
  assert.equal(route?.tier, 'v0'); // promoted 2026-11-25 at the owner's order (docs/v0/SCOPE.md)
});

test('Day-0 view loads a lesson, asks a three-card find question, and saves only a found word', async () => {
  const root = new N('div');
  const store = memStore();
  const ctx = {
    store,
    settings: { get: () => false },
    fetchFn: async () => ({ ok: true, json: async () => bankData }),
    audio: { play: async () => ({ source: 'none', reason: 'no-clip' }) },
  };
  const unmount = mount(root, ctx);
  await tick(40);
  assert.ok(root.querySelector('.wf-word-card'), 'first word visible');
  assert.match(root.textContent, /Never heard Hebrew before/);
  assert.equal(store.get(STORE_KEY), undefined, 'no progress granted for merely viewing');
  await root.querySelector('button.wf-next').click();
  const buttons = root.queryAll('button.wf-choice');
  assert.equal(buttons.length, 3);
  const wrong = buttons.find((b) => !b.textContent.includes(ordered[0].he));
  assert.ok(wrong);
  await wrong.click();
  assert.equal(store.get(STORE_KEY), undefined, 'wrong tap is not counted as found');
  const correct = root.queryAll('button.wf-choice').find((b) => b.textContent.includes(ordered[0].he));
  assert.ok(correct);
  await correct.click();
  assert.equal(store.get(STORE_KEY), undefined, 'C-01: a find after a wrong pick is not a clean find, so it is not saved as found');
  assert.match(root.textContent, /You found it/); assert.match(root.textContent, /not count as found yet/);
  await root.querySelector('button.wf-next').click();
  assert.ok(root.querySelector('.wf-word-card'), 'next learn card appears');
  // the next word, picked right on the first try, is a clean find and is saved
  await root.querySelector('button.wf-next').click();
  const right2 = root.queryAll('button.wf-choice').find((b) => b.textContent.includes(ordered[1].he));
  assert.ok(right2); await right2.click();
  assert.deepEqual(store.get(STORE_KEY).found, [ordered[1].id]);
  assert.match(root.textContent, /first try! It counts as found/);
  unmount();
});


test('keyboard focus moves to a usable choice after a miss, then to the answer on a hint', async () => {
  const root = new N('div');
  const store = memStore();
  const unmount = mount(root, {
    store, settings: { get: () => false },
    fetchFn: async () => ({ ok: true, json: async () => bankData }),
    audio: { play: async () => ({ source: 'none', reason: 'no-clip' }) },
  });
  await tick(40);
  await root.querySelector('button.wf-next').click();
  const wrong = root.queryAll('button.wf-choice').find((b) => !b.textContent.includes(ordered[0].he));
  await wrong.click();
  const remaining = root.queryAll('button.wf-choice');
  assert.ok(remaining.some((b) => b.focused && b.attrs.disabled === undefined),
    'after a miss, a usable choice receives keyboard focus');
  assert.equal(store.get(STORE_KEY), undefined, 'a miss grants no progress');
  await root.querySelector('button.wf-show').click();
  const answer = root.querySelector('button.wf-glow');
  assert.ok(answer?.focused, 'after the hint, the highlighted answer receives keyboard focus');
  await answer.click();
  assert.equal(store.get(STORE_KEY), undefined, 'the user must still select the answer, and after a miss it is not a clean find');
  assert.ok(root.querySelector('button.wf-next')?.focused, 'the next action is keyboard-reachable after success');
  unmount();
});
