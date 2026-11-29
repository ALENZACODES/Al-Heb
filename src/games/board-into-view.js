// @ts-check
// Older games (the ones written before the shared arcade shell) keep their own Start button and their own board. On a phone the
// board often sits a screen below Start, so a round began off screen (28 Nov 2026 sweep: Vowel Catcher, Tug-of-War and others).
// One listener for all of them: when a Start-like button is pressed on a game page and the game's board is not on screen, bring
// the board up. The arcade shell does this itself (src/games/arcade.js, setPlaying), so its cards are left alone here.

const START = /^(start|play|begin|new game|new round|deal|go\b|ready)/i;

/** True when a press on `btn` should bring that game's board into view. Exported for the test. @param {any} btn */
export function boardFor(btn) {
  const card = btn?.closest?.('.game-card');
  if (!card || card.classList?.contains('arcade') || card.classList?.contains('hk-card')) return null;
  if (!START.test(String(btn.textContent || '').trim())) return null;
  return card.querySelector?.('.game-board') || null;
}

/** @param {{ doc?: any, win?: any }} [o] @returns {() => void} uninstall */
export function installBoardIntoView({ doc = globalThis.document, win = globalThis } = {}) {
  if (!doc?.addEventListener) return () => {};
  const onClick = (e) => {
    const btn = e?.target?.closest?.('button, a.btn, [role="button"]');
    const board = btn && boardFor(btn);
    if (!board) return;
    const later = win.requestAnimationFrame || ((f) => win.setTimeout(f, 0));
    later(() => {
      try {
        const r = board.getBoundingClientRect?.(); const H = win.innerHeight || 0;
        // on screen already (its top third is visible): leave the page where the learner put it
        if (!r || !H || (r.top >= 0 && r.top < H * 0.55)) return;
        board.scrollIntoView?.({ block: 'start' });
      } catch { /* no layout here */ }
    });
  };
  // Capture phase: the label is read before the game's own handler runs (several turn "Start" into "Pause" on the same press).
  doc.addEventListener('click', onClick, true);
  return () => doc.removeEventListener?.('click', onClick, true);
}
