// Syllable Snake: steer the snake to eat the syllables of a word in order. Each correct bite grows the snake;
// a wrong syllable or a wall ends the run. Classic snake, with the word as the trail you leave behind.
import { mountArcade, makeGrid, randInt } from './arcade.js';
import { allSyllables } from './syllables.js';
import { pickSeeded, reachable } from './arcade.model.js';

export const STORE_KEY = 'games.syllablesnake.v1';

const spec = {
  id: 'syllablesnake', title: 'Syllable Snake', titleHe: 'נָחָשׁ',
  blurb: 'Rimon leads a snake of syllables. Steer it to eat the word\'s syllables in order; every bite makes the snake longer. A wall, your own tail or the wrong syllable costs a life.',
  howTo: ['The target word is shown at the top, syllable by syllable; the next one to eat is underlined.', 'The snake moves one square each time you press an arrow key, W A S D or the pad, or tap the side of the board. It waits for you.', 'Eat the next syllable in the word. Others are decoys.', 'Each level has longer words, more of them, and more decoys.'],
  levels: [
    { name: '2 syllables, 4 words', size: 9, syl: 2, speed: 850, words: 4, decoys: 2 },
    { name: '2 syllables, 5 words', size: 9, syl: 2, speed: 720, words: 5, decoys: 3 },
    { name: '3 syllables', size: 11, syl: 3, speed: 640, words: 5, decoys: 3 },
    { name: '3 syllables, more decoys', size: 11, syl: 3, speed: 560, words: 6, decoys: 5 },
    { name: '4 syllables', size: 13, syl: 4, speed: 480, words: 6, decoys: 5 },
  ],
  par: (l, cfg) => cfg.words * cfg.syl * 10,
  seconds: (l, cfg) => 120,
  needsWords: false, needsLetters: false,
};

function setup(A) {
  const cfg = A.cfg, rnd = A.rnd, n = cfg.size;
  const cards = allSyllables();
  // The snake waits for the first press; it used to set off by itself and reach a wall before the learner had looked.
  const centre = [Math.floor(n / 2), Math.floor(n / 2)];
  // The snake starts three squares long, facing right, so there is a body to see from the first moment (review 5: with only a head
  // on the board it read as "the body never renders"). The board is right to left: column +1 is one square to the left.
  const fresh = () => [centre, [centre[0], centre[1] + 1], [centre[0], centre[1] + 2]];
  let snake = fresh(), dir = 'right', restarting = false;
  let word = [], idx = 0, wordsDone = 0, food = new Map();
  const prompt = A.h('p', { class: 'arc-prompt' });
  const { el, cells } = makeGrid(n, n, { label: 'Snake board', cellClass: 'arc-snake-cell' });
  el.setAttribute('style', `--snake-size:${n};grid-template-columns:repeat(${n}, minmax(0, 1fr))`);
  A.board.replaceChildren(prompt, el);
  const free = () => { const out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!snake.some(([a, b]) => a === r && b === c) && !food.has(`${r},${c}`)) out.push([r, c]); return out; };
  const openBoard = Array.from({ length: n }, () => Array(n).fill(0));
  const spawnNext = () => {
    const blocked = new Set([...food.keys(), ...snake.slice(1).map((segment) => segment.join(','))]);
    const seen = reachable(openBoard, snake[0], blocked);
    const available = free();
    let spots = available.filter((square) => seen.has(square.join(',')));
    if (!spots.length) {
      // If a decoy closes the only exit, put the next syllable in its place.
      const [hr, hc] = snake[0];
      const exits = [[hr - 1, hc], [hr + 1, hc], [hr, hc - 1], [hr, hc + 1]];
      spots = exits.filter((square) => food.has(square.join(',')));
      if (!spots.length) spots = available;
    }
    const [r, c] = spots[randInt(rnd, spots.length)];
    food.set(`${r},${c}`, { s: word[idx], i: idx });
  };
  const newWord = () => {
    word = pickSeeded(cards, cfg.syl, rnd);
    idx = 0;
    food.clear();
    const decoys = pickSeeded(cards.filter((s) => !word.some((w) => w.he === s.he)), cfg.decoys, rnd);
    const spots = pickSeeded(free(), decoys.length, rnd);
    decoys.forEach((s, i) => food.set(spots[i].join(','), { s, i: -1 }));
    spawnNext();
    showPrompt();
  };
  const showPrompt = () => {
    const spans = word.map((s, i) => A.h('span', { style: i === idx ? 'font-weight:700;text-decoration:underline' : i < idx ? 'opacity:.5' : '', lang: 'he', dir: 'rtl' }, s.he + ' '));
    prompt.replaceChildren('Eat: ', ...spans, ' (' + word.map((s) => s.tr).join('-') + ')');
  };
  const draw = () => {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const cell = cells[r][c]; cell.className = 'arc-cell arc-snake-cell'; const f = food.get(`${r},${c}`); cell.textContent = f ? f.s.he : ''; }
    // Each segment is drawn from the painted pieces, turned to fit (review 4: only the head showed, so the body could not be
    // seen). The board is right to left, so a step to column +1 goes visually left.
    const vis = ([r1, c1], [r2, c2]) => (r2 < r1 ? 'up' : r2 > r1 ? 'down' : c2 > c1 ? 'left' : 'right');
    const ROT = { up: -90, down: 90, left: 180, right: 0 };
    const CORNER = { 'left|up': 0, 'right|up': 90, 'down|right': 180, 'down|left': 270 };
    snake.forEach(([r, c], i) => {
      const cell = cells[r][c]; cell.style?.removeProperty?.('--rot'); cell.style?.removeProperty?.('--flip');
      if (i > 0 && i <= idx && word[idx - i]) cell.textContent = word[idx - i].he; // the syllables eaten so far ride behind the head, newest first
      if (i === 0) {
        cell.classList.add('is-head');
        const toward = snake[1] ? vis(snake[1], snake[0]) : (dir || 'right');
        if (toward === 'left') cell.style?.setProperty?.('--flip', '-1'); else cell.style?.setProperty?.('--rot', `${ROT[toward]}deg`);
        return;
      }
      const prev = vis(snake[i], snake[i - 1]);
      if (i === snake.length - 1) { cell.classList.add('is-snake', 'is-tail'); cell.style?.setProperty?.('--rot', `${({ right: 0, down: 90, left: 180, up: 270 })[prev]}deg`); return; }
      const next = vis(snake[i], snake[i + 1]);
      if ((prev === 'up' || prev === 'down') === (next === 'up' || next === 'down')) { cell.classList.add('is-snake'); cell.style?.setProperty?.('--rot', prev === 'up' || prev === 'down' ? '90deg' : '0deg'); return; }
      cell.classList.add('is-snake', 'is-turn'); cell.style?.setProperty?.('--rot', `${CORNER[[prev, next].sort().join('|')]}deg`);
    });
  };
  const step = (direction) => {
    dir = direction;
    const [hr, hc] = snake[0];
    const [dr, dc] = { up: [-1, 0], down: [1, 0], left: [0, 1], right: [0, -1] }[dir]; // board is rtl: visual left is +c
    const r = hr + dr, c = hc + dc;
    // A wall or the tail costs one life and the snake starts again from the middle (it used to end the run with lives left).
    if (r < 0 || c < 0 || r >= n || c >= n || snake.some(([a, b]) => a === r && b === c)) {
      snake = fresh(); dir = 'right'; restarting = true;
      // Keep the head, initial body, and every possible first step clear on restart.
      const safe = ([r, c]) => Math.abs(r - centre[0]) + Math.abs(c - centre[1]) <= 2;
      for (const [key, fruit] of [...food]) {
        if (!safe(key.split(',').map(Number))) continue;
        food.delete(key);
        const spots = free().filter((spot) => !safe(spot));
        food.set(spots[randInt(rnd, spots.length)].join(','), fruit);
      }
      A.sfx('error');
      if (A.miss()) { draw(); return; }
      A.announce('The snake hit something and lost a life. It is back in the middle: press a direction to go again.'); draw(); return;
    }
    const f = food.get(`${r},${c}`);
    snake.unshift([r, c]);
    if (f) {
      food.delete(`${r},${c}`);
      if (f.i === idx || f.s.he === word[idx]?.he) { idx++; A.addScore(10); A.sfx('collect'); A.announce(`${f.s.tr}.`); if (idx >= word.length) { wordsDone++; A.addScore(15); A.announce(`Word done: ${word.map((s) => s.tr).join('')}.`); if (wordsDone >= cfg.words) { draw(); A.finish({ won: true }); return; } newWord(); } else { spawnNext(); showPrompt(); } }
      else { A.addScore(-5); A.sfx('miss'); snake.pop(); if (A.miss()) { draw(); return; } A.announce(`${f.s.tr} is not next. Next is ${word[idx]?.tr}.`); }
    } else snake.pop();
    draw();
  };
  const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
  // One square per press, for everyone (review 5). On a clock the snake reached a wall while the learner was still reading the
  // syllables, went back to the middle, and seemed to ignore the keys.
  A.dpad((d) => {
    if (Date.now() < A.readyAt) return; // not during the get-ready count
    if (restarting) {
      // Face the chosen way, with the body behind the head, even for a 180-degree restart.
      const [r, c] = centre;
      const [dr, dc] = { up: [1, 0], down: [-1, 0], left: [0, -1], right: [0, 1] }[d];
      snake = [centre, [r + dr, c + dc], [r + 2 * dr, c + 2 * dc]];
      dir = d;
      restarting = false;
      A.announce('Back in play.');
    }
    if (opposite[d] === dir) { A.announce('The snake cannot turn back on itself. Try another direction.'); return; }
    step(d);
  });
  A.setLives(A.level === 1 ? 4 : 3);
  newWord(); draw();
  A.announce('The snake waits for you: it moves one square each time you press a direction.');
}

export const mount = mountArcade(spec, setup);
