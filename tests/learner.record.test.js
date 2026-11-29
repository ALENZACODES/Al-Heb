// The learner record (src/lib/learner.js): one learner, seeded only through the app's own write paths, then every page that
// prints a number about that learner is mounted against the same store and checked against the one record.
//
// This is the guard the four deep reviews asked for: "each surface still keeps its own version of the truth". A page that
// starts counting its own way fails here, in the test run, instead of in the next review.
import './retention/_helpers.js';
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { N, tick } from './torahread.fakedom.js';
N.prototype.remove = function remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); };
N.prototype.contains = function contains(n) { for (let x = n; x; x = x.parent) if (x === this) return true; return false; };
globalThis.document.addEventListener ||= () => {}; globalThis.document.removeEventListener ||= () => {};

const NOW = new Date('2026-11-11T15:00:00').getTime(), DAY = 86400000; // a Wednesday afternoon, Toronto
mock.timers.enable({ apis: ['Date'], now: NOW });

const A = await import('../src/curriculum/actions.js');
const { byId, lessons } = await import('../src/curriculum/lessons.js');
const S = await import('../src/games/scores.js');
const C = await import('../src/lib/counts.js');
const L = await import('../src/lib/learner.js');
const X = await import('../src/retention/xp.js');
const { defaults } = await import('../src/retention/state.js');
const { retention } = await import('../src/retention/boot.js');
const { allGames } = await import('../src/games/library.catalog.js');
const { statModel, walletModel } = await import('../src/shell/statbar.js');
const { t: tr } = await import('../src/shell/i18n.js');

const subs = [];
const m = {};
const store = { m, get: (k, d) => (k in m ? m[k] : d), set: (k, v) => { m[k] = JSON.parse(JSON.stringify(v)); for (const f of subs) f(k, v); }, subscribe: (f) => { subs.push(f); return () => {}; } };
const settings = { get: (k) => (k === 'goal' ? 'read' : k === 'voice' ? 'f' : k === 'congregation' ? 'israeli' : undefined), set() { return []; }, subscribe() { return () => {}; } };
const said = [];
const doc = { dispatchEvent: (e) => { if (e.type === 'alef:retention-say') said.push(e.detail.text); return true; }, querySelector: () => null, addEventListener() {}, hidden: false };
const g = { document: doc, location: { hash: '#/' }, setTimeout: () => 0, clearTimeout() {} };
const ctx0 = { store, settings };
const GAMES = allGames();
const record = () => L.learnerRecord(store, Date.now(), { lessons, games: GAMES });
let R = null;

// ---------- pure helpers ----------
test('lessonIdOfHash and paysLesson: an award is matched to its lesson by id, never by a longer id that starts the same', () => {
  assert.equal(L.lessonIdOfHash('#/learn?lesson=r03'), 'r03');
  assert.equal(L.lessonIdOfHash('#/learn?lesson=r03&testout=1'), 'r03');
  assert.equal(L.lessonIdOfHash('#/learn?track=read&lesson=il01'), 'il01');
  assert.equal(L.lessonIdOfHash('#/intermediate/I-04'), 'I-04');
  assert.equal(L.lessonIdOfHash('#/firstday'), ''); assert.equal(L.lessonIdOfHash(''), ''); assert.equal(L.lessonIdOfHash(null), '');
  const day = '2026-11-11';
  assert.ok(L.paysLesson(`lesson|#/learn?lesson=r03|${day}|0`, 'r03', day));
  assert.ok(L.paysLesson(`lesson|#/learn?lesson=r03|${day}|1`, 'r03', day));
  assert.ok(L.paysLesson(`round|#/learn?lesson=r03|4200|${day}`, 'r03', day));
  assert.ok(L.paysLesson(`quick|r03|${day}`, 'r03', day)); assert.ok(L.paysLesson(`recon|r03|${day}`, 'r03', day));
  assert.ok(!L.paysLesson(`lesson|#/learn?lesson=r031|${day}|0`, 'r03', day), 'r031 is another lesson');
  assert.ok(!L.paysLesson(`lesson|#/learn?lesson=r03|2026-11-10|0`, 'r03', day), 'yesterday');
  assert.ok(!L.paysLesson(`review|word:r03:1|${day}`, 'r03', day), 'a review is not a lesson payout');
});

test('owedToday: lessons first finished today with no payout; yesterday and paid lessons are not owed', () => {
  const completed = { r01: NOW - DAY, r02: NOW - 1000, r03: NOW - 2000, bad: 'x' };
  assert.deepEqual(L.owedToday(completed, [], NOW), ['r02', 'r03']);
  assert.deepEqual(L.owedToday(completed, ['lesson|#/learn?lesson=r02|2026-11-11|0'], NOW), ['r03']);
  assert.deepEqual(L.owedToday(completed, ['recon|r02|2026-11-11', 'quick|r03|2026-11-11'], NOW), []);
  assert.deepEqual(L.owedToday(null, null, NOW), []);
});

test('reconcileLessons: pays base XP once per owed lesson and counts it as a finished lesson', () => {
  const r0 = defaults(NOW, 'test');
  const out = X.reconcileLessons(r0, ['r02', 'r03'], NOW);
  assert.deepEqual(out.paid, ['r02', 'r03']);
  assert.equal(out.xp, 2 * X.XP.lesson);
  assert.equal(out.rec.lessonsFinished, 2);
  assert.equal(C.xpToday(out.rec, NOW), 2 * X.XP.lesson);
  const again = X.reconcileLessons(out.rec, ['r02', 'r03'], NOW);
  assert.deepEqual(again.paid, []); assert.equal(again.xp, 0); assert.equal(again.rec, out.rec);
  assert.deepEqual(L.owedToday({ r02: NOW, r03: NOW }, out.rec.xp.recentIds, NOW), []);
});

// ---------- one learner, through the real write paths ----------
test('seed: lessons, a watched finish, a finish nobody watched, reviews and games', async () => {
  await A.completeLesson(ctx0, byId.r01, NOW - DAY);
  await A.completeLesson(ctx0, byId.r02, NOW - DAY + 1000);
  R = retention(ctx0, g);
  R.rollover();
  assert.deepEqual(record().lessons.owed, [], 'yesterday\'s lessons are not owed today');
  const xp0 = record().xp.today;

  // a watched finish: the lesson is saved, then its end card reaches the rewards code
  await A.completeLesson(ctx0, byId.r03, NOW - 3600000);
  g.location.hash = '#/learn?lesson=r03';
  assert.deepEqual(record().lessons.owed, ['r03']);
  const out = R.lessonFinished({ kind: 'lesson', accuracy: 1, title: 'Lamed' });
  assert.ok(out && out.xp >= X.XP.lesson, 'paid with its accuracy bonus');
  assert.deepEqual(record().lessons.owed, []);
  assert.deepEqual(R.reconcile(), [], 'nothing left to reconcile after a watched finish');
  const afterWatched = record().xp.today;
  assert.equal(afterWatched, xp0 + out.xp);

  // a finish nobody watched (the First 10 Minutes page, a closed tab, or the first seconds after loading)
  await A.completeLesson(ctx0, byId.il01, NOW - 1800000);
  assert.deepEqual(record().lessons.owed, ['il01']);
  g.location.hash = '#/learn?lesson=il01';
  R.routeShown();
  assert.deepEqual(record().lessons.owed, ['il01'], 'the lesson on screen is left to its own end card');
  g.location.hash = '#/';
  R.routeShown();
  assert.deepEqual(record().lessons.owed, [], 'paid from the lesson record on the next page');
  assert.equal(record().xp.today, afterWatched + X.XP.lesson, 'base XP, once');
  R.routeShown(); R.rollover();
  assert.equal(record().xp.today, afterWatched + X.XP.lesson, 'never twice');
  // a late end card for a lesson the record already paid does not pay again
  g.location.hash = '#/learn?lesson=il01';
  assert.equal(R.lessonFinished({ kind: 'lesson', accuracy: 1 }), null);
  assert.equal(record().xp.today, afterWatched + X.XP.lesson);
  g.location.hash = '#/';

  for (const id of Object.keys(store.get('srs.cards')).slice(0, 3)) await A.rateCard(ctx0, id, 3, NOW - 600000);
  S.recordScore(store, 'tg-numerals', 80, 3, NOW - 500000);
  S.recordScore(store, 'letterchomp', 35, 1, NOW - 400000);
  S.recordScore(store, 'quizladder', 10, 0, NOW - 300000);
});

test('the record: every fact agrees with the primary stores', () => {
  const r = record();
  assert.equal(r.day, '2026-11-11');
  assert.deepEqual([r.lessons.done, r.lessons.today, r.lessons.reading.done, r.lessons.israel.done], [4, 2, 3, 1]);
  assert.equal(r.lessons.reading.total, C.LESSONS.reading); assert.equal(r.lessons.israel.total, C.LESSONS.israel);
  assert.equal(R.get().lessonsFinished, 4, 'the rewards record counts the same lessons');
  assert.ok(r.streak.activeToday, 'a lesson finished today makes today count');
  assert.equal(r.streak.count, 2); // yesterday and today
  assert.equal(r.reviews.reviewedToday, 3);
  assert.equal(r.reviews.lessonDue, C.reviewsDue(store.get('srs.cards'), NOW));
  assert.deepEqual([r.games.played, r.games.mastered, r.games.rounds, r.games.total], [3, 1, 3, GAMES.length]);
  assert.equal(r.xp.today, C.xpToday(store.get('retention.v1'), NOW));
  assert.ok(r.xp.today >= 2 * X.XP.lesson);
  assert.equal(r.gems, R.get().gems.balance);
  assert.ok(Object.isFrozen(r));
});

// ---------- every page prints the record's numbers ----------
const num = (text, re, what) => { const mm = re.exec(text); assert.ok(mm, `${what}: no match for ${re} in "${text.slice(0, 160)}…"`); return mm.slice(1).map(Number); };
async function page(path, extra = {}, wait = 500) {
  const mod = await import(path); const root = new N('main');
  const un = await mod.mount(root, { store, settings, hasRoute: () => true, route() {}, query: {}, params: {}, t: tr, installPrompt: { available: () => false }, ...extra });
  await tick(wait);
  return { root, text: root.textContent, un: () => { try { un?.(); } catch { /* view teardown is not under test */ } } };
}

test('header: streak, minutes and gems are the record', () => {
  const r = record();
  const sm = statModel({ streak: store.get('streak'), dailyGoal: store.get('onboarding.v1.dailyGoal'), now: NOW });
  assert.deepEqual([sm.count, sm.todayMin, sm.goalMin], [r.streak.count, r.minutes.today, r.minutes.goal]);
  assert.equal(walletModel({ retention: store.get('retention.v1'), now: NOW }).gems, r.gems);
});

test('Learn: lessons done on the track, reviews due and the streak are the record', async () => {
  const r = record(), p = await page('../src/curriculum/learn.view.js');
  assert.deepEqual(num(p.text, /(\d+) \/ (\d+) lessons done/, 'Learn lessons'), [r.lessons.reading.done, r.lessons.reading.total]);
  assert.deepEqual(num(p.text, /(\d+) reviews? due/, 'Learn reviews'), [r.reviews.lessonDue]);
  assert.deepEqual(num(p.text, /Streak: (\d+) days?/, 'Learn streak'), [r.streak.count]);
  p.un();
});

test('Progress: lessons, reviews, the three daily goals, the streak, minutes and games are the record', async () => {
  const r = record(), p = await page('../src/progress/progress.view.js', {}, 1800);
  assert.deepEqual(num(p.text, /Lessons done: (\d+) of (\d+) on the reading path/, 'Progress lessons'), [r.lessons.reading.done, r.lessons.reading.total]);
  assert.deepEqual(num(p.text, /(\d+) review cards? (?:are|is) due/, 'Progress reviews'), [r.reviews.lessonDue]);
  assert.deepEqual(num(p.text, /Today: (\d+) of (\d+) minutes · (\d+) of (\d+) XP · (\d+) of (\d+) review cards\./, 'Progress today line'),
    [r.minutes.today, r.minutes.goal, r.xp.today, r.xp.goal, r.reviews.reviewedToday, r.reviews.cardGoal]);
  assert.deepEqual(num(p.text, /(\d+)day streak(\d+)\/(\d+)minutes today/, 'Progress header'), [r.streak.count, r.minutes.today, r.minutes.goal]);
  assert.deepEqual(num(p.text, /(\d+) games? played of (\d+), (\d+) mastered, (\d+) rounds? in all/, 'Progress games'), [r.games.played, r.games.total, r.games.mastered, r.games.rounds]);
  assert.deepEqual(num(p.text, /you finished (\d+) new lessons? today/, 'Progress lessons today'), [r.lessons.today]);
  // the streak and the week's counted days agree: two days in a row means two counted days this week
  assert.deepEqual(num(p.text, /(\d+) of 7 days counted for your streak/, 'Progress week days'), [Math.min(r.streak.count, 4)]); // Sunday to Wednesday so far
  assert.deepEqual(num(p.text, /(\d+) cards? reviewed/, 'Progress week cards'), [r.reviews.reviewedToday]);
  // the weekly minutes floor counts today's measured time only: a passed lesson does not turn into five minutes
  const [floor] = num(p.text, /At least (\d+) minutes? engaged/, 'Progress minutes floor');
  assert.equal(floor % 5, r.minutes.today % 5, 'today adds its measured minutes, not a flat five');
  p.un();
});

test('Games Library: played and mastered are the record, over the same catalogue Progress counts', async () => {
  const r = record(), p = await page('../src/games/library.view.js');
  assert.deepEqual(num(p.text, /On this device: (\d+) played, (\d+) mastered/, 'Library'), [r.games.played, r.games.mastered]);
  assert.deepEqual(num(p.text, /Showing (\d+) of (\d+) games/, 'Library total'), [r.games.total, r.games.total]);
  p.un();
});

test('Awards: game badges are the record, and the Daily Goal medallion follows the measured minutes the header shows', async () => {
  const r = record(), p = await page('../src/awards/gallery.view.js', {}, 900);
  assert.deepEqual(num(p.text, /Plus (\d+) game badges?/, 'Awards game badges'), [r.games.badges]);
  const goal = p.root.all((n) => n.attrs && n.attrs['data-badge'] === 'goal-met')[0];
  assert.ok(goal, 'Daily Goal medallion drawn');
  assert.equal(goal.attrs['data-state'], r.minutes.met ? 'earned' : 'locked', `header shows ${r.minutes.today} of ${r.minutes.goal} minutes`);
  const first = p.root.all((n) => n.attrs && n.attrs['data-badge'] === 'first-day')[0];
  assert.equal(first.attrs['data-state'], 'earned', 'a passed lesson is a completed study day');
  assert.doesNotMatch(first.textContent, /at least 5 engaged minutes/, 'and the medallion does not claim five minutes of study for it');
  // practice medallions follow the same games record as the Games Library: any game with a saved play counts
  const badge = (id) => p.root.all((n) => n.attrs && n.attrs['data-badge'] === id)[0];
  assert.equal(badge('game-session').attrs['data-state'], r.games.played >= 1 ? 'earned' : 'locked', `${r.games.played} games played`);
  assert.equal(badge('game-return').attrs['data-state'], 'locked', 'no game has been played twice');
  assert.doesNotMatch(p.text, /Only these five games/);
  assert.doesNotMatch(p.text, /Approved artwork: none yet/);
  p.un();
});

test('Daily page: XP today, the goal and the streak are the record', async () => {
  const r = record(), p = await page('../preview/loops/daily.view.js', {}, 900);
  assert.deepEqual(num(p.text, /(\d+) of (\d+) XP today/, 'Daily XP'), [r.xp.today, r.xp.goal]);
  assert.deepEqual(num(p.text, /Best streak: (\d+) days?/, 'Daily best streak'), [r.streak.best]);
  p.un();
});

test('the rewards record and the lesson record never disagree about how many lessons are finished', () => {
  const r = record(), rec = R.get();
  assert.equal(rec.lessonsFinished, r.lessons.done);
  assert.equal(C.lessonsFinished(C.read(store).completed), r.lessons.done);
  assert.equal(R.status().count, r.streak.count, 'one streak');
});

test('Home: the lesson cards due and the XP goal card are the record', async () => {
  const r = record(), p = await page('../src/shell/home.view.js', {}, 1500);
  assert.deepEqual(num(p.text, /(\d+) lesson cards? due/, 'Home reviews'), [r.reviews.lessonDue]);
  p.un();
  // the XP goal card on Home draws retention/xp.js goalProgress, which is counts.js xpGoal: the sentence it prints
  const gp = X.goalProgress(R.get(), NOW);
  assert.deepEqual([gp.xp, gp.goal], [r.xp.today, r.xp.goal]);
  assert.deepEqual(num(C.xpGoal(store.get('retention.v1'), NOW).text, /(\d+) of (\d+) XP today/, 'Home XP sentence'), [r.xp.today, r.xp.goal]);
});

test('Shop: gems, the streak, total XP, lessons finished and the best streak are the record', async () => {
  const r = record(), p = await page('../src/retention/shop.view.js', {}, 900);
  assert.deepEqual(num(p.text, /You have (\d+) gems/, 'Shop gems'), [r.gems]);
  assert.deepEqual(num(p.text, /(\d+) days? in a row/, 'Shop streak'), [r.streak.count]);
  assert.deepEqual(num(p.text, /Total XP(\d+)Lessons finished(\d+)Best streak(\d+) days?/, 'Shop numbers'), [r.xp.total, r.lessons.done, r.streak.best]);
  p.un();
});

test('League: the door opens on the same lesson count the record holds', async () => {
  const r = record(), p = await page('../src/retention/league.view.js', {}, 600);
  if (r.lessons.done < 5) assert.match(p.text, /Leagues open after 5 lessons/); else assert.doesNotMatch(p.text, /Leagues open after 5 lessons/);
  p.un();
});

test('Calendar: today is marked Studied exactly when the record says today counts', async () => {
  const r = record(), p = await page('../src/curriculum/calendar.view.js', {}, 1200);
  const today = /Wednesday 11 November 2026, 1 Kislev 5787(.*?)opens the day page/.exec(p.text);
  assert.ok(today, 'today is on the calendar');
  assert.equal(/\bStudied\b/.test(today[1]), r.streak.activeToday);
  const yesterday = /Tuesday 10 November 2026, 30 Cheshvan 5787(.*?)opens the day page/.exec(p.text);
  assert.ok(yesterday && /\bStudied\b/.test(yesterday[1]), 'yesterday, when two lessons were finished, is marked too');
  p.un();
});

test('a long review session cannot make a paid lesson payable again', () => {
  const finished = { r03: NOW };
  let rec = X.reconcileLessons(defaults(NOW, 'check'), ['r03'], NOW).rec;
  for (let i = 0; i < 310; i++) rec = X.award(rec, { awardId: 'review-' + i, kind: 'review', amount: 1, now: NOW }).rec;
  assert.ok(!rec.xp.recentIds.some((id) => id.startsWith('recon|')));
  assert.deepEqual(L.owedToday(finished, rec.xp, NOW), []);
});
