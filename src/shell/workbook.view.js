// Printable workbook page (#/workbook). Top: build a workbook for any belt from the app's own lessons (src/workbook/model.js), in the
// learner's reading style, and print it or save it as a PDF with the browser's print dialog (25 Nov 2026 critique, item 7). Below: the
// letter-tracing PDFs in assets/workbook/ (manifest.json lists them).
import { count } from './plural.js';
import { h } from './ui.js';
import { BELTS, CHAPTERS, KINDS, WORD_CHAPTERS, buildWorkbook, buildPackWorkbook, buildVerbWorkbook, buildSpeakingWorkbook, packTopics, exerciseCount, describe } from '../workbook/model.js';
import { renderWorkbook, workbookCss, PAPER } from '../workbook/render.js';
import { transliterate } from '../pronunciation/transliterate.js';
import { congregationOf } from '../pronunciation/forTradition.js';

const mb = (b) => (b / 1048576).toFixed(1) + ' MB';
const LABEL = { print: 'Print letters', cursive: 'Cursive letters' };
const STYLE_LABEL = { sephardi: 'Sephardi', israeli: 'Israeli', ashkenazi: 'Ashkenazi' };
const PREFS_KEY = 'workbook.prefs';

const getJSON = async (ctx, rel) => { const r = await (ctx?.fetchFn ?? globalThis.fetch)(new URL(rel, import.meta.url)); if (!r || r.ok === false) throw new Error(rel); return r.json(); };

/** The belt the learner is on: the level of their first unfinished lesson on their track (White for a new learner). */
export function currentBelt(lessons, completed = {}, track = 'read') {
  const next = lessons.find((l) => (l.track || 'read') === track && !completed[l.id]);
  return (next && BELTS.some((b) => b.id === next.level) ? next.level : null) || (track === 'israel' ? 'A1' : 'white');
}

export async function mount(root, ctx) {
  let alive = true;
  const style = document.createElement('style'); style.id = 'wb-style'; document.head.append(style);
  let prefs = {}; try { prefs = ctx?.store?.get?.(PREFS_KEY, {}) || {}; } catch { prefs = {}; }
  const savePrefs = () => { try { ctx?.store?.set?.(PREFS_KEY, prefs); } catch { /* prefs are a convenience */ } };

  const status = h('p', { role: 'status', class: 'muted' }, 'Loading the lessons...');
  const builder = h('div', {});
  const preview = h('div', {});
  const pdfList = h('div', {});

  root.replaceChildren(h('article', { class: 'stack' },
    h('section', { class: 'card wb-noprint' },
      h('h1', { id: 'view-title', tabindex: '-1' }, 'Printable workbooks'),
      h('p', {}, 'Choose a ready-to-print PDF below, or build a workbook from the lessons and words you’re studying. Each workbook includes answers so you can check your own work.'),
      h('h2', {}, 'Founding edition'),
      h('ul', {},
        h('li', {}, h('a', { href: 'assets/workbook/founding/01-letters.pdf' }, 'Letters · 7 pages')),
        h('li', {}, h('a', { href: 'assets/workbook/founding/02-vowels.pdf' }, 'Vowels · 6 pages')),
        h('li', {}, h('a', { href: 'assets/workbook/founding/03-first-words.pdf' }, 'First words · 5 pages')),
        h('li', {}, h('a', { href: 'assets/workbook/founding/04-prayers.pdf' }, 'Prayers · 5 pages')))),
    h('section', { class: 'card wb-noprint', 'aria-labelledby': 'wb-practice' },
      h('h2', { id: 'wb-practice' }, 'Practice by topic'),
      h('ul', { class: 'wb-practice-list' },
        ...[
          ['reading-pairs', 'Reading Pairs', '7 pages', 'Tell similar-looking letters apart, then try a mixed review.'],
          ['everyday-hebrew', 'Everyday Hebrew', '5 pages', 'Read short exchanges at a restaurant, on the street, in a shop and at a hotel.'],
          ['final-forms', 'Five Final Forms', '1 page', 'Match each letter to the form it takes at the end of a word.'],
          ['noun-gender', 'Learn the Noun With Its Gender', '1 page', 'Sort eight nouns, then fold back the answer key to check.'],
        ].map(([file, title, pages, detail]) => h('li', {}, h('a', { href: 'assets/workbook/practice/' + file + '.pdf' }, title + ' · ' + pages + ' (PDF)'), h('p', { class: 'muted' }, detail))))),
    h('section', { class: 'card wb-noprint', 'aria-labelledby': 'wb-make' }, h('h2', { id: 'wb-make' }, 'Make a workbook'), status, builder),
    preview,
    h('section', { class: 'card wb-noprint', 'aria-labelledby': 'wb-files' }, h('h2', { id: 'wb-files' }, 'Letter-tracing PDFs'),
      h('p', {}, 'Practice the whole alphabet in print or cursive. Choose the PDF that matches the paper in your printer.'), pdfList),
    h('section', { class: 'card wb-noprint', 'aria-labelledby': 'wb-print' }, h('h2', { id: 'wb-print' }, 'How to print'),
      h('ol', {},
        h('li', {}, 'Press Print workbook (or open a PDF and choose Print). To keep a file, choose "Save as PDF" as the printer.'),
        h('li', {}, 'Set scale to 100% (or "Actual size"). Do not choose "Fit to page", which shrinks the letters and the guide lines.'),
        h('li', {}, 'Print on one side of the paper. Black and white works well. Keep the tracing letters light enough to write over.'),
        h('li', {}, 'Use a pencil or a fine pen, and follow the numbered strokes.')),
      h('p', {}, h('a', { class: 'btn secondary', href: '#/letters' }, 'Trace letters on screen'), ' ', h('a', { class: 'btn secondary', href: '#/worksheet' }, 'One-page worksheet from a lesson')))));

  // Ready-made PDFs (unchanged behaviour).
  getJSON(ctx, '../../assets/workbook/manifest.json').then((m) => {
    if (!alive) return;
    const files = Array.isArray(m?.files) ? m.files : [];
    pdfList.replaceChildren(m?.status ? h('p', { class: 'draft-flag', role: 'note' }, m.status) : '', files.length
      ? h('ul', { class: 'credits', 'aria-label': 'Workbook PDFs' }, ...files.map((f) => h('li', {},
          h('strong', {}, `${LABEL[f.script] ?? f.script}, ${f.paper}${f.mnemonics ? ', with memory hooks' : ''}`),
          h('span', { class: 'block muted' }, `${count(f.pages, 'page')}, ${mb(f.bytes)}`),
          h('a', { class: 'btn', href: new URL('../../assets/workbook/' + f.pdf, import.meta.url).href, download: String(f.pdf).replace(/^alef-/, 'aleph-'), 'aria-label': `Download PDF: ${LABEL[f.script] ?? f.script} workbook, ${f.paper}${f.mnemonics ? ', with memory hooks' : ''}` }, 'Download PDF'))))
      : h('p', { class: 'muted' }, 'No workbook files are listed in this build.'),
      m?.fonts ? h('p', { class: 'muted' }, 'Fonts: ' + m.fonts + '.') : '',
      h('p', { class: 'muted' }, 'These are large files and are not saved for offline use automatically. Download them while you are online.'));
  }).catch(() => { if (alive) pdfList.replaceChildren(h('p', { class: 'muted', role: 'status' }, 'The PDF list could not be loaded. It may not be available offline: PDFs are not stored for offline use until you open them once.')); });

  let data;
  try {
    const [L, letters, niqqud, registry, shelf] = await Promise.all([
      getJSON(ctx, '../../data/curriculum/lessons.json'), getJSON(ctx, '../../data/letters/letters.json'), getJSON(ctx, '../../data/pronunciation/niqqud.json'),
      getJSON(ctx, '../../data/corpus/registry.json'), getJSON(ctx, '../../data/books/index.json')]);
    data = { lessons: L.lessons || [], letters: Array.isArray(letters) ? letters : letters.letters || [], niqqud: niqqud.records || [], registry: registry.entries || [], books: shelf.books || [] };
  } catch {
    if (alive) status.textContent = 'The lessons did not load. Open this page again while online.';
    return () => { alive = false; style.remove(); };
  }
  if (!alive) return () => {};

  let completed = {}; try { completed = ctx?.store?.get?.('curriculum.progress', {})?.completed || {}; } catch { completed = {}; }
  const goal = ctx?.settings?.goal === 'israel' ? 'israel' : 'read';
  // Chapters added on 28 Nov 2026 are switched on for a learner whose saved choice predates them.
  const savedChapters = Array.isArray(prefs.chapters) && prefs.chapters.length ? (prefs.v >= 2 ? prefs.chapters : [...new Set([...prefs.chapters, 'missing', 'recall', 'copy'])]) : null;
  const sel = {
    kind: KINDS.some((k) => k.id === prefs.kind) ? prefs.kind : 'belt',
    belt: BELTS.some((b) => b.id === prefs.belt) ? prefs.belt : currentBelt(data.lessons, completed, goal),
    tradition: STYLE_LABEL[prefs.tradition] ? prefs.tradition : congregationOf(ctx?.settings),
    paper: PAPER[prefs.paper] ? prefs.paper : (/^en-(US|CA)\b/.test(globalThis.navigator?.language || '') ? 'letter' : 'a4'),
    chapters: savedChapters || CHAPTERS.map((c) => c.id),
    books: ['belt', 'all', 'none'].includes(prefs.books) ? prefs.books : 'belt',
    topic: typeof prefs.topic === 'string' ? prefs.topic : '', pack: typeof prefs.pack === 'string' ? prefs.pack : '',
    verbs: typeof prefs.verbs === 'string' ? prefs.verbs : 'all',
  };
  const bookCache = {}, packCache = {};
  let extra = null; // { packs, topics, conj, dialogues, pairs }: loaded the first time a kind other than "belt" is chosen
  const summary = h('p', { class: 'muted', 'aria-live': 'polite' });
  const printBtn = h('button', { type: 'button', class: 'btn', id: 'wb-print-btn', onclick: () => { try { globalThis.print?.(); } catch { summary.textContent = 'This browser cannot print from here. Use its own menu: File, Print.'; } } }, 'Print workbook');

  const select = (id, label, options, value, on) => h('p', {}, h('label', { for: id }, label + ' '),
    h('select', { id, onchange: (e) => on(e.target.value) }, ...options.map(([v, t]) => h('option', { value: v, selected: v === value ? '' : null }, t))));
  const chapterBoxes = (list) => h('fieldset', {}, h('legend', {}, 'Chapters'), ...list.map((c) => h('label', { class: 'block' },
    h('input', { type: 'checkbox', value: c.id, checked: sel.chapters.includes(c.id) ? '' : null, onchange: (e) => { sel.chapters = e.target.checked ? [...new Set([...sel.chapters, c.id])] : sel.chapters.filter((x) => x !== c.id); draw(); } }), ' ', c.label)));
  const options = h('div', { id: 'wb-options' });
  const VERB_SET = 6;

  function drawOptions() {
    const common = [select('wb-paper', 'Paper', Object.entries(PAPER).map(([k, p]) => [k, p.label]), sel.paper, (v) => { sel.paper = v; draw(); })];
    if (sel.kind === 'belt') {
      options.replaceChildren(
        select('wb-belt', 'Belt', BELTS.map((b) => [b.id, b.label + (b.id === currentBelt(data.lessons, completed, b.track) ? ' (where you are)' : '')]), sel.belt, (v) => { sel.belt = v; draw(); }),
        select('wb-style-pick', 'Pronunciation style for transliteration', Object.entries(STYLE_LABEL), sel.tradition, (v) => { sel.tradition = v; draw(); }),
        ...common, chapterBoxes(CHAPTERS),
        select('wb-books', 'Story-book companions', [['belt', 'Books for this belt'], ['all', 'All 63 books (a long workbook)'], ['none', 'No books']], sel.books, (v) => { sel.books = v; draw(); }));
    } else if (sel.kind === 'words' && extra) {
      const topic = extra.topics.find((t) => t.id === sel.topic) || extra.topics[0];
      sel.topic = topic.id;
      if (!topic.packs.some((p) => p.id === sel.pack)) sel.pack = topic.packs[0].id;
      options.replaceChildren(
        select('wb-topic', 'Topic', extra.topics.map((t) => [t.id, `${t.label} (${count(t.packs.length, 'pack')}, ${t.words.toLocaleString('en')} words)`]), sel.topic, (v) => { sel.topic = v; sel.pack = ''; drawOptions(); draw(); }),
        select('wb-pack', 'Word pack', topic.packs.map((p) => [p.id, `${p.title} (${count(p.size, 'word')}${p.level ? ', ' + p.level : ''})`]), sel.pack, (v) => { sel.pack = v; draw(); }),
        ...common, chapterBoxes(CHAPTERS.filter((c) => WORD_CHAPTERS.includes(c.id))));
    } else if (sel.kind === 'verbs' && extra) {
      const ids = Object.keys(extra.conj.verbs || {});
      const sets = [['all', `All ${ids.length} core verbs (a long workbook)`]];
      for (let i = 0; i < ids.length; i += VERB_SET) sets.push([String(i), ids.slice(i, i + VERB_SET).map((id) => String(extra.conj.verbs[id].en).replace(/^to /, '')).join(', ')]);
      if (!sets.some(([v]) => v === sel.verbs)) sel.verbs = 'all';
      options.replaceChildren(select('wb-verbs', 'Verbs', sets, sel.verbs, (v) => { sel.verbs = v; draw(); }), ...common);
    } else options.replaceChildren(...common);
  }

  builder.replaceChildren(
    select('wb-kind', 'Workbook', KINDS.map((k) => [k.id, k.label]), sel.kind, (v) => { sel.kind = v; drawOptions(); draw(); }),
    options, summary, h('p', {}, printBtn));
  status.textContent = '';

  async function loadExtra() {
    if (extra) return true;
    try {
      const [packs, conj, dialogues, pairs] = await Promise.all([getJSON(ctx, '../../data/vocab/packs.json'), getJSON(ctx, '../../data/roots/conjugations.json'),
        getJSON(ctx, '../../data/curriculum/dialogues.json'), getJSON(ctx, '../../data/curriculum/gender-pairs.json')]);
      extra = { packs, topics: packTopics(packs), conj, dialogues, pairs };
      return true;
    } catch { return false; }
  }

  let seq = 0;
  async function draw() {
    const my = ++seq;
    prefs = { v: 2, kind: sel.kind, belt: sel.belt, tradition: sel.tradition, paper: sel.paper, chapters: sel.chapters, books: sel.books, topic: sel.topic, pack: sel.pack, verbs: sel.verbs }; savePrefs();
    style.textContent = workbookCss(sel.paper);
    let wb, name;
    if (sel.kind === 'belt') {
      const belt = BELTS.find((b) => b.id === sel.belt);
      const chapters = sel.books === 'none' ? sel.chapters.filter((c) => c !== 'books') : sel.chapters;
      const ids = !chapters.includes('books') ? [] : sel.books === 'all' ? data.books.map((b) => b.id) : data.books.filter((b) => belt.books.includes(b.level)).map((b) => b.id);
      const missing = ids.filter((id) => !(id in bookCache));
      if (missing.length) {
        summary.textContent = `Loading ${count(missing.length, 'book')}...`; printBtn.disabled = true;
        await Promise.all(missing.map((id) => getJSON(ctx, `../../data/books/${id}.json`).then((b) => { bookCache[id] = b; }).catch(() => { bookCache[id] = null; })));
        if (!alive || my !== seq) return;
      }
      wb = buildWorkbook(sel.belt, { ...data, bookData: bookCache, bookIds: ids, tradition: sel.tradition, transliterate, chapters });
      name = belt.label;
    } else {
      if (!extra) {
        summary.textContent = 'Loading the word lists...'; printBtn.disabled = true;
        const ok = await loadExtra();
        if (!alive || my !== seq) return;
        if (!ok) { summary.textContent = 'This workbook did not load. Open this page again while online.'; preview.replaceChildren(); return; }
        drawOptions();
      }
      if (sel.kind === 'words') {
        const pack = extra.packs.packs.find((p) => p.id === sel.pack) || extra.packs.packs[0];
        if (!(pack.id in packCache)) {
          summary.textContent = 'Loading the words...'; printBtn.disabled = true;
          packCache[pack.id] = await getJSON(ctx, `../../data/vocab/packs/${pack.id}.json`).catch(() => null);
          if (!alive || my !== seq) return;
        }
        if (!packCache[pack.id]) { summary.textContent = 'This word pack did not load. Open this page again while online.'; preview.replaceChildren(); return; }
        wb = buildPackWorkbook(pack, packCache[pack.id].words, { chapters: sel.chapters.filter((c) => WORD_CHAPTERS.includes(c)), tradition: sel.tradition });
      } else if (sel.kind === 'verbs') {
        const ids = Object.keys(extra.conj.verbs || {});
        wb = buildVerbWorkbook(extra.conj, { ids: sel.verbs === 'all' ? [] : ids.slice(+sel.verbs, +sel.verbs + VERB_SET), tradition: sel.tradition });
      } else wb = buildSpeakingWorkbook(extra.dialogues, extra.pairs, { tradition: sel.tradition });
      name = wb.belt.label;
    }
    const n = exerciseCount(wb);
    summary.textContent = `${name}: ${describe(wb)}.${n ? ` ${n.toLocaleString('en')} answers to write in all, with the answers at the back.` : ''}`;
    printBtn.disabled = !wb.chapters.length;
    preview.replaceChildren(wb.chapters.length ? renderWorkbook(wb, { styleLabel: STYLE_LABEL[sel.tradition] }) : h('p', { class: 'card muted wb-noprint' }, 'Nothing to print with these choices. Pick another workbook or more chapters.'));
  }
  drawOptions();
  draw();
  return () => { alive = false; try { style.remove(); } catch { /* gone */ } };
}
