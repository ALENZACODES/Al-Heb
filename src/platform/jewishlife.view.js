// New to Jewish Life (#/jewish-life): the path for someone in an Introduction to Judaism class or walking into a synagogue for the
// first time. Plain English first; Hebrew only for the words to know. It joins the Friday-night screens Aleph already has (candles,
// Kiddush, bread, Shema), walks through a first visit, explains who to ask, and keeps a class notebook on this device.
// All wording is in data/jewishlife/guide.json.
import { h, heSpan } from '../shell/ui.js';
import { PROFILE_KEY, normalizeProfile } from './profile.view.js';

export const NOTEBOOK_KEY = 'jewishlife.notebook.v1';
export const NOTE_MAX = 600;
export const NOTES_MAX = 200;

const clean = (s) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX) : '');
/** The stored notebook as a clean list, newest first. Anything that is not a note is dropped. */
export function normalizeNotes(raw) {
  const list = Array.isArray(raw) ? raw : [];
  return list.map((n) => ({ id: String(n?.id || ''), date: typeof n?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n.date) ? n.date : '', learned: clean(n?.learned), question: clean(n?.question) }))
    .filter((n) => n.id && n.date && (n.learned || n.question)).slice(0, NOTES_MAX);
}
/** A new notebook with one note added on top, or the same notebook when both boxes are empty. */
export function addNote(notes, { learned, question }, date, id) {
  const note = { id: String(id), date, learned: clean(learned), question: clean(question) };
  const list = normalizeNotes(notes);
  return note.learned || note.question ? [note, ...list].slice(0, NOTES_MAX) : list;
}
export const removeNote = (notes, id) => normalizeNotes(notes).filter((n) => n.id !== String(id));
/** The questions still to bring to class, newest first. */
export const openQuestions = (notes) => normalizeNotes(notes).filter((n) => n.question).map((n) => n.question);

const isoToday = (now) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const longDate = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const load = async (ctx, rel) => { const r = await (ctx?.fetchFn ?? fetch)(new URL('../../' + rel, import.meta.url)); if (!r || r.ok === false) throw new Error(rel); return r.json(); };

export function mount(root, ctx) {
  let alive = true;
  const store = ctx?.store;
  const now = () => (ctx?.now ? ctx.now() : new Date());
  const get = (k) => { try { return store?.get?.(k) ?? null; } catch { return null; } };
  const put = (k, v) => { try { store?.set?.(k, v); return true; } catch { return false; } };
  const status = h('p', { role: 'status', 'aria-live': 'polite', class: 'muted' }, 'Loading the guide…');
  const body = h('div', { class: 'stack' });
  root.replaceChildren(h('article', { class: 'card jewish-life', 'aria-labelledby': 'view-title' }, h('h1', { id: 'view-title', tabindex: '-1' }, 'New to Jewish Life'), status, body));
  const fold = (id, title, ...kids) => h('details', { class: 'card', id: `jl-${id}` }, h('summary', {}, h('strong', {}, title)), ...kids);

  (async () => {
    let g;
    try { g = await load(ctx, 'data/jewishlife/guide.json'); } catch { if (alive) status.textContent = 'The guide did not load. Check the connection and open this page again.'; return; }
    if (!alive) return;
    status.textContent = '';

    // What are you preparing for? The answer is kept in My Profile, on this device.
    let profile = normalizeProfile(get(PROFILE_KEY), isoToday(now()));
    const goalBox = h('div', { class: 'row', role: 'group', 'aria-label': 'What are you preparing for?' });
    const goalSaid = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    const paintGoals = () => goalBox.replaceChildren(...g.goals.map((x) => h('button', { type: 'button', class: 'btn secondary', 'aria-pressed': profile.goal === x.id,
      onclick: () => { profile = { ...profile, goal: x.id }; goalSaid.textContent = put(PROFILE_KEY, profile) ? `Saved on this device: ${x.label}.` : 'This device did not save the choice.'; paintGoals(); } }, x.label)));
    paintGoals();

    // Join Friday night: the four moments, where each happens, and the Aleph screen that teaches it.
    const friday = h('section', { 'aria-labelledby': 'jl-friday-h' }, h('h2', { id: 'jl-friday-h' }, g.friday.title), h('p', {}, g.friday.lead),
      h('ol', { class: 'jl-moments' }, ...g.friday.moments.map((m) => h('li', { 'data-moment': m.id },
        h('h3', {}, m.name), h('p', {}, h('strong', {}, 'Where: '), m.where), h('p', {}, m.what), h('p', {}, h('strong', {}, 'Listen for: '), m.listenFor),
        h('p', {}, h('a', { class: 'btn secondary', href: `#/read/${m.text}` }, m.linkLabel))))),
      h('p', {}, ...g.friday.next.flatMap((n, i) => [i ? ' ' : null, h('a', { class: 'btn secondary', href: n.href }, n.label)])));

    // The class notebook: one thing learned, one question for next time.
    let notes = normalizeNotes(get(NOTEBOOK_KEY));
    const learned = h('textarea', { id: 'jl-learned', rows: '3', maxlength: String(NOTE_MAX) });
    const question = h('textarea', { id: 'jl-question', rows: '3', maxlength: String(NOTE_MAX) });
    const noteSaid = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    const list = h('div', {});
    const paintNotes = () => list.replaceChildren(notes.length
      ? h('ul', { class: 'jl-notes' }, ...notes.map((n) => h('li', {}, h('p', {}, h('strong', {}, longDate(n.date))),
        n.learned ? h('p', {}, h('strong', {}, 'Learned: '), n.learned) : null, n.question ? h('p', {}, h('strong', {}, 'Question for class: '), n.question) : null,
        h('button', { type: 'button', class: 'btn secondary', 'aria-label': `Remove the note from ${longDate(n.date)}`, onclick: () => { notes = removeNote(notes, n.id); put(NOTEBOOK_KEY, notes); noteSaid.textContent = 'Note removed.'; paintNotes(); } }, 'Remove'))))
      : h('p', { class: 'muted' }, 'No notes yet.'));
    paintNotes();
    const saveNote = (e) => {
      e?.preventDefault?.();
      const d = now(), next = addNote(notes, { learned: learned.value, question: question.value }, isoToday(d), d.getTime());
      if (next.length === notes.length) { noteSaid.textContent = 'Write something in either box first.'; return; }
      notes = next; noteSaid.textContent = put(NOTEBOOK_KEY, notes) ? 'Saved on this device.' : 'This device did not save the note.'; learned.value = ''; question.value = ''; paintNotes();
    };

    body.replaceChildren(
      h('p', {}, g.intro),
      h('section', { 'aria-labelledby': 'jl-goal-h' }, h('h2', { id: 'jl-goal-h' }, 'What Are You Preparing For?'), goalBox, goalSaid),
      friday,
      fold('visit', g.visit.title, h('ol', {}, ...g.visit.steps.map((s) => h('li', {}, h('strong', {}, s.name + '. '), s.text))),
        ctx?.hasRoute?.('synagogues') ? h('p', {}, h('a', { href: '#/synagogues' }, 'Find a Reform synagogue in Canada or the United States')) : null),
      fold('people', g.people.title, h('dl', {}, ...g.people.roles.flatMap((r) => [h('dt', {}, h('strong', {}, r.name)), h('dd', {}, r.help)]))),
      fold('singing', g.singing.title, h('ul', {}, ...g.singing.options.map((o) => h('li', {}, o)))),
      fold('dinner', g.dinner.title, h('ol', {}, ...g.dinner.steps.map((s) => h('li', {}, s))),
        ctx?.hasRoute?.('cookbook') ? h('p', {}, h('a', { href: '#/cookbook' }, 'Recipes for the Shabbat table and a guide to keeping kosher')) : null),
      fold('phrases', g.phrases.title, h('ul', {}, ...g.phrases.items.map((s) => h('li', {}, s)))),
      fold('name', g.hebrewName.title, h('p', {}, g.hebrewName.text), h('blockquote', {}, g.hebrewName.card)),
      h('section', { 'aria-labelledby': 'jl-terms-h' }, h('h2', { id: 'jl-terms-h' }, 'Words You Will Hear'),
        h('dl', { class: 'jl-terms' }, ...g.terms.flatMap((x) => [h('dt', {}, h('strong', {}, x.word), ' ', heSpan(x.he)), h('dd', {}, x.means)]))),
      h('section', { 'aria-labelledby': 'jl-notes-h' }, h('h2', { id: 'jl-notes-h' }, g.notebook.title), h('p', {}, g.notebook.lead),
        h('form', { onsubmit: saveNote },
          h('p', {}, h('label', { for: 'jl-learned' }, 'One thing I learned'), h('br', {}), learned),
          h('p', {}, h('label', { for: 'jl-question' }, 'One question to bring to class'), h('br', {}), question),
          h('p', {}, h('button', { type: 'submit', class: 'btn' }, 'Save this note'), ' ', h('button', { type: 'button', class: 'btn secondary', onclick: () => { try { globalThis.print?.(); } catch { /* no printer */ } } }, 'Print this page'))),
        noteSaid, list));
  })();
  return () => { alive = false; };
}
