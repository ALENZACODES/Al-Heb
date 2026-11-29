// @ts-check
// The learner record: every number a screen shows about this learner, derived in one place from the primary stores.
//
// Why this exists (28 Nov 2026 review, four rounds running): "individual fixes land; the shared state layer underneath them
// doesn't ... each surface still keeps its own version of the truth." The numbers themselves were already counted in
// src/lib/counts.js; what was missing is (1) one record that every surface can be checked against, and (2) the rule that a fact
// is stored once and everything else is derived from it.
//
// Primary stores (each written by one owner; tests/learner.ownership.test.js keeps it that way):
//   curriculum.progress   which lessons are done and when             (src/curriculum/actions.js)
//   srs.cards, srs.vocab, israel.cards   review cards                 (curriculum, vocabulary and Israel decks)
//   streak                engaged time today and the days that counted (src/curriculum/streak.js through its callers)
//   retention.v1          XP, gems, hearts and what has been paid for  (src/retention/state.js)
//   games.scores.v1, games.<id>.v1   plays, bests and stars           (src/games/scores.js, each game)
//
// Derived, never stored a second time:
//   lessons today, lessons by track        from curriculum.progress
//   "a lesson was finished today" -> today counts for the streak, and its XP is owed   (owedToday, used by src/retention/boot.js)
//   games played / mastered                from the ledger and each game's own record
//
// Nothing here writes. tests/learner.record.test.js mounts the real pages against one store and checks that each prints the
// numbers this record holds.
import { readCounts, read, KEYS, LESSONS, dayKey, xpToday, lessonsDoneIn, reviewsDue, gamesProgress } from './counts.js';
import { readGameState, SCORES_KEY } from '../games/scores.js';

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const nat = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
const toMs = (t) => (typeof t === 'string' ? Date.parse(t) : Number(t));
export const ISRAEL_CARDS_KEY = 'israel.cards';
export const ARCADE_KEY = 'games.arcade.v1';

/** The lesson id a lesson route's hash names: '#/learn?lesson=r03' -> 'r03', '#/intermediate/I-04' -> 'I-04'; '' for any other hash. */
export function lessonIdOfHash(hash) {
  const h = String(hash || '');
  const q = /[?&]lesson=([\w-]+)/.exec(h); if (q) return q[1];
  const p = /^#\/intermediate\/([\w-]+)/.exec(h); return p ? p[1] : '';
}
/** True when an XP award id (retention.v1 xp.recentIds) is a payout for lesson `id` on `day`. */
export function paysLesson(awardId, id, day) {
  const a = String(awardId || '');
  if (a === `recon|${id}|${day}` || a === `quick|${id}|${day}`) return true;
  if (!/^(lesson|round)\|/.test(a) || !a.includes(`|${day}`)) return false;
  return lessonIdOfHash(a.split('|')[1]) === id;
}
/**
 * Lessons first finished today (curriculum.progress) that no XP award covers yet. The lesson record is the fact; a payout that
 * was missed (the page closed on the end card, or the lesson ended before the rewards code had loaded) is owed, not lost.
 * @param {any} completed curriculum.progress.completed @param {string[]} recentIds retention.v1 xp.recentIds @returns {string[]}
 */
export function owedToday(completed, recentIds, now = Date.now()) {
  const day = dayKey(now), ids = Array.isArray(recentIds) ? recentIds : [];
  return Object.entries(obj(completed)).filter(([, t]) => { const n = toMs(t); return Number.isFinite(n) && n > 0 && dayKey(n) === day; })
    .map(([id]) => id).filter((id) => !ids.some((a) => paysLesson(a, id, day))).sort();
}

/**
 * The days that were studied, for any screen that marks days (the Calendar): the days the streak record counted, plus every day a
 * lesson was finished. A finished lesson is a fact of its own, so its day shows as studied even when the streak record of that day
 * was written by an older version or never written at all.
 * @param {any} streakRaw the stored streak record @param {any} completed curriculum.progress.completed @returns {Set<string>} ISO dates
 */
export function studiedDays(streakRaw, completed) {
  const out = new Set();
  for (const d of Array.isArray(obj(streakRaw).doneDates) ? obj(streakRaw).doneDates : []) if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) out.add(d);
  for (const t of Object.values(obj(completed))) { const n = toMs(t); if (Number.isFinite(n) && n > 0) out.add(dayKey(n)); }
  return out;
}

/** Game badges earned in the arcade games (games.arcade.v1), the one number the arcade, Awards and the record show. */
export function arcadeBadges(store) { try { return nat(obj(store?.get?.(ARCADE_KEY)).totalBadges); } catch { return 0; } }

/**
 * Games played and mastered, by the one rule (src/games/scores.js gameState), for the Games Library, Progress and Awards.
 * @param {{get:Function}} store @param {{id:string}[]} games the catalogue (src/games/library.catalog.js allGames())
 */
export function gamesRecord(store, games) {
  let led = {}; try { led = obj(store?.get?.(SCORES_KEY)); } catch { led = {}; }
  const list = Array.isArray(games) ? games : [];
  const states = Object.fromEntries(list.map((g) => [g.id, readGameState(store, g.id, led)]));
  const p = gamesProgress(states);
  const badges = arcadeBadges(store);
  return { total: list.length, played: p.played, mastered: p.mastered, rounds: Object.values(states).reduce((n, s) => n + nat(s && s.plays), 0), badges, states, ledger: led };
}

/**
 * Everything at once. `opts.lessons` (the lesson list) adds the per-track counts; `opts.games` (the catalogue) adds the games.
 * @param {{get:Function}} store @param {number} [now] @param {{lessons?:{id:string,track:string}[], games?:{id:string}[], cardGoal?:number}} [opts]
 */
export function learnerRecord(store, now = Date.now(), opts = {}) {
  const s = read(store), c = readCounts(store, now), day = dayKey(now);
  const g = (k) => { try { return store?.get?.(k) ?? null; } catch { return null; } };
  const israel = obj(g(ISRAEL_CARDS_KEY));
  const reviewed = new Set();
  for (const [id, card] of [...Object.entries(obj(s.cards)), ...Object.entries(obj(s.vocab))]) if (card && card.lastReview && dayKey(toMs(card.lastReview)) === day) reviewed.add(id);
  const goal = obj(obj(g(KEYS.progressState)).goal);
  const target = Number.isInteger(goal.target) && goal.target > 0 ? goal.target : (opts.cardGoal || 10);
  const ret = obj(s.retention);
  const lessons = opts.lessons || null;
  return Object.freeze({
    day,
    xp: { today: c.xp.xp, goal: c.xp.goal, total: nat(obj(ret.xp).total), done: c.xp.done },
    minutes: { today: c.minutes.min, goal: c.minutes.goal, met: c.minutes.met },
    streak: c.streak,
    lessons: {
      done: c.lessonsFinished, today: c.lessonsToday,
      reading: lessons ? { done: lessonsDoneIn(s.completed, lessons, 'read'), total: LESSONS.reading } : null,
      israel: lessons ? { done: lessonsDoneIn(s.completed, lessons, 'israel'), total: LESSONS.israel } : null,
      owed: owedToday(s.completed, obj(ret.xp).recentIds, now),
    },
    reviews: { lessonDue: c.reviewsDue, wordsDue: c.wordsDue, israelDue: reviewsDue(israel, now), reviewedToday: reviewed.size, cardGoal: target },
    games: opts.games ? (({ states, ledger, ...rest }) => rest)(gamesRecord(store, opts.games)) : null,
    gems: c.gems, hearts: c.hearts, books: c.booksFinished,
    xpTodayRaw: xpToday(s.retention, now),
  });
}
