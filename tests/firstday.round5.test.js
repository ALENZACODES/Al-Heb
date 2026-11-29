// Review 5, First 10 Minutes: a practice round must survive the Trace round trip, and a step is won only when its check is answered right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emptyOnramp, winStep, recordAnswer, onrampDone, isWon } from '../src/firstday/onramp.model.js';

const view = readFileSync(new URL('../src/firstday/firstday.view.js', import.meta.url), 'utf8');
const data = JSON.parse(readFileSync(new URL('../data/firstday/onramp.json', import.meta.url), 'utf8'));

test('completion needs every one of the five steps won: one, two or four wins are not done', () => {
  assert.equal(data.steps.length, 5);
  let p = emptyOnramp();
  data.steps.forEach((s, i) => { assert.equal(onrampDone(data, p), false, `after ${i} wins`); p = winStep(p, data, s.id); });
  assert.equal(onrampDone(data, p), true); assert.ok(data.steps.every((s) => isWon(p, s.id)));
});

test('a miss is asked again before the step can be won, and the first try is the one that is recorded', () => {
  assert.match(view, /if \(verdict && !verdict\.ok\) \{ verdict = null; sel = null; renderStep\(\); focusFirst\(\); return; \}/, 'a wrong answer returns to the same question');
  assert.match(view, /if \(!\(q\.id in progress\.answers\)\) \{ progress = recordAnswer\(progress, q\.id, ok\); save\(\); \}/, 'only the first try is recorded');
  assert.match(view, /'Got it: try it again'/);
  assert.match(view, /last && verdict\.ok \? el\('p', \{ class: 'fd-win' \}/, 'the win line shows only on a right answer');
  const p = recordAnswer(emptyOnramp(), 'q1', false);
  assert.equal(p.answers.q1, false);
});

test('a practice round and the heard-or-traced marks are kept for the tab, so Trace it comes back to the same step', () => {
  assert.match(view, /SS_PRACTICE = 'alef:firstday\.practice', SS_TRIED = 'alef:firstday\.tried'/);
  assert.match(view, /if \(practice\) \{ ssSet\(SS_PRACTICE, \{ progress, at: Date\.now\(\) \}\); return Promise\.resolve\(\); \}/, 'a practice round is saved to the tab, never to the learner\'s record');
  assert.match(view, /onrampDone\(onramp, progress\) && !onrampDone\(onramp, migrateProgress\(pr\.progress\)\)\) \{ practice = true; progress = migrateProgress\(pr\.progress\); \}/, 'on return the round goes on from its own step, not the completion screen');
  assert.match(view, /onclick: \(\) => \{ markTried\(s\.id\); \} \}, 'Trace it'\)/);
  assert.match(view, /ssSet\(SS_TRIED, null\); if \(practice\) ssSet\(SS_PRACTICE, null\);/, 'the completion screen ends the round');
});
