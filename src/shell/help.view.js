// Help (#/help): the beginner's page, in plain words. The deep explainer
// stays on #/how ("How this works"); this page answers the questions a new
// learner actually asks, each in a few lines, with the way onward. Written
// for usability review U-10 — before this page, Aleph had no help at all.
import { h } from './ui.js';
import { HELP_GROUPS, searchHelp } from './help.data.js';

const li = (...k) => h('li', {}, ...k);
const sec = (id, title, ...kids) => h('section', { class: 'card', id: `help-${id}`, 'aria-labelledby': `help-${id}-h` }, h('h2', { id: `help-${id}-h` }, title), ...kids);
/** One answer, folded until asked for. */
function answerNode(x, open) {
  return h('details', { class: 'help-a', id: `help-a-${x.id}`, open: open ? '' : null },
    h('summary', {}, x.q),
    ...x.a.map((t) => h('p', {}, t)),
    x.links?.length ? h('p', { class: 'help-go' }, ...x.links.flatMap(([href, label], i) => [i ? ' ' : '', h('a', { class: 'btn secondary', href }, label)])) : null);
}

export function mount(root, ctx) {
  const results = h('div', { id: 'help-results' });
  const said = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
  const box = h('input', { type: 'search', id: 'help-q', autocomplete: 'off', enterkeyhint: 'search', placeholder: 'For example: hearts, print, new phone' });
  const drawAnswers = () => {
    const q = String(box.value || '').trim();
    if (!q) {
      said.textContent = '';
      results.replaceChildren(...HELP_GROUPS.map((g) => h('section', { class: 'card', 'aria-labelledby': `help-g-${g.id}` }, h('h2', { id: `help-g-${g.id}` }, g.title), ...g.items.map((x) => answerNode(x, false)))));
      return;
    }
    const hits = searchHelp(q);
    said.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'answer' : 'answers'} for “${q}”.` : `No answer here for “${q}”.`;
    results.replaceChildren(hits.length
      ? h('section', { class: 'card', 'aria-label': 'Answers found' }, ...hits.map((x, i) => answerNode(x, i === 0)))
      : h('section', { class: 'card' }, h('p', {}, 'Try one plain word, such as “streak” or “sound”. Or look for a page or a Hebrew word instead:'),
        h('p', {}, h('a', { class: 'btn', href: '#/search?q=' + encodeURIComponent(q) }, `Search Aleph for “${q}”`)),
        h('p', { class: 'help-try' }, 'Often asked: ', ...[['streak', 'streak'], ['sound', 'no sound'], ['review', 'review'], ['next', 'what to do next']].flatMap(([id, label], i) => [i ? ', ' : '', h('a', { href: `#/help?a=${id}` }, label)]), '.')));
  };
  box.addEventListener('input', drawAnswers);
  // A link such as #/help?q=hearts opens on that answer (other pages can point a learner straight to it).
  if (ctx?.query?.q) box.value = String(ctx.query.q);
  drawAnswers();
  // #/help?a=hearts (the header's Help link, from a page that has an answer of its own): that answer is open and in view.
  const wanted = ctx?.query?.a ? results.querySelector?.(`#help-a-${String(ctx.query.a).replace(/[^a-z0-9-]/gi, '')}`) : null;
  if (wanted) { wanted.open = true; wanted.setAttribute?.('open', ''); wanted.classList?.add('help-a-here'); setTimeout(() => { try { wanted.scrollIntoView({ block: 'center' }); } catch { /* no layout */ } }, 60); }
  root.replaceChildren(h('article', { class: 'stack help' },
    h('header', {}, h('h1', { id: 'view-title', tabindex: '-1' }, 'Help'),
      h('p', { class: 'muted' }, 'Short answers, in plain words. For the long version (the research and the fine print), see ', h('a', { href: '#/how' }, 'How this works'), '.')),

    h('section', { class: 'card', 'aria-labelledby': 'help-find-h' }, h('h2', { id: 'help-find-h' }, 'Find an answer'),
      h('p', {}, h('label', { for: 'help-q' }, 'Type a word or two about your question')), h('p', {}, box), said),
    results,

    sec('start', 'Where do I start?',
      h('p', {}, 'Start with ', h('a', { href: '#/firstday' }, 'Your first 10 minutes'), ': one letter at a time until you have built a real word. You can do those steps again whenever you like. Practicing never takes away a finished mark.'),
      h('p', {}, 'Aleph has two paths. ', h('strong', {}, 'Read the prayer book'), ' teaches you to read Hebrew aloud, including prayers and Torah. ', h('strong', {}, 'Speak in Israel'), ' teaches everyday Hebrew for travel and conversation. You pick one in ', h('a', { href: '#/settings' }, 'Settings'), ' (your goal), and you can use both.'))

    , sec('sound', 'Why can I not hear some words?',
      h('p', {}, 'Three things can happen when you tap Listen:'),
      h('ul', {},
        li(h('strong', {}, 'A clip plays. '), 'Most prayers, letters and common words have a clip in Ari’s or Noa’s voice. Both are synthetic (computer-made) voices, not human recordings.'),
        li(h('strong', {}, 'Another voice is offered. '), 'If a word has no clip in your chosen voice or style, the button offers the other voice’s own clip, labelled with whose voice it is. Nothing is ever swapped silently.'),
        li(h('strong', {}, 'The device voice reads it. '), 'Where no clip exists, your device’s own Hebrew voice reads the word in Israeli pronunciation.')),
      h('p', {}, 'If a button says “No audio yet”, the written spelling under the Hebrew shows how to say it. In ', h('a', { href: '#/settings' }, 'Settings'), ' you choose the voice (Noa, the woman’s voice, or Ari, the man’s) and the pronunciation style; pages follow those choices.'))

    , sec('words', 'Words Aleph uses',
      h('ul', {},
        li(h('strong', {}, 'Siddur:'), ' the Jewish prayer book. “Read the prayers” works through it line by line.'),
        li(h('strong', {}, 'Style (tradition):'), ' how Hebrew is pronounced in your community: Israeli, Sephardi or Ashkenazi. Aleph follows the one you choose, and labels any sound that only exists in Israeli style.'),
        li(h('strong', {}, 'Belts and ranks:'), ' Krav Maga style belts on the Reading track: White, Yellow, Orange, Green, Blue, Brown and Black, with rank patches P (Practitioner), G (Graduate) and E (Expert), shown as text such as “Yellow belt · P2”. Each rank is the next run of lessons in course order, and you earn it only by finishing those lessons. They are Aleph’s own ranks, not a Krav Maga grade or an outside qualification. The Israel track uses Stage 1 to 3 instead.'),
        li(h('strong', {}, 'Parsha:'), ' the weekly Torah portion, named on the ', h('a', { href: '#/calendar' }, 'Calendar'), ' page.')))

    , sec('progress', 'Is my progress saved?',
      h('p', {}, 'Yes, on this device, in this browser. There is no account and nothing is sent to a server. Lessons, review cards and your streak are kept here; clearing the browser’s site data erases them. In ', h('a', { href: '#/settings' }, 'Settings'), ' you can download a backup file and restore it on another device.'),
      h('p', {}, 'Your ', h('a', { href: '#/progress' }, 'Progress'), ' page plans your next visit at its “Tomorrow” card, from what this device has saved. Lesson times (“about 20 min”) are estimates. The lessons have not been timed on a learner yet. A lesson counts as finished when you pass its quick check at the end, after looking through it; the lesson list also has a “Test out” button, labelled as what it is.'))

    , sec('notyet', 'What is not finished yet?',
      h('ul', {},
        li('Some prayers and words have clips in only one voice. The button then plays the other voice.'),
        li('The full Torah text, side by side with English, is being added book by book; the Calendar names each week’s portion in the meantime.'),
        li('Speaking practice grades yourself unless your browser can hear Hebrew, and its hearing is unverified, so treat its verdict as a hint.')))

    , sec('stuck', 'Still stuck?',
      h('p', {}, 'Use ', h('a', { href: '#/search' }, 'Search'), '. It finds pages by name (try “scan”, “prayers”, “games”) as well as Hebrew words and letters.'),
      h('p', {}, 'If reading the screen itself is the problem (small text, too much movement, no sound), the ', h('a', { href: '#/accessibility' }, 'Accessibility'), ' page and the “Calm and quiet” and “Reading comfort” groups in ', h('a', { href: '#/settings' }, 'Settings'), ' are built for that.'),
      h('p', {}, h('a', { class: 'btn secondary', href: '#/' }, 'Back to Home')))));
  return () => {};
}
