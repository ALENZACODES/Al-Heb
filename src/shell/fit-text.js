// Game tiles, bubbles and buttons have a fixed size, and some words are long.
// When a word does not fit inside its tile, its text is made smaller (in steps,
// down to 60% of its size) until it fits; it is never cut off. Only boxes inside
// a game board are touched, and only while their text spills out.
const BOARD = '.arc-board, .game-board';
const BOX = 'button, .arc-cell, .arc-card, .arc-tile, .arc-bin, .game-choice, .game-tile, .game-card';
const STEPS = [0.9, 0.8, 0.7, 0.6];

/** True when the text inside `el` is wider or taller than the box itself. */
export function spills(el) {
  return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
}

/** Shrink one box's text until it fits. Returns the scale used (1 = untouched). */
export function fitBox(el) {
  if (!el || !el.isConnected || !el.clientWidth) return 1;
  if (el.dataset.fitScale) { el.style.fontSize = ''; delete el.dataset.fitScale; }
  if (!spills(el)) return 1;
  const base = parseFloat(getComputedStyle(el).fontSize) || 16;
  for (const s of STEPS) {
    el.style.fontSize = `${(base * s).toFixed(1)}px`;
    el.dataset.fitScale = String(s);
    if (!spills(el)) return s;
  }
  return STEPS[STEPS.length - 1];
}

export function fitAll(root = document) {
  for (const board of root.querySelectorAll(BOARD)) for (const el of board.querySelectorAll(BOX)) fitBox(el);
}

export function watchFit(root = document.body) {
  if (typeof MutationObserver === 'undefined' || typeof requestAnimationFrame === 'undefined' || !root) return () => {};
  let queued = false;
  const run = () => { queued = false; try { fitAll(document); } catch { /* a layout read must never break a game */ } };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  const mo = new MutationObserver(queue);
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', queue);
  queue();
  return () => { mo.disconnect(); removeEventListener('resize', queue); };
}
