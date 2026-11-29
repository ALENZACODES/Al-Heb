// Help answers (28 Nov 2026): every answer states a rule as the code keeps it, every link opens a real page, and the search finds
// the answer a learner's own words point to.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HELP_GROUPS, HELP_ANSWERS, searchHelp, STREAK_MINUTES, HELP_FOR_ROUTE, helpHref } from '../src/shell/help.data.js';
import { HEARTS } from '../src/retention/hearts.js';
import { EARN } from '../src/retention/gems.js';
import { matchRoute } from '../src/shell/router.js';

const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('there are answers for every part of the app a learner asks about, each short and with a way onward', () => {
  assert.ok(HELP_ANSWERS.length >= 25, `${HELP_ANSWERS.length} answers`);
  assert.equal(new Set(HELP_ANSWERS.map((x) => x.id)).size, HELP_ANSWERS.length, 'ids are unique');
  for (const x of HELP_ANSWERS) {
    assert.match(x.q, /[?.]$/, x.id);
    assert.ok(x.a.length >= 1 && x.a.length <= 3, `${x.id}: ${x.a.length} paragraphs`);
    assert.ok(x.a.join(' ').split(/\s+/).length <= 90, `${x.id} is short`);
    assert.ok(x.links && x.links.length >= 1, `${x.id} has a way onward`);
    assert.doesNotMatch(x.a.join(' '), /—/, `${x.id}: plain punctuation`);
  }
  assert.equal(HELP_GROUPS.length, 7);
});

test('every link in an answer opens a page the router knows', () => {
  for (const x of HELP_ANSWERS) for (const [href] of x.links) {
    const path = href.replace(/^#/, '').split('?')[0] || '/';
    const m = matchRoute(path);
    assert.ok(m && m.route && m.route.name !== 'notfound', `${x.id}: ${href}`);
  }
});

test('the numbers in the answers are the numbers the code uses', () => {
  const by = Object.fromEntries(HELP_ANSWERS.map((x) => [x.id, x.a.join(' ')]));
  assert.ok(by.hearts.includes(`up to ${HEARTS.max} hearts`) && by.hearts.includes(`every ${HEARTS.refillMs / 3600000} hours`) && by.hearts.includes(`first ${HEARTS.unlockLessons} lessons`));
  assert.ok(by.gems.includes(`${EARN.goal} for meeting your daily goal`) && by.gems.includes(`${EARN.first} for your first lesson`));
  assert.ok(by.streak.includes(`${STREAK_MINUTES} minutes`));
  assert.match(src('src/awards/eligibility.js'), new RegExp(`${STREAK_MINUTES} minutes of study or a passed lesson`), 'the awards page states the same streak rule');
  assert.match(src('src/shell/settings.view.js'), /Back up, restore or delete/);
  assert.match(src('src/shell/settings.view.js'), /Calm mode/);
});

test('a learner\'s own words find the right answer first', () => {
  const first = (q) => searchHelp(q)[0]?.id;
  assert.equal(first('hearts'), 'hearts');
  assert.equal(first('streak'), 'streak');
  assert.equal(first('print'), 'print');
  assert.equal(first('new phone'), 'move');
  assert.equal(first('no sound'), 'nosound');
  assert.equal(first('verbs'), 'verbs');
  assert.equal(first('account'), 'saved');
  assert.equal(first('offline'), 'offline');
  assert.equal(first('accent'), 'style');
  assert.equal(searchHelp('').length, HELP_ANSWERS.length);
  assert.equal(searchHelp('xyzzy').length, 0);
});

test('the header Help link opens on the page\'s own answer, and only for pages and answers that exist', () => {
  const routes = src('src/shell/router.js');
  for (const [name, id] of Object.entries(HELP_FOR_ROUTE)) {
    assert.ok(HELP_ANSWERS.some((a) => a.id === id), `${name} points to ${id}`);
    assert.match(routes, new RegExp(`name: '${name}'`), `${name} is a page`);
  }
  assert.equal(helpHref('shop'), '#/help?a=hearts');
  assert.equal(helpHref('learn', '#/learn?review=1'), '#/help?a=review');
  assert.equal(helpHref('learn', '#/learn'), '#/help');
  assert.equal(helpHref('nowhere'), '#/help');
  assert.equal(helpHref('soundsnap', '#/soundsnap', '../games/soundsnap.view.js'), '#/help?a=levels', 'a game page opens the answer about locked levels');
  assert.equal(helpHref('games', '#/games', './games.view.js'), '#/help?a=games');
  assert.match(src('src/app.js'), /helpHref\(route\.name, location\.hash, route\.module \|\| ''\)/);
});

test('questions in a learner\'s own words land on an answer (28 Nov 2026: 38 of 99 common questions found nothing)', () => {
  const asks = { 'audio not working': 'nosound', 'dark mode': 'theme', ['ni' + 'kud']: 'marks', ['ni' + 'kkud']: 'marks', 'dagesh': 'marks', 'right to left': 'marks', 'microphone': 'record', 'add to home screen': 'install',
    'notifications': 'reminders', 'locked level': 'levels', 'cantillation': 'trope', 'typing hebrew': 'typing', 'rimon': 'rimon', 'music': 'music', 'parent': 'share', 'certificate': 'share',
    'rank': 'belts', 'transliteration': 'translit', 'delete my data': 'reset', 'password': 'saved', 'bigger text': 'text', 'where do i start': 'next' };
  for (const [ask, id] of Object.entries(asks)) assert.ok(searchHelp(ask).slice(0, 3).some((x) => x.id === id), `${ask} -> ${id}, got ${searchHelp(ask).slice(0, 3).map((x) => x.id)}`);
});

test('filler words are ignored and a long question falls back to the closest answers instead of nothing', () => {
  assert.equal(searchHelp('how do i change the voice')[0].id, 'voice');
  assert.ok(searchHelp('why is my streak gone after shabbat zzzz').some((x) => x.id === 'streak'));
  assert.deepEqual(searchHelp('zzzz qqqq'), []);
  assert.deepEqual(searchHelp('how do i'), []);
});
