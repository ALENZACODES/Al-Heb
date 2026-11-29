// One owner for each stored fact and each shared setting. A page that starts writing another module's record, or changes an
// app-wide setting from a local control, fails here. (28 Nov 2026 review: a tradition chosen in Settings "reverted" because a
// picker on the Home page wrote the app-wide setting; the builder's voice picker did the same for the voice.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const files = [];
(function walk(dir) { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith('.js')) files.push(p); } })(join(ROOT, 'src'));
(function walk(dir) { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith('.js')) files.push(p); } })(join(ROOT, 'preview'));
const src = new Map(files.map((p) => [relative(ROOT, p).replace(/\\/g, '/'), readFileSync(p, 'utf8')]));
/** Files whose code (comments stripped) matches `re`. */
const writers = (re) => [...src].filter(([, text]) => re.test(text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1'))).map(([f]) => f).sort();
const only = (found, allowed, what) => assert.deepEqual(found.filter((f) => !allowed.includes(f)), [], `${what}: written outside its owners (${allowed.join(', ')})`);

test('retention.v1 (XP, gems, hearts, what has been paid) is written only by src/retention/state.js', () => {
  const found = writers(/(\.set|\.update|storeSet)\(\s*(?:ctx,\s*)?(RETENTION_KEY\b(?!\s*\+)|['"]retention\.v1['"])/);
  only(found, ['src/retention/state.js'], 'retention.v1');
  assert.ok(found.includes('src/retention/state.js'));
});

test('the games ledger is written only by the score module and the play tracker', () => {
  const found = writers(/(\.set|storeSet)\(\s*(?:ctx,\s*)?(SCORES_KEY|['"]games\.scores\.v1['"])/);
  only(found, ['src/games/scores.js', 'src/games/playtrack.js'], 'games.scores.v1');
  assert.ok(found.length >= 1);
});

test('the streak record is written only by the lesson actions, the time tracker, the rewards boot, the first-lesson page, the rest-day toggle and the streak restore', () => {
  const found = writers(/(\.set|storeSet)\(\s*(?:ctx,\s*)?(STREAK_KEY|KEYS\.streak|['"]streak['"])/);
  only(found, ['src/curriculum/actions.js', 'src/morning/model.js', 'src/retention/boot.js', 'src/firstday/firstday.view.js', 'src/progress/store.js', 'src/settings/shabbat.js', 'src/sync/restore.js', 'preview/loops/daily.view.js' /* the free streak restore */], 'streak');
  assert.ok(found.includes('src/curriculum/actions.js') && found.includes('src/retention/boot.js'));
});

test('the app-wide voice is changed only by Settings, the first-run questions and the Torah reader (which says so)', () => {
  const found = writers(/settings\??\.set\??\.?\(\s*\{\s*voice\b/);
  only(found, ['src/shell/settings.view.js', 'src/onboarding/firstrun.view.js', 'src/torahreader/torahreader.view.js'], 'settings.voice');
  assert.match(src.get('src/torahreader/torahreader.view.js'), /This also updates your voice in Settings/);
  assert.doesNotMatch(src.get('src/home/builder.js'), /settings\??\.set/, 'the Home word builder keeps its own voice and style');
});

test('the app-wide reading style is changed through one function, and the prayer reader says when it changes it', () => {
  const direct = writers(/settings\??\.set\??\.?\(\s*\{\s*congregation\b/);
  only(direct, ['src/pronunciation/forTradition.js', 'src/corpus/read.view.js', 'src/shell/settings.view.js', 'src/onboarding/firstrun.view.js'], 'settings.congregation');
  assert.match(src.get('src/corpus/read.view.js'), /Pronunciation style is now \$\{[^}]+\} everywhere in Aleph/);
  // every other page that offers the choice calls setCongregation (src/pronunciation/forTradition.js)
  const callers = writers(/\bsetCongregation\(/).filter((f) => f !== 'src/pronunciation/forTradition.js');
  for (const f of callers) assert.match(f, /^src\/(pronunciation|traditions|shell|onboarding|corpus)\//, `${f} changes the reading style`);
});

test('the learner record is derived, never stored: src/lib/learner.js writes nothing', () => {
  const text = src.get('src/lib/learner.js');
  assert.doesNotMatch(text.replace(/\/\/[^\n]*/g, ''), /\.set\(|storeSet\(|localStorage/);
  for (const f of ['src/games/library.view.js', 'src/progress/progress.view.js', 'src/awards/gallery.view.js', 'src/retention/boot.js']) assert.match(src.get(f), /lib\/learner\.js/, `${f} reads the shared record`);
});
