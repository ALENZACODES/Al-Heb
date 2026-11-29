// @ts-check
// Picture library (#/pictures): every picture the app shows, browsable by set, with its description.
// 25 Nov 2026 review: "there is no browsable picture library despite 3,478 pictures in the app."
// Nothing new is drawn here: the page reads data/img/index.json (the same index every view resolves pictures from) and shows
// only pictures the resolver would show anywhere else (so the "passed review" setting is respected). Sets open on demand and
// images load lazily, so the page costs one index fetch until a set is opened.
import { h } from '../shell/ui.js';

/** Section titles for the index's kinds, in display order. */
export const KIND_TITLES = Object.freeze([
  ['letter', 'Letters', 'Memory pictures for every letter, in print and handwriting.'],
  ['vowel', 'Vowel Signs', 'Pictures that hold the sound of each vowel sign.'],
  ['word', 'Word Pictures', 'One picture for one word, used in the dictionary and the word games.'],
  ['theme', 'Word Themes', 'Ten pictures for each everyday theme: food, family, colours and more.'],
  ['lesson', 'Lessons', 'The pictures that open and close each lesson.'],
  ['festival', 'Shabbat and Festivals', 'Scenes for Shabbat and each festival of the year.'],
  ['asset', 'Scenes and Stories', 'Story scenes, places in Israel, the little books and the game worlds.'],
]);
const PAGE = 60;      // pictures drawn at once in a search or an opened set
// Names here are built from file ids, where the first letter is spelled "alef"; on screen it is always Aleph.
const nice = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\balef\b/gi, 'aleph').replace(/^./, (c) => c.toUpperCase());

/**
 * Pure: the index (data/img/index.json) as sets ready to draw. Word pictures become one set.
 * @param {any} index @returns {{kind:string, name:string, key:string, pics:{id:string, alt:string}[]}[]}
 */
export function librarySets(index) {
  const prefixes = index?.p || [];
  const altOf = (row) => { const p = row[2] > 0 ? prefixes[row[2] - 1] : ''; return (p + row[3] + (row[2] > 0 && p.endsWith('"') ? '".' : '')).trim(); };
  const ingested = (row) => row[4] != null;
  const out = [];
  for (const [key, [pre, rows]] of Object.entries(index?.g || {})) {
    const [kind, ...rest] = key.split(':');
    const pics = rows.filter(ingested).map((r) => ({ id: pre + r[0], alt: altOf(r) }));
    if (!pics.length) continue;
    // a letter or vowel sign has several small groups (print, handwriting, an alternate): one set per letter reads better
    if ((kind === 'letter' || kind === 'vowel') && rest.length) {
      const k = `${kind}:${rest[0]}`, have = out.find((s) => s.key === k);
      if (have) have.pics.push(...pics); else out.push({ kind, key: k, name: nice(rest[0]), pics });
    } else out.push({ kind, key, name: nice(rest.join(': ')), pics });
  }
  const words = Object.values(index?.w || {}).filter(ingested).map((r) => ({ id: r[0], alt: altOf(r) })).sort((a, b) => a.alt.localeCompare(b.alt));
  if (words.length) out.push({ kind: 'word', key: 'word:all', name: 'All word pictures, A to Z', pics: words });
  return out;
}

/** Pure: sets and pictures matching a search (set name or picture description), most relevant first. */
export function searchLibrary(sets, q) {
  const needle = String(q || '').trim().toLowerCase();
  if (needle.length < 2) return [];
  const hits = [];
  for (const s of sets) for (const p of s.pics) if (p.alt.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle)) hits.push({ ...p, set: s.name, kind: s.kind });
  return hits;
}

const CSS = `
.pl-wrap .pl-count{font-size:1.05rem}
.pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.7rem;margin-block:.6rem 1rem;padding:0;list-style:none}
.pl-fig{margin:0;border:1px solid var(--border,#8a8a8a55);border-radius:12px;overflow:hidden;background:var(--card,transparent)}
.pl-fig button{display:block;inline-size:100%;padding:0;border:0;background:none;cursor:zoom-in}
.pl-fig img{display:block;inline-size:100%;block-size:auto;aspect-ratio:1/1;object-fit:cover}
.pl-fig figcaption{padding:.35rem .5rem;font-size:.82rem;line-height:1.3}
.pl-fig.is-big{grid-column:1/-1}.pl-fig.is-big img{aspect-ratio:auto;object-fit:contain;max-block-size:80vh}.pl-fig.is-big button{cursor:zoom-out}
.pl-fig.is-big figcaption{font-size:1rem}
.pl-set{border:1px solid var(--border,#8a8a8a55);border-radius:12px;padding:.4rem .7rem;margin-block:.4rem}
.pl-set>summary{cursor:pointer;min-block-size:44px;display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.pl-set>summary .n{color:var(--muted,#5a6656);font-size:.9rem}
.pl-kind>h2{margin-block:1.4rem .2rem}
`;

export async function mount(root, ctx = {}) {
  let alive = true;
  const doc = globalThis.document;
  try { if (doc && !doc.getElementById('pl-style')) { const s = doc.createElement('style'); s.id = 'pl-style'; s.textContent = CSS; doc.head.append(s); } } catch { /* optional */ }
  const wrap = h('section', { class: 'pl-wrap' });
  const title = h('h1', { id: 'view-title', tabindex: '-1' }, 'Picture Library');
  const count = h('p', { class: 'pl-count', id: 'pl-count', role: 'status' }, 'Loading the pictures…');
  const body = h('div', { id: 'pl-body' });
  const input = h('input', { id: 'pl-q', type: 'search', autocomplete: 'off', placeholder: 'tree, bread, Shabbat…', style: 'min-height:44px;inline-size:100%;max-inline-size:26rem' });
  wrap.append(title, h('p', {}, 'Every picture in Aleph, set by set. Tap a set to open it; tap a picture to see it large with its description.'), count,
    h('div', {}, h('label', { for: 'pl-q' }, 'Find a picture'), h('br'), input), body);
  root.replaceChildren(wrap);

  /** One picture as a figure; null when the app would not show it (not passed review and the setting is off). */
  const figure = (p, extra) => {
    const hit = ctx.images?.resolve?.('id', p.id, { width: 400 });
    if (!hit) return null;
    const img = h('img', { src: hit.src, alt: hit.alt || p.alt, loading: 'lazy', decoding: 'async', width: 400, height: 400, 'data-img-id': p.id });
    const fig = h('figure', { class: 'pl-fig', 'data-pic': p.id });
    const btn = h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `Show larger: ${hit.alt || p.alt}`, onclick: () => {
      const big = !fig.classList.contains('is-big'); fig.classList.toggle('is-big', big); btn.setAttribute('aria-pressed', String(big));
      if (big) { const full = ctx.images?.resolve?.('id', p.id, { width: 1600 }); if (full?.src) img.setAttribute('src', full.src); }
    } }, img);
    fig.append(btn, h('figcaption', {}, hit.alt || p.alt, extra ? h('span', { class: 'muted' }, ` · ${extra}`) : null));
    return h('li', {}, fig);
  };
  /** A grid of pictures, PAGE at a time, with a "Show more" button. */
  const grid = (pics, extraOf) => {
    const ul = h('ul', { class: 'pl-grid' }); let shown = 0;
    const more = h('button', { type: 'button', class: 'btn secondary' }, 'Show more');
    const draw = () => {
      const next = pics.slice(shown, shown + PAGE); shown += next.length;
      for (const p of next) { const f = figure(p, extraOf ? extraOf(p) : ''); if (f) ul.append(f); }
      more.hidden = shown >= pics.length; more.textContent = `Show more (${pics.length - shown} left)`;
    };
    more.addEventListener('click', draw); draw();
    return h('div', {}, ul, more);
  };

  let sets = [];
  try {
    const fetchFn = ctx.fetchFn || ctx.fetch || globalThis.fetch;
    const index = ctx.imageIndex || await (await fetchFn(new URL('../../data/img/index.json', import.meta.url))).json();
    sets = librarySets(index);
  } catch { sets = []; }
  if (!alive) return () => {};
  const shows = (p) => !!ctx.images?.resolve?.('id', p.id, { width: 400 });
  const visible = sets.map((s) => ({ ...s, pics: s.pics.filter(shows) })).filter((s) => s.pics.length);
  const total = visible.reduce((n, s) => n + s.pics.length, 0);

  function renderSets() {
    if (!total) { body.replaceChildren(h('p', { role: 'note' }, 'No pictures can be shown right now. Pictures appear here once they are downloaded; check your connection and open this page again.')); return; }
    body.replaceChildren(...KIND_TITLES.map(([kind, label, gist]) => {
      const mine = visible.filter((s) => s.kind === kind);
      if (!mine.length) return null;
      const n = mine.reduce((a, s) => a + s.pics.length, 0);
      return h('section', { class: 'pl-kind', 'data-kind': kind }, h('h2', {}, label), h('p', { class: 'muted' }, `${gist} ${n.toLocaleString('en-US')} pictures in ${mine.length.toLocaleString('en-US')} set${mine.length === 1 ? '' : 's'}.`),
        ...mine.map((s) => {
          const d = h('details', { class: 'pl-set', 'data-set': s.key }, h('summary', {}, h('strong', {}, s.name), h('span', { class: 'n' }, `${s.pics.length} picture${s.pics.length === 1 ? '' : 's'}`)));
          let drawn = false;
          d.addEventListener('toggle', () => { if (d.open && !drawn) { drawn = true; d.append(grid(s.pics)); } });
          return d;
        }));
    }).filter(Boolean));
  }
  function renderSearch(q) {
    const hits = searchLibrary(visible, q);
    body.replaceChildren(h('p', { role: 'status', id: 'pl-hits' }, hits.length ? `${hits.length.toLocaleString('en-US')} picture${hits.length === 1 ? ' matches' : 's match'} "${q}".` : `No picture matches "${q}". Try one plain word, such as bread or candle.`),
      hits.length ? grid(hits, (p) => p.set) : null);
  }
  count.textContent = total ? `${total.toLocaleString('en-US')} pictures in ${visible.length.toLocaleString('en-US')} sets.` : '';
  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { if (!alive) return; const q = input.value.trim(); if (q.length >= 2) renderSearch(q); else renderSets(); }, 180); });
  if (typeof ctx.query?.q === 'string' && ctx.query.q.trim().length >= 2) { input.value = ctx.query.q; renderSearch(ctx.query.q.trim()); } else renderSets();
  return () => { alive = false; clearTimeout(timer); };
}
