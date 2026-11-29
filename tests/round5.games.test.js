// Review 5 (28 Nov 2026), the three games it named: Letter Chomp, Syllable Snake and Mini Crossword.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMaze, buildCrossword, bareLetters, reachable, safeDecoySpots, pickSeeded } from '../src/games/arcade.model.js';

const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

test('Letter Chomp: a look-alike never walls a target in, on any maze', () => {
  let withDecoys = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = lcg(seed), size = [9, 11, 13][seed % 3];
    const maze = buildMaze(size, rnd), open = [];
    for (let r = 0; r < maze.length; r++) for (let c = 0; c < maze.length; c++) if (!maze[r][c] && !(r === 1 && c === 1)) open.push([r, c]);
    const shuffled = pickSeeded(open, open.length, rnd), targets = shuffled.slice(0, 6);
    const decoys = safeDecoySpots(maze, [1, 1], targets, shuffled.slice(6), 6);
    const seen = reachable(maze, [1, 1], new Set(decoys.map(([r, c]) => `${r},${c}`)));
    for (const [r, c] of targets) assert.ok(seen.has(`${r},${c}`), `seed ${seed}: target ${r},${c} can be reached without eating a look-alike`);
    if (decoys.length) withDecoys++;
    for (const [r, c] of decoys) assert.ok(!targets.some(([a, b]) => a === r && b === c));
  }
  assert.ok(withDecoys >= 190, `${withDecoys} of 200 mazes still have look-alikes to avoid`);
});

test('reachable stops at walls and at blocked squares', () => {
  const maze = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 1, 1, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]];
  assert.equal(reachable(maze, [1, 1]).size, 7);
  assert.deepEqual([...reachable(maze, [1, 1], new Set(['1,3']))].sort(), ['1,1', '1,2']);
});

test('Letter Chomp and Syllable Snake move one square per press and wait for the player', () => {
  const chomp = src('src/games/letterchomp.view.js'), snake = src('src/games/syllablesnake.view.js');
  for (const [name, s] of [['chomp', chomp], ['snake', snake]]) {
    assert.doesNotMatch(s, /A\.loop\(/, `${name}: nothing moves on a clock`);
    assert.match(s, /Date\.now\(\) < A\.readyAt/, `${name}: presses during the get-ready count are ignored`);
  }
  assert.match(chomp, /safeDecoySpots\(maze, \[1, 1\], targetSpots/);
  assert.match(chomp, /className = 'arc-cell is-player'/, 'Rimon is alone in his square');
  assert.match(snake, /const fresh = \(\) => \[centre, \[centre\[0\], centre\[1\] \+ 1\], \[centre\[0\], centre\[1\] \+ 2\]\]/, 'the snake starts with a body');
  assert.match(snake, /f\.s\.he === word\[idx\]\?\.he/, 'the right-looking syllable always counts');
});

test('pad, keys and board taps share one gate, and W A S D works with Caps Lock on', () => {
  const a = src('src/games/arcade.js');
  assert.match(a, /const onDir = \(d\) => \{ if \(!alive \|\| !startedAt \|\| paused\) return; rawDir\(d\); \};/);
  assert.match(a, /map\[e\.key\.toLowerCase\(\)\]/);
});

test('the in-game best is the game\'s best everywhere, so it cannot fall or disagree with the Library', () => {
  const a = src('src/games/arcade.js');
  assert.match(a, /ctx\?\.store\?\.get\?\.\(SCORES_KEY\)\?\.\[spec\.id\]\?\.best/);
  assert.match(a, /overall = Math\.max\(overall, Number\(lv\?\.best\) \|\| 0\)/);
  assert.doesNotMatch(a, /Best L\$\{level\}/);
});

test('Mini Crossword: crossings agree, and an across word runs leftwards from its first square in a left-to-right grid', () => {
  const words = ['טוב', 'בסדר', 'שלום', 'בית', 'ספר', 'מים', 'לחם', 'תודה', 'דבר', 'רב', 'אור', 'ראש', 'שבת', 'תורה', 'הר', 'יד', 'דג', 'גן', 'נר', 'רגל'].map((he) => ({ he, en: he }));
  for (let seed = 1; seed <= 150; seed++) {
    const rnd = lcg(seed), cw = buildCrossword(pickSeeded(words, words.length, rnd), rnd, 6);
    assert.ok(cw.entries.length >= 2, `seed ${seed}`);
    for (const e of cw.entries) {
      const letters = [...bareLetters(e.word.he)];
      letters.forEach((ch, i) => { const k = e.dir === 'down' ? `${e.r + i},${e.c}` : `${e.r},${e.c - i}`; assert.equal(cw.cells.get(k), ch, `seed ${seed}: ${e.word.he} letter ${i} at ${k}`); });
    }
  }
  const v = src('src/games/minicross.view.js');
  assert.match(v, /style: `direction: ltr; grid-template-columns/, 'the grid is laid out left to right, so column minus one is one square to the left');
  assert.match(v, /e\.dir === 'down' \? \[e\.r \+ i, e\.c\] : \[e\.r, e\.c - i\]/);
});

test('the playback bar keeps off game pages, and a game page is marked as one', () => {
  assert.match(src('src/audiolab/nowbar.js'), /if \(onGame\(\)\) \{ bar\.hidden = true; doc\.body\.classList\.remove\('alef-nowbar-on'\); return; \}/);
  assert.match(src('src/app.js'), /if \(\/\\\/games\\\/\/\.test\(route\?\.module \|\| ''\)\) document\.body\.dataset\.gameRoute = '1'; else delete document\.body\.dataset\.gameRoute;/);
});

test('a clip made by the Israeli voice is never captioned as an Ashkenazi or Sephardi voice', async () => {
  const { fileLabel, statusLabel } = await import('../src/shell/audio-labels.js');
  for (const t of ['ashkenazi', 'sephardi']) for (const st of ['tts', 'synthetic-unreviewed', 'synthetic-reviewed']) {
    const l = statusLabel(st, t, 'paid-cloud');
    assert.match(l, /pronunciation, Israeli voice$/, `${st} ${t}: ${l}`); assert.doesNotMatch(l, /^(Ashkenazi|Sephardi) voice/);
  }
  assert.equal(fileLabel('synthetic-unreviewed', 'ashkenazi'), 'Ashkenazi pronunciation, Israeli voice');
  assert.equal(fileLabel('tts', 'israeli'), 'Israeli voice');
});
