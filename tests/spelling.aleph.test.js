// The name is spelled Aleph everywhere a visitor can read it (owner, 28 Nov 2026). Ids, file paths, storage keys and class names keep
// the older "alef" spelling: changing those would lose saved progress and break links. This test reads the prose in the app's own
// code and data and fails when "alef" is used as a word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const files = (dir, out = []) => { for (const f of readdirSync(join(ROOT, dir))) { const p = join(dir, f); if (statSync(join(ROOT, p)).isDirectory()) files(p, out); else if (/\.(js|json)$/.test(f)) out.push(p); } return out; };
// A use counts as prose when it is a whole word after a space and is followed by a space or sentence punctuation, inside a string.
const PROSE = /(?<=[a-z,;] )alef(?=(-bet)?[ ,.;!?)]| is | with )|(?<=["'`>]|\. )Alef (?=[a-z])/g;
const ALLOWED = [
  /Reserved Font Name|HaGilda|'Alef', 'Noto|"Alef", "Heebo"/, // the typeface is really named Alef
  /^\s*(\/\/|\*|\/\*)/,                                          // code comments
  /translit|REF_cursive_alef|alef\.\.tav/,                        // transliterations of other words, a file name, an id range
  /\b(const|let|return)\s+alef\b|\(alef\)|alef[.\[]|\(\w+, alef,|aleph alef/,     // a variable named alef; search words that accept both spellings
];

test('prose in the app and its data spells the letter and the app "Aleph"', () => {
  const bad = [];
  for (const dir of ['src', 'preview', 'data/letters', 'data/pronunciation', 'data/traditions', 'data/torahread', 'data/curriculum', 'data/speak', 'data/lab', 'data/games', 'data/firstday']) {
    let list = []; try { list = files(dir); } catch { continue; }
    for (const p of list) {
      if (/data\/pronunciation\/runtime\/lookup/.test(p)) continue;
      const lines = readFileSync(join(ROOT, p), 'utf8').split('\n');
      lines.forEach((l, i) => { if (l.length < 4000 && PROSE.test(l) && !ALLOWED.some((re) => re.test(l))) bad.push(`${p}:${i + 1}: ${l.trim().slice(0, 90)}`); PROSE.lastIndex = 0; });
    }
  }
  assert.deepEqual(bad, []);
});

test('files handed to the learner are named aleph-, and names built from the letter id read Aleph', async () => {
  const { backupFileName } = await import('../src/shell/settings.data.js');
  const { progressFileName } = await import('../src/progress/store.js');
  assert.match(backupFileName(0), /^aleph-backup-/);
  assert.match(progressFileName(0), /^aleph-progress-/);
  const idx = JSON.parse(readFileSync(join(ROOT, 'data/img/index.json'), 'utf8'));
  const alts = [...Object.values(idx.g).flatMap(([, rows]) => rows.map((r) => r[3])), ...Object.values(idx.w).map((r) => r[3]), ...idx.p];
  assert.deepEqual(alts.filter((a) => /\balef\b/i.test(a) && !/REF_cursive_alef/.test(a)), [], 'picture descriptions');
  assert.match(readFileSync(join(ROOT, 'src/img/library.view.js'), 'utf8'), /replace\(\/\\balef\\b\/gi, 'aleph'\)/);
});
