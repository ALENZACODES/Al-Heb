// @ts-check
// Which Help answer goes with which page (28 Nov 2026). Kept apart from the answers themselves (help.data.js) so the app's first
// paint loads this small map and not the whole Help text. tests/help.answers.test.js checks every name here is a real page and
// every id a real answer.
/** route name -> answer id */
export const HELP_FOR_ROUTE = Object.freeze({
  shop: 'hearts', league: 'gems', awards: 'awards', progress: 'goals', daily: 'goals', calendar: 'streak', vocab: 'dictionary', roots: 'verbs',
  workbook: 'print', games: 'games', letters: 'letters', books: 'books', settings: 'style', move: 'move', offline: 'offline',
  packs: 'offline', placement: 'skip', accessibility: 'text', privacy: 'saved', search: 'search', read: 'slow',
  reminders: 'reminders', install: 'install', typing: 'typing', trope: 'trope', 'record-compare': 'record', share: 'share', certificate: 'share',
  sounds: 'marks', vowelboard: 'marks',
});
/** Where the header's Help link goes from this page. @param {string} routeName @param {string} [hash] */
export function helpHref(routeName, hash = '', modulePath = '') {
  // A game page (any view under src/games) opens the answer about levels: the padlocks are what a player asks about there.
  const id = /[?&]review=1/.test(hash) ? 'review' : HELP_FOR_ROUTE[routeName] || (/\/games\//.test(modulePath) ? 'levels' : undefined);
  return id ? `#/help?a=${id}` : '#/help';
}
