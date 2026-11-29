// Games hub (#/games): every game in one place. Until this page existed the
// home page linked only five of the twenty-five games and the rest were
// reachable solely by typing their address (owner report, Nov 7 2026).
import { h, heSpan, medal } from '../shell/ui.js';
import { LEVEL_DESCRIPTIONS } from './wordfinder.model.js';
import { loadGameImages, imgOf, GAME_ENV } from './engine.js';
import { ARCADE_GAMES, HANUKKAH_GAMES } from './arcade.catalog.js';
import { TG_GAMES } from './tg-catalog.js';
import { rimonInline } from '../shell/rimon-inline.js';
import { gameOfTheDay, dayKey, ARCADE_KEY, LEVELS as ARCADE_STEPS } from './arcade.model.js';
import { GAMES_ALL } from '../lib/counts.js';
import { MORE_GAMES } from './more-catalog.js';
import { ENV_WEBP, CARD_ONLY } from './env-webp.js';

/** Hub id -> GAME_ENV key, for the games whose backdrop key differs from the route id. */
export const HUB_ENV_KEY = Object.freeze({
  archbuilder: 'arch', bumperverbs: 'bumper', lasermaze: 'laser', memorypalace: 'palace',
  shabbatrush: 'shabbat', shadowcraft: 'shadow', shuktaxi: 'taxi', submarinesonar: 'sonar',
  typewriter: 'typewriter', vowelcatcher: 'vowels', karaokebeat: 'karaoke',
});

export const GAMES = Object.freeze([
  ['tugowar', 'Antonym Tug-of-War', 'Pull the rope with opposites'],
  ['vowelcatcher', 'Vowel Catcher', 'Catch the falling vowel stars'],
  ['pinball', 'Hebrew Pinball', 'Pinball with Hebrew letters'],
  ['prefixblast', 'Prefix Blast', 'Pop the right prefix bubbles'],
  ['memorypalace', 'Memory Palace', 'A courtyard that remembers words'],
  ['archbuilder', 'Hebrew Arch-Builder', 'Build each letter stroke by stroke'],
  ['lasermaze', 'Laser Mirror Maze', 'Bounce the beam to the target word'],
  ['letterbridge', 'Letter Bridge Builder', 'Bridge the gap letter by letter'],
  ['roottree', 'Root Tree', 'Grow words from their roots'],
  ['bumperverbs', 'Verb Bumper Cars', 'Bump the right verb form'],
  ['shabbatrush', 'Shabbat Rush', 'Run the pre-Shabbat errands'],
  ['typewriter', 'Typewriter Belt', 'Type the words before they pass'],
  ['petclinic', 'Pet Clinic Helper', 'Care for the animals, in Hebrew'],
  ['trainswitch', 'Train Track Switchboard', 'Switch the trains to the right words'],
  ['weatherstudio', 'Weather Presenter Studio', 'Present the forecast in Hebrew'],
  ['rentalagent', 'Apartment Rental Agent', 'Match renters to homes'],
  // Echo Chamber remains available by direct link, not in the catalogue until audible pairs pass review.
  ['museumcurator', 'The Museum Curator', 'Sort the artefacts by their words'],
  ['karaokebeat', 'Karaoke Beat', 'Match the word to the beat'],
  ['shadowcraft', 'Shadow Craft', 'Match the word to its shadow'],
  ['ciphergrid', 'Cipher Grid', 'Crack the letter code'],
  ['shuktaxi', 'Shuk Taxi Driver', 'Drive the market run'],
  ['barter', 'Shuk Barter', 'Trade your way through the shuk'],
  ['submarinesonar', 'Sonar Vowels', 'Ping the vowels under the sea'],
  ['rhymelab', 'Rhyme Lab', 'Find the words that rhyme'],
]);

/** Practical entry labels, not CEFR equivalences or claims of verified mastery. */
export const LEVEL_BY_GAME = Object.freeze({
  wordfinder: 2,
  archbuilder: 1,
  vowelcatcher: 2,
  pinball: 2,
  memorypalace: 2,
  letterbridge: 2,
  shadowcraft: 2,
  tugowar: 3,
  echochamber: 3,
  museumcurator: 3,
  petclinic: 3,
  submarinesonar: 3,
  prefixblast: 4,
  typewriter: 4,
  trainswitch: 4,
  shuktaxi: 5,
  rhymelab: 5,
  lasermaze: 6,
  shabbatrush: 6,
  weatherstudio: 7,
  rentalagent: 7,
  ciphergrid: 7,
  roottree: 8,
  barter: 8,
  karaokebeat: 8,
  bumperverbs: 9,
  ...Object.fromEntries(ARCADE_GAMES.map((x) => [x.id, x.level])),
});

// Shape practice and matching come before games that ask for a quick response.
export const STARTER_ORDER = Object.freeze([
  'archbuilder', 'lettertwins', 'lookalikes', 'tg-tilepairs',
  'soundsnap', 'alefbetrun', 'letterdrop', 'letterchomp',
]);

export function mount(root, ctx) {
  const original = new Map([...GAMES, ...ARCADE_GAMES.map((x) => [x.id, x.title, x.tag])].map(([id, title, hook]) => [id, { id, title, hook }]));
  const displayOrder = new Set([...STARTER_ORDER, ...original.keys()]);
  const items = [{ id: 'wordfinder', title: 'Hebrew Word Finder', hook: 'For people who do not know Hebrew yet. Hear a word, find it and learn it. There are 240 short words.' }, ...Array.from(displayOrder, (id) => original.get(id)).filter(Boolean)];
  const thumbs = [];
  const sections = LEVEL_DESCRIPTIONS.map((intro, i) => {
    const level = i + 1;
    const games = items.filter((item) => LEVEL_BY_GAME[item.id] === level);
    return h('section', { class: 'wf-level-section', 'aria-labelledby': 'wf-level-' + level },
      h('h2', { id: 'wf-level-' + level }, 'Level ' + level + ' of 9', level === 1 ? ' · Start here' : ''),
      h('p', { class: 'muted' }, intro),
      h('ul', { class: 'show-grid wf-game-grid' }, ...games.map(({ id, title, hook }) => {
        const envId = GAME_ENV[HUB_ENV_KEY[id] || id];
        const a = h('a', { class: 'show-tile wf-level-tile' + (id === 'wordfinder' ? ' wf-featured-game' : ''), href: '#/' + id },
          h('span', { class: 'wf-game-level' }, 'LEVEL ' + level + ' / 9'),
          h('span', { class: 'show-tile-title' }, title, ' ', heSpan('מִשְׂחָק')),
          h('span', { class: 'show-tile-hook' }, hook),
          id === 'wordfinder' ? h('span', { class: 'wf-try-first' }, 'Practice five words') : null);
        if (ENV_WEBP.has(id) || CARD_ONLY.has(id)) {
          a.prepend(arcadeThumb(id, a)); // Level 3–9 list: use the card picture already made for this game (including the four More-section copies)
        } else if (envId) thumbs.push({ a, id, envId }); // the game's own scene is the card picture (owner, 2026-11-10: pictures over gold icons)
        else if (ARCADE_GAMES.some((game) => game.id === id)) {
          a.prepend(arcadeThumb(id, a));
        }
        return h('li', {}, a);
      })));
  });
  const article = h('article', { class: 'card wf-games-hub' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'Hebrew Games ', heSpan('מִשְׂחָקִים')),
    h('p', {}, `${hubSummary(items)} New to Hebrew? Begin with Level 1 and follow the levels below at your own pace.`),
    ...sections,
    // D1: the one total, every section counted once (src/games/library.catalog.js via the counts module)
    h('p', { class: 'wf-lab-link gb-all-games' }, h('a', { class: 'btn', href: '#/game-library' }, 'Games Library'), ` Browse all ${GAMES_ALL.total} games by skill, revisit one you’ve played, or try today’s challenge.`),
    h('p', { class: 'wf-lab-link' }, h('a', { class: 'btn', href: '#/lab' }, 'Brain Lab'), ' Three 45-second drills a day that get harder as you improve, with a score for each skill.'),
    arcadeCard(ctx, items.length),
    hanukkahSection(),
    tgCard(),
    g1Section(),
    g2Section(), // lane g2: words by topic
    g3Section(), // lane g3
    g4Section(),
    g5Section(), // lane 5: holiday, Shabbat and prayer games
    moreSection());
  root.replaceChildren(article);
  import('./library.view.js').then((m) => m.decorateHub(article, ctx)).catch(() => {}); // D4/D9: best and last score, state and practice link on each card
  // Card thumbnails from each game's own backdrop art, plus Rimon the mascot
  // beside the title. Approved art only; a game with no approved scene keeps
  // its text-only card, exactly as before.
  loadGameImages({}).then((R) => {
    if (!R || !article.isConnected) return;
    for (const { a, id, envId } of thumbs) {
      const im = imgOf(R, 'id', envId);
      if (im?.src) a.prepend(h('img', { class: 'wf-game-thumb', src: im.src, alt: '', width: im.width, height: im.height, loading: 'lazy' }));
      else if (CARD_ONLY.has(id) || ENV_WEBP.has(id)) a.prepend(arcadeThumb(id, a)); // the card picture made from the game's own art (2026-11-12)
      else a.append(medal('word', id, 56)); // last resort only: no approved scene for this game
    }
    // the same animated Rimon as setup, Learn and the lesson summary (one Rimon system); the corner Rimon steps aside while he is here
    try { const r = rimonInline({ action: 'wave', size: 88, label: 'Rimon waving' }); r.el.classList?.add?.('wf-hub-mascot'); article.insertBefore(r.el, article.children[1] || null); r.play('wave'); } catch { /* the picture is optional */ }
  }).catch(() => {});
  return () => {};
}

/** The game's card picture on a hub tile (every game in tools/images/lane-envs.json has one); other tiles are returned as they are. */
export function withThumb(id, a) {
  try { if (ENV_WEBP.has(id) || CARD_ONLY.has(id)) a.prepend(arcadeThumb(id, a)); } catch { /* the picture is optional; the tile still works */ }
  return a;
}

/** Light WebP card picture from the arcade game's own scene (the main card image; no coin on game cards) (assets/img/arcade-thumbs, made from assets/games/arcade/<id>/env.png
 *  by tools/images/arcade-thumbs.py; 14-27 KB instead of ~850 KB, never precached). Lazy; removes itself if the file is missing. */
export function arcadeThumb(id, card) {
  const b = `assets/img/arcade-thumbs/${id}`;
  return h('img', { class: 'wf-game-thumb wf-arcade-thumb', src: b + '.480.webp', srcset: `${b}.480.webp 480w, ${b}.800.webp 800w`, sizes: '(max-width: 719px) 92vw, 320px', width: 480, height: 180, alt: '', loading: 'lazy', decoding: 'async',
    onerror: (e) => { e.target.remove(); card?.append?.(medal('arcade', id, 56)); } }); // a coin only if the scene is missing
}

/** One section for the Hanukkah games (src/games/hanukkah-*.view.js), each with its level on the same 1 to 5 ladder. */
export function hanukkahSection() {
  return h('section', { class: 'wf-level-section hk-hub', 'aria-labelledby': 'wf-hanukkah-h' },
    h('h2', { id: 'wf-hanukkah-h' }, 'Hanukkah Games ', heSpan('חֲנֻכָּה')),
    h('p', { class: 'muted' }, `${HANUKKAH_GAMES.length} games for the Festival of Lights: two dreidel games, the hanukkiah, party games for the family and word games with Hanukkah words.`),
    h('ul', { class: 'show-grid wf-game-grid' }, ...HANUKKAH_GAMES.map((g) => h('li', {},
      withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
        h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'),
        h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)),
        h('span', { class: 'show-tile-hook' }, g.tag)))))));
}

/** Torah and Hebrew games: one card, beginner to advanced (each game is also in its level below). */
export function tgCard() {
  const bands = [['beginner', 'Beginner: Letters and Numbers'], ['intermediate', 'Intermediate: Words, Families and Verbs'], ['advanced', 'Advanced: Torah, Trope and Holidays']];
  return h('section', { class: 'card wf-tg-card', 'aria-labelledby': 'wf-tg-h' },
    h('h2', { id: 'wf-tg-h' }, 'Torah and Hebrew Games ', heSpan('תּוֹרָה')),
    h('p', { class: 'muted' }, 'From first letters to real Torah verses, prayers and the holidays of the year.'),
    ...bands.map(([band, title]) => h('div', {}, h('h3', {}, title),
      h('ul', { class: 'show-grid wf-game-grid' }, ...TG_GAMES.filter((g) => g.band === band).map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
        h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag)))))))));
}

/** Lane g1: letters, vowels and reading sounds. The catalogue loads with the section, so the hub page stays small. */
export function g1Section() {
  const body = h('div', {}, h('p', { class: 'muted' }, 'Loading the letter and sound games…'));
  const sec = h('section', { class: 'card wf-g1-card', 'aria-labelledby': 'wf-g1-h' }, h('h2', { id: 'wf-g1-h' }, 'Letters, Vowels and Sounds ', heSpan('אוֹת')), body);
  import('./g1-catalog.js').then(({ G1_GAMES, G1_BANDS }) => body.replaceChildren(
    h('p', { class: 'muted' }, `${G1_GAMES.length} games for first readers: letter shapes and strokes, sounds and dots, vowels, syllables and whole words.`),
    ...G1_BANDS.map(([band, title]) => h('div', {}, h('h3', {}, title), h('ul', { class: 'show-grid wf-game-grid' }, ...G1_GAMES.filter((g) => g.band === band).map((g) => h('li', {},
      withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id }, h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'),
        h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag))))))))))
    .catch(() => body.replaceChildren(h('p', { class: 'muted' }, 'These games did not load. Check the connection and open this page again.')));
  return sec;
}

/** Lane g2: the words-by-topic games in one section, grouped by band. The catalogue (src/games/g2-catalog.js) loads on demand. */
export function g2Section() {
  const body = h('div', {});
  import('./g2-catalog.js').then(({ G2_GAMES }) => body.replaceChildren(...[['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['upper', 'Upper Intermediate']].map(([band, name]) => h('div', {}, h('h3', {}, name),
    h('ul', { class: 'show-grid wf-game-grid' }, ...G2_GAMES.filter((g) => g.band === band).map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
      h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'), h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag)))))))))).catch(() => {});
  return h('section', { class: 'wf-level-section g2-hub', 'aria-labelledby': 'wf-g2-h' }, h('h2', { id: 'wf-g2-h' }, 'Word Games by Topic ', heSpan('מִלָּה')),
    h('p', { class: 'muted' }, 'Food, home, the body, family, colours, animals, clothes, weather, school, work and places: twenty games for everyday words.'), body);
}

/** Lane g3: Grammar in Action games, one section; the catalogue (src/games/g3-catalog.js) loads when the hub opens, not at install. */
export function g3Section() {
  const list = h('div', {}, h('p', { class: 'muted' }, 'Loading the grammar games…'));
  import('./g3-catalog.js').then(({ G3_GAMES, G3_BANDS }) => list.replaceChildren(...G3_BANDS.map(([band, title]) => h('div', {}, h('h3', {}, title),
    h('ul', { class: 'show-grid wf-game-grid' }, ...G3_GAMES.filter((g) => g.band === band).map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
      h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'), h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag)))))))))).catch(() => list.replaceChildren(h('p', { class: 'muted' }, 'The grammar games couldn’t load. Reopen the games page when you’re online.')));
  return h('section', { class: 'card wf-g3-card', 'aria-labelledby': 'wf-g3-h' },
    h('h2', { id: 'wf-g3-h' }, 'Grammar in Action'),
    h('p', { class: 'muted' }, 'Twenty games on how Hebrew works: verb tenses and patterns, person endings, "the", agreement, numbers, questions, "not", word order and two-noun chains.'), list);
}

/** Lane 4 (g4): Everyday Israel games, one section; the catalogue (src/games/g4-catalog.js) loads after the hub paints. */
export function g4Section() {
  const list = h('ul', { class: 'show-grid wf-game-grid' });
  const sec = h('section', { class: 'wf-level-section g4-hub', 'aria-labelledby': 'wf-g4-h' },
    h('h2', { id: 'wf-g4-h' }, 'Everyday Israel ', heSpan('יִשְׂרָאֵל')),
    h('p', { class: 'muted' }, 'Practice the Hebrew you’ll use to greet someone, catch a bus, order at a café or shop at the shuk.'), list);
  import('./g4-catalog.js').then(({ G4_GAMES }) => list.replaceChildren(...G4_GAMES.map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
    h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'), h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag))))))).catch(() => {});
  return sec;
}

/** Lane 5 (g5): holiday, Shabbat and prayer games. The catalogue is loaded on demand (src/games/g5-catalog.js), so the hub stays small. */
export function g5Section() {
  const list = h('ul', { class: 'show-grid wf-game-grid' });
  const sec = h('section', { class: 'wf-level-section g5-hub', 'aria-labelledby': 'wf-g5-h' },
    h('h2', { id: 'wf-g5-h' }, 'Holidays, Shabbat and Prayer ', heSpan('חַגִּים')), h('p', { class: 'muted' }, 'Games through the Jewish year, from Rosh Hashanah to Shavuot, with Shabbat and the siddur.'), list);
  import('./g5-catalog.js').then(({ G5_GAMES }) => list.replaceChildren(...G5_GAMES.map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
    h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'), h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag))))))).catch(() => sec.remove());
  return sec;
}

/** Lane games-books (12 Nov): the new builder, sprint, listening and two-player games (src/games/more-catalog.js). */
export function moreSection() {
  return h('section', { class: 'wf-level-section gb-more-hub', 'aria-labelledby': 'wf-more-h' },
    h('h2', { id: 'wf-more-h' }, 'More Games: Builders, Sprints, Listening and Two Players'),
    h('p', { class: 'muted' }, 'Build words from a root, race the clock with your lesson words, play by ear, or pass one device between two players.'),
    h('ul', { class: 'show-grid wf-game-grid' }, ...MORE_GAMES.map((g) => h('li', {}, withThumb(g.id, h('a', { class: 'show-tile wf-level-tile', href: '#/' + g.id },
      h('span', { class: 'wf-game-level' }, 'LEVEL ' + g.level + ' / 5'), h('span', { class: 'show-tile-title' }, g.title, ' ', heSpan(g.titleHe)), h('span', { class: 'show-tile-hook' }, g.tag)))))));
}

const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const numWord = (n) => NUM_WORDS[n] || String(n);
/** "55 games across 9 levels." — counted from the catalogue, never typed (M-08: the old typed count went stale). */
export function hubSummary(items) {
  const shown = items.filter((x) => LEVEL_BY_GAME[x.id] >= 1 && LEVEL_BY_GAME[x.id] <= LEVEL_DESCRIPTIONS.length);
  const levels = new Set(shown.map((x) => LEVEL_BY_GAME[x.id])).size;
  // One number for "how many games" everywhere (25 Nov 2026 audit saw 22, 67 and 186 on three pages): the whole catalogue first,
  // then how many of them sit on the level path.
  const all = GAMES_ALL?.total || shown.length;
  return all > shown.length ? `${all} games in all; ${shown.length} of them are on the ${levels}-level path below.` : `${shown.length} games across ${levels} levels.`;
}
/** The arcade strip: today's featured quick game, the learner's streak, and the count of arcade games. */
function arcadeCard(ctx, total = 0) {
  const today = gameOfTheDay(ARCADE_GAMES.map((x) => x.id), dayKey());
  const game = ARCADE_GAMES.find((x) => x.id === today) || ARCADE_GAMES[0];
  let arc = null; try { arc = ctx?.store?.get?.(ARCADE_KEY) || null; } catch { arc = null; }
  const streak = arc?.streak || 0;
  return h('section', { class: 'card wf-arcade-card', 'aria-labelledby': 'wf-arcade-h' },
    h('h2', { id: 'wf-arcade-h' }, 'Arcade · today\'s game'),
    h('p', {}, h('a', { class: 'btn', href: '#/' + game.id + '?daily=1' }, game.title, h('span', { style: 'margin-inline-start:.45em' }, heSpan(game.titleHe))), ' ', h('span', { class: 'muted' }, game.tag + '. Same board for everyone today; play it as the daily challenge.')),
    h('p', { class: 'muted' }, streak ? `Your arcade streak: ${streak} day${streak === 1 ? '' : 's'}. Play any arcade game today to keep it.` : `Play any arcade game today to start a streak. ${ARCADE_GAMES.length}${total ? ` of the ${total}` : ''} games here are quick arcade games, each with ${numWord(ARCADE_STEPS.length)} rounds of difficulty, and badges for bests and perfect rounds.`));
}
