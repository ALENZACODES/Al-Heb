// @ts-check
/**
 * THE rest-day rule, in one place (decided 28 Nov 2026, after review 5 found a Saturday on which one screen said "today counts"
 * and the next said "a rest day").
 *
 *   Shabbat and festival (Yom Tov) days are rest days, for every learner.
 *   A rest day never breaks a streak, is never a study day, and no XP, quests or minutes are counted on it.
 *   Lessons and reviews done on a rest day are still saved: only the counting rests.
 *
 * The calendar itself (which days are Shabbat or Yom Tov, by observance) lives in src/curriculum/streak.js, the streak engine,
 * which applies the same rule to the streak. Every other screen asks here: Home, the header, Progress, Awards, quests, XP and
 * the weekly journey.
 */
import { isRestDay as calendarRest, restKind, dayKey, normalizeRecord } from '../curriculum/streak.js';

export const REST_RULE = 'Shabbat and festival days are rest days: they never break a streak, they are not study days, and no XP or quests are counted on them.';

/**
 * Whether a day is a rest day, and which kind.
 * @param {number|Date|string} [when] a time, or an ISO day such as "2026-11-28" @param {any} [streakRaw] the streak record (its observance mode decides festival days)
 * @returns {{rest:boolean, kind:'shabbat'|'yomtov'|null, name:string}}
 */
export function restDay(when = Date.now(), streakRaw = null) {
  const iso = typeof when === 'string' ? when : dayKey(when);
  let mode = 'reform';
  try { mode = normalizeRecord(streakRaw).mode || 'reform'; } catch { /* the default observance */ }
  let kind = null;
  try { kind = calendarRest(iso, mode) ? restKind(iso, mode) : null; } catch { kind = null; }
  return { rest: !!kind, kind, name: kind === 'shabbat' ? 'Shabbat' : kind === 'yomtov' ? 'a festival day' : '' };
}
/** @param {number|Date|string} [when] @param {any} [streakRaw] */
export const isRestDay = (when = Date.now(), streakRaw = null) => restDay(when, streakRaw).rest;
/** The one line a screen shows on a rest day. @param {{name:string}} r */
export const restLine = (r) => `Today is ${r.name || 'a rest day'}, a rest day. Nothing is counted today, and your streak is safe.`;
