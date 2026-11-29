// @ts-check
/**
 * Pick up a long lesson where it was left (28 Nov 2026 walk: a learner who stopped two thirds of the way down a lesson and came
 * back the next day landed at the top again, with nothing to say where they had been).
 *
 * The full lesson is one long page of sections, each under a heading with an id. While the learner scrolls, the id of the section
 * they are in is saved in the lesson's resume record (chunks.js, the same record that keeps half-finished quick-check answers).
 * On the next visit a one-line note under the title offers to go back to that section. Nothing moves by itself.
 */

/** The id of the last heading at or above `line` pixels from the top of the screen; '' when none has been reached.
 *  @param {{id:string, top:number}[]} heads in page order @param {number} [line] */
export function sectionAt(heads, line = 160) {
  let cur = '';
  for (const h of heads) if (h.id && h.top <= line) cur = h.id;
  return cur;
}

/** Whether a saved place is worth offering: it names a section that still exists and is not one of the first two.
 *  @param {string[]} ids section ids in page order @param {string} savedId */
export function worthOffering(ids, savedId) { return !!savedId && ids.indexOf(savedId) >= 2; }

/**
 * @param {HTMLElement} wrap the lesson page @param {HTMLElement} h1 its title
 * @param {{savedId?:string, save:(id:string)=>any, make:Function, win?:any}} o `make` is the app's element builder
 * @returns {() => void} stop watching
 */
export function keepPlace(wrap, h1, { savedId = '', save, make, win = globalThis }) {
  /** @returns {HTMLElement[]} */
  const heads = () => { try { return [...wrap.querySelectorAll('h2[id]')]; } catch { return []; } };
  let last = savedId || '', timer = 0, banner = null;
  try {
    const hs = heads();
    if (worthOffering(hs.map((h) => h.id), savedId)) {
      const target = hs.find((h) => h.id === savedId);
      const name = String(target?.textContent || '').trim();
      banner = make('p', { class: 'alef-resume', role: 'note' }, 'You stopped partway through this lesson. ',
        make('button', { type: 'button', class: 'btn secondary', id: 'lesson-resume-go', onclick: () => {
          try { target.setAttribute('tabindex', '-1'); target.scrollIntoView({ block: 'start' }); target.focus({ preventScroll: true }); } catch { /* the section is still below */ }
          try { banner.remove(); } catch { /* already gone */ }
        } }, name ? `Go on from “${name}”` : 'Go on from where I stopped'));
      h1.after(banner);
    }
  } catch { /* no note: the lesson reads from the top as before */ }
  const onScroll = () => {
    if (timer) return;
    timer = win.setTimeout(() => {
      timer = 0;
      try {
        const hs = heads(), cur = sectionAt(hs.map((h) => ({ id: h.id, top: h.getBoundingClientRect().top })));
        if (cur && cur !== last && hs.findIndex((h) => h.id === cur) >= 1) { last = cur; save(cur); }
      } catch { /* a place that could not be saved costs nothing */ }
    }, 700);
  };
  try { win.addEventListener('scroll', onScroll, { passive: true }); } catch { /* no window */ }
  return () => { try { win.removeEventListener('scroll', onScroll); if (timer) win.clearTimeout(timer); } catch { /* gone */ } };
}
