// Thin Read door (#/read-home): a v0 landing so the Read tab and menu
// can open, then send the learner on to the reading pages.
import { h, destIcon } from './ui.js';

const LINKS = [
  ['#/prayer-practice', 'Prayer Practice'], // first: a whole service, line by line (27 Nov 2026 review: it was hidden in Preview)
  ['#/read', 'Read prayers and blessings'],
  ['#/books', 'Read an illustrated story'],
  ['#/library', 'Browse the reading library'],
  ['cookbook/', 'The Jewish Table · recipes and kosher guide'], // its own page (/cookbook/), with a Back to Aleph link
  ['#/torahreader', 'Torah reader'],
  ['#/shabbat', 'Shabbat Companion'], // lane 5
  ['#/service', 'Follow the service'],
  ['#/vocab', 'Look up a Hebrew word'],
  ['#/workbook', 'Print a workbook or practice sheet'],
  ['#/scan', 'Scan a printed Hebrew page'],
  ['#/camera', 'Translate a sign or menu'],
];

export function mount(root, ctx) {
  root.replaceChildren(h('article', { class: 'stack card', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'Read'),
    h('p', { class: 'muted' }, 'Start with a story, work through a prayer line by line, or bring a Hebrew page of your own.'),
    h('ul', { class: 'tiles' },
      ...LINKS.map(([href, label]) => h('li', {}, h('a', { class: 'tile', href }, destIcon(href.startsWith('#/') ? href.slice(2) : 'cookbook', 48, 'read'), h('span', {}, label)))))));
  // every door has its gold coin, like the Go to list on Home (owner, 2026-11-12: no entry without its icon)
  // your reading-ladder stage, under the doors (the doors and their icons are untouched)
  import('../bridge/chip.js').then((m) => m.attachChip(root, ctx)).catch(() => { /* the hub works without it */ });
}
