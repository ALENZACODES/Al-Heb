// The shared game shell on a phone (28 Nov 2026): Start is right under the title, and a round shows the board, not the introduction.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('the shell puts a Start button before the picture, the blurb and How to play', () => {
  const js = read('src/games/arcade.js');
  const card = js.slice(js.indexOf("const card = h('article'"), js.indexOf('root.replaceChildren(card)'));
  const at = (s) => card.indexOf(s);
  assert.ok(at("class: 'arc-quick'") > at('titleEl') && at("class: 'arc-quick'") < at("art(spec.id, 'env'"), 'Start sits between the title and the picture');
  assert.ok(at("class: 'arc-quick'") < at('howTo, levelBar'));
  assert.match(js, /const startBtn = h\('button', \{ type: 'button', class: 'btn arc-start', onclick: pressStart \}/, 'both Start buttons run the same handler');
  assert.match(js, /class: 'btn arc-start arc-start-top', onclick: pressStart/);
});

test('a round marks the card as playing and brings the score into view; the end of a round undoes it', () => {
  const js = read('src/games/arcade.js');
  const restart = js.slice(js.indexOf('function restart()'), js.indexOf('function onKey'));
  const finish = js.slice(js.indexOf('finish({ reason'), js.indexOf('destroy() {'));
  assert.match(restart, /setPlaying\(true\)/);
  assert.match(finish, /setPlaying\(false\)/);
  assert.match(js, /card\.classList\?\.toggle\('is-playing', !!on\)/);
  assert.match(js, /scrollIntoView\?\.\(\{ block: on \? 'start' : 'nearest' \}\)/);
});

test('on a phone the introduction is hidden during a round, and the top Start never shows while playing', () => {
  const css = read('assets/css/arcade.css');
  assert.match(css, /\.arcade\.is-playing \.arc-quick \{ display: none !important; \}/);
  const phone = css.slice(css.indexOf('@media (max-width: 760px)'));
  for (const part of ['.arc-env', '.arc-blurb', '.arc-howto', '.arc-levels', '.arc-daily']) assert.ok(phone.includes(`.arcade.is-playing > ${part}`) || phone.includes(`.arcade.is-playing ${part}`), part);
  // the page keeps 4.5rem clear for the sticky header itself (html scroll-padding), so the score needs only a small margin of its own
  assert.match(css, /\.arc-hud \{ scroll-margin-top: 1rem; \}/, 'the score is not hidden under the page header after the scroll');
  assert.match(readFileSync(new URL('../assets/css/polish.css', import.meta.url), 'utf8'), /html \{ scroll-padding-block-start: 4\.5rem; \}/);
});

test('Hanukkah party games offer one tap past the rules to Start', () => {
  const js = read('src/games/hanukkah-shell.js');
  assert.match(js, /class: 'hk-skip'/);
  assert.match(js, /Skip the rules: go to Start/);
});

test('older games: a Start press brings the board up, and only when it is off screen', async () => {
  const { boardFor, installBoardIntoView } = await import('../src/games/board-into-view.js');
  const board = { scrolled: 0, top: 900, getBoundingClientRect() { return { top: this.top }; }, scrollIntoView() { this.scrolled += 1; } };
  const card = (cls) => ({ classList: { contains: (c) => cls.includes(c) }, querySelector: (s) => (s === '.game-board' ? board : null) });
  const btn = (text, c) => ({ textContent: text, closest: (s) => (s === '.game-card' ? c : s.startsWith('button') ? btn(text, c) : null) });
  assert.equal(boardFor(btn('Start', card(['game-card']))), board);
  assert.equal(boardFor(btn('Start level 1', card(['game-card', 'arcade']))), null, 'the arcade shell handles its own');
  assert.equal(boardFor(btn('Listen', card(['game-card']))), null, 'only Start-like buttons');
  let handler = null; const frames = [];
  const doc = { addEventListener: (t, f) => { handler = f; }, removeEventListener() {} };
  const win = { innerHeight: 800, requestAnimationFrame: (f) => frames.push(f) };
  installBoardIntoView({ doc, win });
  handler({ target: btn('Start', card(['game-card'])) }); frames.splice(0).forEach((f) => f());
  assert.equal(board.scrolled, 1, 'off screen: brought up');
  board.top = 200; handler({ target: btn('Start', card(['game-card'])) }); frames.splice(0).forEach((f) => f());
  assert.equal(board.scrolled, 1, 'already on screen: the page stays where it is');
});
