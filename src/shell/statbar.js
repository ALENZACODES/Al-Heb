// Header stat bar: the streak flame and today's minutes against the learner's daily goal, on every main screen,
// the way a language app keeps both in sight. Reads the shared streak record (src/curriculum/streak.js, written by the
// engaged-time engine in src/morning/engage.js) and the daily goal chosen at setup (onboarding.v1.dailyGoal).
// Nothing here writes to the store. Hidden until setup is done, in calm mode, when the learner hides streaks in Settings,
// and inside full-screen players (lesson, setup), where body classes hide the whole header.
import { h } from './ui.js';
// The ONE header counter group (S-12, S-02): streak, minutes, gems and hearts, on every page, from src/lib/counts.js. The retention
// module adds only the league cup beside it, so no counter is drawn twice and none waits for a late module.
import { STREAK_KEY } from '../curriculum/dom.js';
import { gameState } from '../games/scores.js';
import { KEYS, SERVICE_KEYS, servicePrayers, followedPrayerIds, reviewGoal, minutesToday, streakNow, minutesGoal, gemsOf, heartsOf, gemsText, streakText } from '../lib/counts.js';
const DAILY_GOAL_KEY = KEYS.dailyGoal;

/**
 * @param {{streak?:any, dailyGoal?:any, now?:number|Date}} o
 * @returns {{count:number, lit:boolean, rest:boolean, todayMin:number, goalMin:number, pct:number, met:boolean, streakLabel:string, goalLabel:string}}
 */
export function statModel({ streak = null, dailyGoal = null, now = Date.now() } = {}) {
  const p = streakNow(streak, now), mg = minutesGoal(streak, dailyGoal, now);
  const goalMin = mg.goal, todayMin = mg.min, pct = mg.pct, met = mg.met;
  const count = p.count, lit = p.activeToday && count > 0;
  // Each spoken name starts with the number the chip shows (WCAG 2.5.3 label in name): "0" -> "0-day streak...", "3/10" -> "3/10 minutes today...".
  const streakLabel = count === 0 ? `${streakText(0)}. Study 5 minutes today to start one.`
    : `${streakText(count)}${lit ? ', today counts' : p.restToday ? ', today is a rest day' : '. Study 5 minutes today to keep it'}.`;
  const goalLabel = p.restToday ? `${mg.short} minutes today. Today is a rest day: minutes are not counted.` : `${mg.short} minutes today${met ? ', daily goal met' : ''}.`;
  return { count, lit, rest: p.restToday, todayMin, goalMin, pct, met, streakLabel, goalLabel };
}
/** Gems and hearts for the same bar (retention.v1). Shown once the learner has earned something, never in calm mode. */
export function walletModel({ retention = null, now = Date.now() } = {}) {
  const r = retention && typeof retention === 'object' ? retention : {};
  const earned = (Number(r.xp?.total) || 0) > 0 || (Number(r.lessonsFinished) || 0) > 0 || gemsOf(r) > 0;
  const gems = gemsOf(r), hearts = heartsOf(r, now);
  return { show: earned, gems, gemsLabel: `${gemsText(gems)}. Open the shop.`, hearts: hearts.n, heartsMax: hearts.max, heartsOn: earned && hearts.on, heartsLabel: `${hearts.n} of ${hearts.max} hearts. Open the shop.` };
}
/** Whether the gems and hearts chips show. @param {any} settings */
export function walletWanted(settings) {
  try { return settings?.get?.('calmMode') !== true; } catch { return true; }
}

/** Whether the bar shows at all. @param {any} settings */
export function statbarWanted(settings) {
  try { return settings?.get?.('onboarded') === true && settings.get('calmMode') !== true && settings.get('showStreak') !== false; } catch { return false; }
}

/** Mount into the site header. Returns { refresh(), destroy() }. @param {{store:any, settings:any, doc?:Document, now?:()=>number}} o */
export function mountStatbar({ store, settings, doc = globalThis.document, now = () => Date.now() }) {
  const header = doc?.querySelector?.('.site-header');
  if (!header) return { refresh() {}, destroy() {} };
  const flameN = h('span', { class: 'stat-n' }, '0');
  const ringN = h('span', { class: 'stat-n' }, '0');
  const streakChip = h('a', { class: 'stat-chip stat-streak', href: '#/progress', id: 'stat-streak' }, h('span', { class: 'stat-flame', 'aria-hidden': 'true' }), flameN);
  const goalChip = h('a', { class: 'stat-chip stat-goal', href: '#/learn', id: 'stat-goal' }, h('span', { class: 'stat-ring', 'aria-hidden': 'true' }), ringN);
  const gemsN = h('span', { class: 'stat-n' }, '0'), heartsN = h('span', { class: 'stat-n' }, '0');
  const gemsChip = h('a', { class: 'stat-chip stat-gems', href: '#/shop', id: 'stat-gems', hidden: true }, h('span', { class: 'stat-gem', 'aria-hidden': 'true' }, '\u{1F48E}'), gemsN);
  const heartsChip = h('a', { class: 'stat-chip stat-hearts', href: '#/shop', id: 'stat-hearts', hidden: true }, h('span', { class: 'stat-heart', 'aria-hidden': 'true' }, '\u2764\uFE0F'), heartsN);
  const bar = h('div', { class: 'statbar', role: 'group', 'aria-label': 'Today: your streak, minutes, gems and hearts' }, streakChip, goalChip, gemsChip, heartsChip);
  header.append(bar);
  let last = '';
  const hide = (el, on) => { el.hidden = !on; if (on) el.removeAttribute?.('hidden'); else el.setAttribute?.('hidden', ''); };
  function refresh() {
    const show = statbarWanted(settings);
    let ret = null; try { ret = store.get(KEYS.retention); } catch { /* none */ }
    const w = walletModel({ retention: ret, now: now() }), wallet = walletWanted(settings) && w.show;
    bar.hidden = !show && !wallet;
    hide(streakChip, show); hide(goalChip, show); hide(gemsChip, wallet); hide(heartsChip, wallet && w.heartsOn);
    if (wallet) {
      gemsN.textContent = String(w.gems); gemsChip.setAttribute('aria-label', w.gemsLabel); gemsChip.setAttribute('title', w.gemsLabel);
      heartsN.textContent = String(w.hearts); heartsChip.setAttribute('aria-label', w.heartsLabel); heartsChip.setAttribute('title', w.heartsLabel);
    }
    if (!show) return;
    let streak = null, goal = null;
    try { streak = store.get(STREAK_KEY); } catch { /* none */ }
    try { goal = store.get(DAILY_GOAL_KEY); } catch { /* none */ }
    const m = statModel({ streak, dailyGoal: goal, now: now() });
    const key = JSON.stringify(m);
    if (key === last) return;
    const grew = last && m.lit && !JSON.parse(last).lit; // the moment the day lights up
    last = key;
    flameN.textContent = String(m.count);
    ringN.textContent = `${m.todayMin}/${m.goalMin}`;
    streakChip.setAttribute('aria-label', m.streakLabel); streakChip.setAttribute('title', m.streakLabel);
    goalChip.setAttribute('aria-label', m.goalLabel); goalChip.setAttribute('title', m.goalLabel);
    streakChip.classList.toggle('is-lit', m.lit); streakChip.classList.toggle('is-rest', m.rest && !m.lit);
    goalChip.classList.toggle('is-met', m.met);
    goalChip.style.setProperty('--p', String(m.pct));
    if (grew) { streakChip.classList.remove('is-pop'); void streakChip.offsetWidth; streakChip.classList.add('is-pop'); dayLit(m.count); }
  }
  // The moment today starts to count, wherever the learner is: a short toast with the flame (a lesson summary shows its own flame
  // card instead, so the toast stays quiet there). Calm mode never gets here (statbarWanted).
  function dayLit(count) {
    if (doc.querySelector?.('.fd-flame')) return;
    const toast = h('div', { class: 'stat-toast', role: 'status' }, h('span', { class: 'stat-flame', 'aria-hidden': 'true' }),
      h('span', {}, h('strong', {}, count === 1 ? 'Day 1 of your streak!' : `${count} days in a row!`), ' Today counts.'));
    doc.body.append(toast);
    import('../audio/sfx.js').then((m) => { if (settings.get('soundEffects') !== false && settings.get('audioFree') !== true) m.sfx.play('streak'); }).catch(() => {});
    setTimeout(() => toast.remove(), 4200);
  }
  // A new badge, the moment it is saved (awards.v1): a short toast with its name and a link to Awards. Names come from the badge
  // lists in src/awards/eligibility.js, loaded only when a badge actually lands.
  const badgeIds = (rec) => Object.keys(rec?.awards || {});
  let knownBadges = null; try { knownBadges = new Set(badgeIds(store.get('awards.v1'))); } catch { knownBadges = new Set(); }
  function badgeLanded(ids) {
    if (!statbarWanted(settings)) return;
    import('../awards/eligibility.js').then((m) => {
      const all = [...(m.PRACTICE_BADGES || []), ...(m.MILESTONE_BADGES || []), ...(m.COMPLETION_BADGE ? [m.COMPLETION_BADGE] : [])];
      const name = all.find((b) => b && ids.includes(b.id))?.name;
      if (!name) return;
      const toast = h('div', { class: 'stat-toast stat-toast-badge', role: 'status' }, h('span', { class: 'stat-badge-ico', 'aria-hidden': 'true' }),
        h('span', {}, h('strong', {}, `New badge: ${name}`), ' ', h('a', { href: '#/awards' }, 'See it')));
      doc.body.append(toast);
      setTimeout(() => toast.remove(), 5200);
    }).catch(() => {});
  }
  const totals = (ret) => ({ XP: Number(ret?.xp?.total) || 0, gems: gemsOf(ret) });
  const ledger = (record) => {
    const entries = Object.entries(record || {}).map(([id, row]) => gameState(store.get(`games.${id}.v1`), row)).filter((s) => s.played);
    return { games: entries.length, rounds: entries.reduce((sum, row) => sum + row.rounds, 0) };
  };
  let wallet = totals(store.get(KEYS.retention)), games = ledger(store.get('games.scores.v1'));
  let minutes = minutesToday(store.get(STREAK_KEY), now());
  let streak = streakNow(store.get(STREAK_KEY), now()).count;
  const prayerState = () => ({ practice: store.get(SERVICE_KEYS.practice), companion: store.get(SERVICE_KEYS.companion), cards: store.get(KEYS.cards) });
  let prayerBefore = prayerState(), serviceItems;
  async function followedChange(before, after) {
    if (!serviceItems) {
      serviceItems = Promise.all([import('../service/model.js'), import('../corpus/corpus.js')])
        .then(([model, corpus]) => model.loadServiceData(corpus))
        .then(({ orders, byId }) => Object.entries(orders.orders).map(([id, order]) => [id, servicePrayers(order, byId)]));
    }
    const items = await serviceItems;
    const total = (s) => new Set(items.flatMap(([id, prayers]) => followedPrayerIds(id, s.practice, s.companion, s.cards, prayers))).size;
    announce('prayers followed', total(after) - total(before));
  }
  let cards = reviewGoal(store.get(KEYS.cards), store.get(KEYS.vocab), null, now()).cards;
  let pending = {}, queued = false, destroyed = false, counterToast;
  const announce = (label, delta) => {
    if (!delta) return;
    pending[label] = (pending[label] || 0) + delta;
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const changes = Object.entries(pending).filter(([, amount]) => amount !== 0);
      pending = {};
      if (!changes.length || destroyed) return;
      const text = changes.map(([unit, amount]) => `${amount > 0 ? '+' : ''}${amount} ${Math.abs(amount) === 1 ? (unit === 'prayers followed' ? 'prayer followed' : unit.replace(/s$/, '')) : unit}`).join(' · ');
      counterToast?.remove();
      const node = h('div', { class: 'stat-toast stat-counter-change', role: 'status' }, text);
      counterToast = node;
      doc.body.append(node);
      setTimeout(() => node.remove(), 4500);
    });
  };
  const off = store?.subscribe?.((key, value) => {
    if (key === SERVICE_KEYS.practice || key === SERVICE_KEYS.companion || key === KEYS.cards) {
      const after = prayerState(), before = prayerBefore;
      prayerBefore = after;
      const lines = (cards) => Object.keys(cards || {}).filter((id) => id.startsWith('line:')).sort().join('|');
      if (key !== KEYS.cards || lines(before.cards) !== lines(after.cards)) followedChange(before, after).catch(() => { serviceItems = null; });
    }
    if (key === KEYS.retention) {
      const next = totals(value);
      if (value) for (const unit of Object.keys(wallet)) announce(unit, next[unit] - wallet[unit]);
      wallet = next;
    }
    if (key === 'games.scores.v1') {
      const next = ledger(value);
      if (value) for (const unit of Object.keys(games)) announce(unit, next[unit] - games[unit]);
      games = next;
    }
    if (key === STREAK_KEY) {
      const days = streakNow(value, now()).count;
      if (value && days !== streak) announce('streak days', days - streak);
      streak = days;
      const next = minutesToday(value, now());
      if (value && next > minutes) announce('minutes', next - minutes);
      minutes = next;
    }
    if (key === KEYS.cards || key === KEYS.vocab) {
      const next = reviewGoal(store.get(KEYS.cards), store.get(KEYS.vocab), null, now()).cards;
      if (value && next > cards) announce('review cards', next - cards);
      cards = next;
    }
    if (key === 'awards.v1') { const ids = badgeIds(value); const fresh = ids.filter((id) => !knownBadges.has(id)); knownBadges = new Set(ids); if (fresh.length) badgeLanded(fresh); return; }
    if (key === STREAK_KEY || key === DAILY_GOAL_KEY || key === KEYS.retention || key === 'settings') refresh();
  });
  const timer = setInterval(refresh, 30000); // the engine saves seconds every 10 s; the minute count follows within half a minute
  refresh();
  return { refresh, destroy() { destroyed = true; counterToast?.remove(); clearInterval(timer); try { off?.(); } catch { /* ignore */ } bar.remove(); } };
}
