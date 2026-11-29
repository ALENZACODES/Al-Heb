import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATUS_LABELS, statusLabel, fileLabel, syntheticLabel, isSyntheticStatus } from '../src/shell/audio-labels.js';
import { describeResult, summarizeManifest } from '../src/shell/audio.js';
import { audioAccess, NO_AUDIO } from '../src/shell/audio-access.js';
import { renderMarkdown } from '../tools/audio/coverage.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('one label table: recorded / tts / missing, anything unknown is missing', () => {
  assert.deepEqual(STATUS_LABELS, { recorded: 'Recorded by a human reader', tts: 'Israeli voice', missing: 'No audio yet' });
  assert.equal(statusLabel('recorded'), STATUS_LABELS.recorded);
  assert.equal(statusLabel('tts'), STATUS_LABELS.tts);
  for (const s of ['missing', 'recorded-tts', undefined, null, '']) assert.equal(statusLabel(s), STATUS_LABELS.missing, String(s));
  assert.equal(fileLabel('tts'), STATUS_LABELS.tts); assert.equal(fileLabel('recorded'), STATUS_LABELS.recorded);
  assert.equal(summarizeManifest([{ status: 'recorded' }, { status: 'tts' }, { status: 'recorded-tts' }, {}]).missing, 2);
});

test('synthetic statuses: honest per-tradition wording, never the human label', () => {
  const SEPH = 'Sephardi pronunciation, Israeli voice'; // review 5: the caption names the voice that actually speaks
  assert.equal(fileLabel('synthetic-unreviewed', 'sephardi'), SEPH);
  assert.equal(statusLabel('synthetic-unreviewed', 'sephardi', 'tts-respelled'), SEPH);
  assert.equal(fileLabel('synthetic-unreviewed', 'ashkenazi'), 'Ashkenazi pronunciation, Israeli voice');
  assert.equal(fileLabel('synthetic-unreviewed', 'israeli'), 'Israeli voice');
  assert.equal(fileLabel('synthetic-unreviewed', 'israeli', 'tts-respelled'), 'Israeli voice', 'a known source wins over the tradition default');
  assert.equal(fileLabel('synthetic-unreviewed', 'sephardi', 'tts-respelled:mock'), SEPH);
  assert.equal(fileLabel('synthetic-unreviewed'), 'Israeli voice');
  assert.equal(fileLabel('synthetic-reviewed', 'sephardi'), SEPH);
  for (const t of [undefined, 'israeli', 'sephardi', 'ashkenazi']) for (const st of ['synthetic-unreviewed', 'synthetic-reviewed']) {
    const l = fileLabel(st, t); assert.match(l, / voice$/); assert.notEqual(l, STATUS_LABELS.recorded);
  }
  assert.equal(syntheticLabel('synthetic-unreviewed', 'sephardi'), SEPH);
  assert.ok(isSyntheticStatus('tts') && isSyntheticStatus('synthetic-unreviewed') && isSyntheticStatus('synthetic-reviewed'));
  assert.ok(!isSyntheticStatus('recorded') && !isSyntheticStatus('missing') && !isSyntheticStatus('recorded-tts') && !isSyntheticStatus(undefined));
  assert.equal(statusLabel('synthetic-unreviewed') === STATUS_LABELS.missing, false);
  const s = summarizeManifest([{ status: 'recorded' }, { status: 'tts' }, { status: 'synthetic-unreviewed' }, { status: 'synthetic-reviewed' }, { status: 'missing' }]);
  assert.deepEqual(s, { total: 5, recorded: 1, tts: 3, playsIsraeli: 0, missing: 1 });
  assert.equal(describeResult({ source: 'file', voice: 'f', tradition: 'sephardi', entryStatus: 'synthetic-unreviewed' }).text, `Sound: ${SEPH} · Sephardi reading shown · Woman (Noa)`);
  assert.equal(describeResult({ source: 'file', voice: 'm', tradition: 'sephardi', fileTradition: 'israeli', entryStatus: 'synthetic-unreviewed' }).text,
    'Sound: Israeli voice · Sephardi reading shown · Man (Ari)', 'the label names the FILE tradition and the caption names both');
  assert.equal(describeResult({ source: 'file', voice: 'm', tradition: 'ashkenazi', fileTradition: 'israeli', entryStatus: 'synthetic-unreviewed' }).text,
    'Sound: Israeli voice · Ashkenazi reading shown · Man (Ari)');
});

test('shell status line and access helper use the table', () => {
  assert.equal(describeResult({ source: 'file', voice: 'm', tradition: 'israeli', entryStatus: 'tts' }).text, `Sound: ${STATUS_LABELS.tts} · Israeli reading shown · Man (Ari)`);
  assert.equal(describeResult({ source: 'file', voice: 'f', tradition: 'israeli', entryStatus: 'recorded' }).text, `Sound: ${STATUS_LABELS.recorded} · Israeli reading shown · Woman (Noa)`);
  const audio = (entryStatus) => ({ status: () => ({ source: 'file', entryStatus }) });
  assert.equal(audioAccess(audio('tts'), 'word', 'x').label, STATUS_LABELS.tts);
  assert.equal(audioAccess(audio('recorded'), 'word', 'x').label, STATUS_LABELS.recorded);
  assert.equal(audioAccess({ status: () => ({ source: 'none', reason: 'unknown-item' }) }, 'word', 'x').label, STATUS_LABELS.missing);
  assert.equal(NO_AUDIO, STATUS_LABELS.missing);
});

test('coverage report names the same labels', () => {
  const md = renderMarkdown([{ id: 'a', kind: 'word', voice: 'm', tradition: 'israeli', status: 'tts', group: 'vocab-word', path: 'x.mp3' }]);
  for (const l of Object.values(STATUS_LABELS)) assert.ok(md.includes(l), l);
});

test('no ad-hoc status phrasings remain in src/ (everything goes through audio-labels.js)', () => {
  const stale = /pre-rendered (synthetic|computer)[- ]voice|recorded audio file|Playing a recording\.|Recorded file\.|'Recorded audio'/;
  const hits = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (p.endsWith('.js') && stale.test(fs.readFileSync(p, 'utf8'))) hits.push(path.relative(ROOT, p)); } };
  walk(path.join(ROOT, 'src'));
  assert.deepEqual(hits, []);
});

test('outside-synthetic clips: honest label, no claim about how they were made, never human', () => {
  for (const t of [undefined, 'israeli', 'sephardi', 'ashkenazi']) {
    const l = fileLabel('synthetic-unreviewed', t, 'outside-synthetic');
    assert.match(l, / voice$/);
    assert.doesNotMatch(l, /respelling|pointed Hebrew/); assert.notEqual(l, STATUS_LABELS.recorded);
  }
  assert.equal(fileLabel('synthetic-unreviewed', 'sephardi', 'outside-synthetic'), 'Sephardi pronunciation, computer voice');
});

test('plays-israeli: a Sephardi or Ashkenazi row with no clip of its own is labelled as the Israeli voice and counted apart from missing', async () => {
  const { PLAYS_ISRAELI } = await import('../src/audio/player.js');
  assert.equal(statusLabel(PLAYS_ISRAELI, 'sephardi'), 'Israeli voice; Sephardi reading shown in English letters');
  assert.equal(statusLabel(PLAYS_ISRAELI, 'ashkenazi'), 'Israeli voice; Ashkenazi reading shown in English letters');
  const s = summarizeManifest([{ status: PLAYS_ISRAELI }, { status: 'missing' }, { status: 'tts' }]);
  assert.deepEqual(s, { total: 3, recorded: 0, tts: 1, playsIsraeli: 1, missing: 1 });
});
