// 29 Nov 2026: the first level is single letters only, and Word Finder starts with its shortest words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCADE_GAMES, HANUKKAH_GAMES } from '../src/games/arcade.catalog.js';
import { LEVEL_BY_GAME } from '../src/games/games.view.js';
import { nextRound, LEVEL_DESCRIPTIONS } from '../src/games/wordfinder.model.js';

const WORD_GAMES = ['fallingletters', 'finalfive', 'hanukkah-count', 'hanukkah-pairs', 'wordfinder'];

test('no game that asks the learner to read a word sits on level 1', () => {
  for (const g of [...ARCADE_GAMES, ...HANUKKAH_GAMES]) if (WORD_GAMES.includes(g.id)) assert.ok(g.level >= 2, g.id);
  for (const id of WORD_GAMES) if (id in LEVEL_BY_GAME) assert.ok(LEVEL_BY_GAME[id] >= 2, id);
  assert.match(LEVEL_DESCRIPTIONS[0], /single letters/);
  assert.match(LEVEL_DESCRIPTIONS[1], /two and three letters/);
});

test('Word Finder: a new learner meets two-letter words first, then three, then longer', () => {
  const he = ['אבגד', 'אב', 'אבגדה', 'אבג', 'אג', 'אבד'];
  const words = he.map((h, i) => ({ id: 'w' + i, he: h, theme: 't' }));
  const round = nextRound(words, {}, 'all', 6);
  const len = round.map((w) => w.he.length);
  assert.deepEqual(len, [...len].sort((a, b) => a - b));
  assert.equal(len[0], 2);
});
