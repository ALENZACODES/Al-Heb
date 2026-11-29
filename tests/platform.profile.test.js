// My Profile (#/profile): the device-kept profile is cleaned before it is stored, and Home greets by the saved name only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProfile, greeting, GOALS, NAME_MAX, PROFILE_KEY } from '../src/platform/profile.view.js';
import { ROUTES } from '../src/shell/router.js';

test('profile: the name is trimmed, single-spaced and capped; an unknown goal is dropped; the start date is kept', () => {
  const p = normalizeProfile({ name: '  Dana   Levi  ', goal: 'nope', since: '2026-11-29' }, '2027-01-01');
  assert.deepEqual(p, { name: 'Dana Levi', goal: '', since: '2026-11-29' });
  assert.equal(normalizeProfile({ name: 'x'.repeat(200) }, '2026-11-29').name.length, NAME_MAX);
  assert.equal(normalizeProfile(null, '2026-11-29').since, '2026-11-29');
  assert.equal(normalizeProfile({ since: 'yesterday' }, '2026-11-29').since, '2026-11-29');
});

test('profile: every listed goal survives a save, and the first choice is the empty one', () => {
  assert.equal(GOALS[0][0], '');
  for (const [id] of GOALS) assert.equal(normalizeProfile({ goal: id }, '2026-11-29').goal, id);
});

test('profile: Home greets only when a name is saved', () => {
  assert.equal(greeting(null), '');
  assert.equal(greeting({ name: '   ' }), '');
  assert.equal(greeting({ name: 'Dana' }), 'Shalom, Dana.');
});

test('profile: the page is a registered route and its storage key is stable', () => {
  assert.ok(ROUTES.some((r) => r.name === 'profile' && r.pattern === '/profile'));
  assert.equal(PROFILE_KEY, 'learner.profile.v1');
});
