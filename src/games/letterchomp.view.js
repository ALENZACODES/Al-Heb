// Letter Chomp: a maze chase. Eat every copy of the target letter; its look-alikes are poison;
// two erasers wander the maze and cost a life on contact. Original take on the maze-chase genre.
import { mountArcade, makeGrid, randInt } from './arcade.js';
import { buildMaze, nextStepToward, pickSeeded, safeDecoySpots } from './arcade.model.js';

export const STORE_KEY = 'games.letterchomp.v1';

const spec = {
  id: 'letterchomp', title: 'Letter Chomp', titleHe: 'אוֹכֵל אוֹתִיּוֹת',
  blurb: 'Guide Rimon through the maze to collect every copy of the target letter. Look-alike letters cost points. Erasers (✕) cost a life if they touch you. Level 1 lets you practise the letters before the erasers arrive.',
  howTo: ['Move one square per press with the arrow keys, W A S D or the pad below, or tap the maze on the side you want to go.', 'Take your time: the erasers step only when Rimon steps.', 'Eat only the target letter. A look-alike costs points, and from level 2 it also costs a life.', 'You start with three lives. If an eraser reaches Rimon, you lose one.', 'Clear every target letter to finish the level.'],
  levels: [
    { name: 'Aleph to He', size: 9, targets: 4, decoys: 2, erasers: 0, speed: 1000, letters: ['alef', 'bet', 'gimel', 'dalet', 'he'] },
    { name: 'Vav to Yod', size: 9, targets: 6, decoys: 4, erasers: 1, speed: 880, eraserEvery: 2, chase: 0.55, letters: ['vav', 'zayin', 'chet', 'tet', 'yod'] },
    { name: 'Kaf to Ayin', size: 11, targets: 7, decoys: 5, erasers: 2, speed: 780, letters: ['kaf', 'lamed', 'mem', 'nun', 'samekh', 'ayin'] },
    { name: 'Pe to Tav', size: 11, targets: 8, decoys: 6, erasers: 2, speed: 680, letters: ['pe', 'tsadi', 'qof', 'resh', 'shin', 'tav'] },
    { name: 'Finals too', size: 13, targets: 9, decoys: 7, erasers: 3, speed: 600, letters: null },
  ],
  par: (l, cfg) => cfg.targets * 10,
  seconds: (l, cfg) => 90 + l * 15,
  needsWords: false,
};

function setup(A) {
  const cfg = A.cfg, rnd = A.rnd;
  const pool = cfg.letters ? A.letters.filter((x) => cfg.letters.includes(x.id)) : A.letters;
  if (!pool.length) { A.announce('Letter data did not load.'); return; }
  const target = pool[randInt(rnd, pool.length)];
  const decoyPool = A.letters.filter((x) => x.id !== target.id && (target.confusableWith.includes(x.id) || x.confusableWith.includes(target.id)));
  const decoys = decoyPool.length ? decoyPool : A.letters.filter((x) => x.id !== target.id);
  const maze = buildMaze(cfg.size, rnd);
  const n = maze.length;
  const open = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!maze[r][c] && !(r === 1 && c === 1)) open.push([r, c]);
  // Erasers start in the far half of the maze: one used to spawn beside Rimon and took all three lives before the learner
  // could move (27 Nov 2026 review). Letters may be anywhere.
  const far = open.filter(([r, c]) => Math.abs(r - 1) + Math.abs(c - 1) >= n - 1);
  const eraserSpots = pickSeeded(far.length >= cfg.erasers ? far : open, cfg.erasers, rnd);
  const taken = new Set(eraserSpots.map(([r, c]) => `${r},${c}`));
  // Targets first; then look-alikes only on squares that leave every target reachable without eating one. The maze is a set of
  // corridors, and a look-alike dropped in a corridor used to wall a target in: the level could not be cleared without poison.
  const shuffled = pickSeeded(open.filter(([r, c]) => !taken.has(`${r},${c}`)), open.length, rnd);
  const targetSpots = shuffled.slice(0, cfg.targets);
  const decoySpots = safeDecoySpots(maze, [1, 1], targetSpots, shuffled.slice(cfg.targets), cfg.decoys);
  const items = new Map();
  targetSpots.forEach(([r, c]) => items.set(`${r},${c}`, { kind: 'target', letter: target }));
  decoySpots.forEach(([r, c]) => items.set(`${r},${c}`, { kind: 'decoy', letter: decoys[randInt(rnd, decoys.length)] }));
  const erasers = eraserSpots.map(([r, c]) => ({ r, c, home: [r, c] }));
  let player = { r: 1, c: 1 }, remaining = targetSpots.length, dir = null, tick = 0, grace = 0;
  A.setLives(3);
  const { el, cells } = makeGrid(n, n, { label: 'Maze' });
  const head = A.h('p', { class: 'arc-prompt' }, 'Eat every ', A.heSpan(target.he, 'he arc-glyph'), ` (${target.name}). Poison: look-alikes.`);
  A.board.replaceChildren(head, el);
  A.sayLetter(target);
  const draw = () => {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const cell = cells[r][c];
      cell.className = 'arc-cell' + (maze[r][c] ? ' is-wall' : '');
      const it = items.get(`${r},${c}`);
      cell.textContent = it ? it.letter.he : '';
      if (it?.kind === 'target') cell.classList.add('is-target');
    }
    for (const e of erasers) { cells[e.r][e.c].classList.add('is-chaser'); cells[e.r][e.c].textContent = '✕'; }
    // Rimon is drawn last and alone in his square: an eraser's mark there would hide him.
    cells[player.r][player.c].className = 'arc-cell is-player'; cells[player.r][player.c].replaceChildren(A.cast('rimon-face', 'Rimon', 'arc-sprite-inline'), '●');
  };
  const move = (d) => {
    if (!d) return;
    const [dr, dc] = { up: [-1, 0], down: [1, 0], left: [0, 1], right: [0, -1] }[d]; // the board is right to left: visual left is +c
    const rr = player.r + dr, cc = player.c + dc;
    if (rr < 0 || cc < 0 || rr >= n || cc >= n || maze[rr][cc]) { dir = null; return; }
    player = { r: rr, c: cc };
    const key = `${rr},${cc}`;
    const it = items.get(key);
    if (it) {
      items.delete(key);
      if (it.kind === 'target') { remaining--; A.addScore(10); A.sfx('collect'); A.announce(`${target.name}! ${remaining} left.`); }
      else { A.addScore(-5); A.sfx('miss'); A.announce(`Poison: that was ${it.letter.name}, a look-alike of ${target.name}.`); if (A.level === 1) A.slip(); else if (A.miss()) return; }
    }
    if (remaining === 0) { draw(); A.finish({ won: true }); return; }
  };
  let lastSaid = '';
  const caught = () => erasers.some((e) => e.r === player.r && e.c === player.c);
  /** An eraser has Rimon: a life goes, everyone returns to their corners. True when that ended the round. */
  const onCatch = () => {
    A.sfx('error'); lastSaid = 'caught'; A.announce('An eraser caught Rimon. He is back at the start, top right.');
    player = { r: 1, c: 1 }; dir = null; grace = 2; for (const x of erasers) { x.r = x.home[0]; x.c = x.home[1]; }
    return A.miss();
  };
  // One turn: Rimon has just stepped (move), now the erasers answer. Walking into an eraser counts as a catch too.
  const step = () => {
    tick++;
    if (caught()) { onCatch(); draw(); return; }
    if (grace > 0) { grace--; draw(); return; }
    if (tick % (cfg.eraserEvery || 1)) { draw(); return; }
    for (const e of erasers) {
      const nxt = rnd() < (cfg.chase ?? 0.7) ? nextStepToward(maze, [e.r, e.c], [player.r, player.c]) : null;
      if (nxt) { e.r = nxt[0]; e.c = nxt[1]; }
      else {
        const opts = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => [e.r + a, e.c + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !maze[a][b]);
        if (opts.length) { const [a, b] = opts[randInt(rnd, opts.length)]; e.r = a; e.c = b; }
      }
      if (caught()) { onCatch(); break; }
    }
    draw();
  };
  // Turn by turn (review 5): the erasers take a step only when Rimon does, so he is always where the player left him. They used to
  // move on a clock; a player who paused to read the board was caught and sent back to the start, and it looked as if Rimon
  // never moved at all.
  A.dpad((d) => {
    if (Date.now() < A.readyAt) return; // not during the get-ready count
    const from = `${player.r},${player.c}`;
    dir = d; move(d); dir = null;
    // A press against a wall still passes the turn, so a cornered Rimon is never stuck waiting for an eraser that cannot move.
    const bumped = `${player.r},${player.c}` === from;
    lastSaid = ''; step();
    if (bumped && !/caught/i.test(lastSaid)) A.announce('A wall is in the way. Try another direction.');
  });
  draw();
  A.announce(A.level === 1 ? 'Find the matching letters. No erasers on this level.' : 'Your move: the erasers step only when Rimon steps.');
}

export const mount = mountArcade(spec, setup);
