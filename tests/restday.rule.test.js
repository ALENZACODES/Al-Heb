// The rest-day rule (decided 28 Nov 2026, review 5): Shabbat and festival days are rest days for every learner. A rest day never
// breaks a streak, is never a study day, and no XP, quests or minutes are counted on it. One module states it; every screen reads it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { restDay, isRestDay, restLine, REST_RULE } from '../src/lib/restday.js';
import { completeDay, projectStreak, weekStrip, isFrozenDay, GOAL_SECONDS } from '../src/curriculum/streak.js';
import { statModel } from '../src/shell/statbar.js';
import { createEngagement } from '../src/morning/engage.js';

const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const at = (iso, h = 12) => new Date(`${iso}T${String(h).padStart(2, '0')}:00:00`).getTime();
const SAT = '2026-12-05', SUN = '2026-12-06', FRI = '2026-12-04';
const rec = (o = {}) => ({ v: 2, count: 3, best: 3, last: FRI, doneDates: ['2026-12-02', '2026-12-03', FRI], frozenDates: [], todayDate: FRI, todaySeconds: 300, freeze: false, mode: 'reform', ...o });

test('one function says what a rest day is', () => {
  assert.deepEqual(restDay(SAT), { rest: true, kind: 'shabbat', name: 'Shabbat' });
  assert.deepEqual(restDay(SUN), { rest: false, kind: null, name: '' });
  assert.equal(isRestDay(at(SAT, 15)), true); assert.equal(isRestDay(at(SUN, 15)), false);
  assert.equal(restDay('2026-09-21').kind, 'yomtov', 'Yom Kippur');
  assert.match(restLine(restDay(SAT)), /^Today is Shabbat, a rest day\. Nothing is counted today, and your streak is safe\.$/);
  assert.match(REST_RULE, /never break a streak/);
});

test('Saturday: studying neither adds a day nor breaks the streak, whatever the old freeze setting says', () => {
  for (const freeze of [false, true]) {
    const r = rec({ freeze });
    assert.equal(isFrozenDay(r, SAT), true);
    const shown = projectStreak(r, at(SAT, 15));
    assert.deepEqual([shown.count, shown.restToday, shown.activeToday, shown.broken, shown.restKind], [3, true, false, false, 'shabbat']);
    const after = completeDay(r, at(SAT, 15));
    assert.equal(after.count, 3); assert.equal(after.last, FRI); assert.ok(!after.doneDates.includes(SAT), 'Shabbat is not a study day');
    const strip = weekStrip(after, at(SAT, 16));
    assert.equal(strip.find((d) => d.date === SAT).state, 'frozen');
  }
});

test('Sunday: study counts normally, and the Saturday in between did not break the run', () => {
  const r = rec();
  const before = projectStreak(r, at(SUN, 9));
  assert.deepEqual([before.count, before.broken, before.restToday], [3, false, false]);
  const after = completeDay(r, at(SUN, 9));
  assert.equal(after.count, 4); assert.equal(after.last, SUN); assert.ok(after.doneDates.includes(SUN));
  assert.equal(projectStreak(after, at(SUN, 10)).activeToday, true);
});

test('the header says so: on Saturday a rest day and no counted minutes, on Sunday the usual line', () => {
  const sat = statModel({ streak: rec(), now: at(SAT, 15) });
  assert.match(sat.streakLabel, /today is a rest day/); assert.doesNotMatch(sat.streakLabel, /today counts/);
  assert.match(sat.goalLabel, /Today is a rest day: minutes are not counted\./);
  const sun = statModel({ streak: rec(), now: at(SUN, 15) });
  assert.match(sun.streakLabel, /Study 5 minutes today to keep it/); assert.doesNotMatch(sun.goalLabel, /rest day/);
});

test('minutes: five minutes of activity on Saturday save nothing; on Sunday they complete the day', () => {
  for (const [day, wantCount, wantLast] of [[SAT, 3, FRI], [SUN, 4, SUN]]) {
    let stored = rec();
    const e = createEngagement({ load: () => stored, save: (v) => { stored = v; } });
    let t = at(day, 15); e.setRoute(true, t);
    for (let i = 0; i < 320; i++) { t += 1000; e.interact(t); e.tick(t); }
    e.flush(t);
    assert.equal(stored.count, wantCount, day); assert.equal(stored.last, wantLast, day);
    if (day === SAT) assert.ok(!(stored.todayDate === SAT && stored.activeSeconds >= GOAL_SECONDS), 'no minutes are banked on a rest day');
  }
});

test('XP, quests and games read the same rule; no screen contradicts it', () => {
  const boot = src('src/retention/boot.js');
  assert.match(boot, /import \{ restDay \} from '\.\.\/lib\/restday\.js';/);
  assert.equal((boot.match(/restDay\((t|now\(\)), (before|streakRaw\(\))\)/g) || []).length, 4, 'lesson, review, game and the catch-up payment all stop on a rest day');
  assert.match(src('src/progress/progress.view.js'), /calRest\.rest \? h\('p', \{ id: 'pg-rest-note' \}/);
  assert.doesNotMatch(src('src/morning/morning.view.js'), /mrn-frz/, 'the freeze checkbox is gone: the rule is not a setting');
  for (const f of ['src/retention/ui.js', 'src/retention/quests.js', 'src/shell/weekstrip.js', 'src/lib/counts.js', 'src/progress/weekly.js', 'src/awards/eligibility.js', 'src/shell/help.data.js', 'src/shell/plain-copy.js'])
    assert.doesNotMatch(src(f), /still counts for your streak|it still counted|study still counted|frozen by the streak engine|studied anyway/, f);
  assert.doesNotMatch(src('src/curriculum/streak.js'), /rec\.freeze &&/, 'the engine no longer asks the setting');
});
