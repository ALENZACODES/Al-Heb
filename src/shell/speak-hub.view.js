// Thin Speak door (#/speak-home): a v0 landing so the Speak tab and menu
// can open, then send the learner on to speaking and listening pages.
import { h, destIcon } from './ui.js';

const LINKS = [
  ['#/speak', 'Practice a Hebrew phrase'],
  ['#/speak-studio', 'Practice speaking prayer lines'], // siddur-speaking lane
  ['#/talk', 'Translate a short conversation'],
  ['#/listen', 'Listen and choose the word'],
  ['#/songs', 'Songs'],
  ['#/traditions', 'Compare reading traditions'],
];

export function mount(root) {
  root.replaceChildren(h('article', { class: 'stack card', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'Speak & Listen'),
    h('p', { class: 'muted' }, 'Choose a phrase to say aloud, listen for a word you recognize, or follow a song.'),
    h('ul', { class: 'tiles' },
      ...LINKS.map(([href, label]) => h('li', {}, h('a', { class: 'tile', href }, destIcon(href.slice(2), 48, 'speak'), h('span', {}, label)))))));
  // every door has its gold coin, like the Go to list on Home (owner, 2026-11-12: no entry without its icon)
}
