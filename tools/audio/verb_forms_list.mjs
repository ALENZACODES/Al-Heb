#!/usr/bin/env node
// The recording list for the full verb tables (data/roots/conjugations.json).
//
//   node tools/audio/verb_forms_list.mjs             writes tools/audio/fill-list-verb-forms.json: one row per form and voice that has
//                                                    no clip yet (the verb page looks clips up by the exact pointed text)
//   node tools/audio/verb_forms_list.mjs --register  after the clips are recorded: adds a row to data/vocab/audio-dictionary.json for
//                                                    every listed file that now exists, then rebuild the lookup with
//                                                    node tools/vocab/build-clip-lookup.mjs
//
// The list is in the format tools/audio/fill_clips.py reads ({path, text, voice, family, mode}); record it with the fill-clips
// workflow (.github/workflows/fill-clips.yml), giving this file as the list. Nothing here calls a voice service.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { clipKey } from '../../src/vocab/clips.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT = 'tools/audio/fill-list-verb-forms.json';
const SHARD = 'data/vocab/audio-dictionary.json';
const rel = (p) => path.join(ROOT, p);
const readJson = (p) => JSON.parse(fs.readFileSync(rel(p), 'utf8'));
const nfc = (s) => String(s).normalize('NFC');
/** Chirp 3 HD list price, US$ per million characters (data/audio/tts-prices.json, google chirp3-hd). */
const USD_PER_MILLION = (() => { try { return readJson('data/audio/tts-prices.json').providers.google.rows.find((r) => r.id === 'chirp3-hd').usdPerMillionChars; } catch { return 30; } })();

/** Every distinct form of every table, with the verbs and slots it serves. */
export function distinctForms(conj = readJson('data/roots/conjugations.json')) {
  const by = new Map();
  for (const [id, v] of Object.entries(conj.verbs)) {
    const slots = [['infinitive', 'inf', v.infinitive], ...['present', 'past', 'future', 'imperative'].flatMap((t) => Object.entries(v[t] || {}).map(([k, he]) => [t, k, he]))];
    for (const [tense, person, he] of slots) { const key = nfc(he); if (!by.has(key)) by.set(key, { text: key, uses: [] }); by.get(key).uses.push(`${id}:${tense}:${person}`); }
  }
  return [...by.values()];
}
export const fileId = (text) => `vf-${createHash('sha1').update(nfc(text)).digest('hex').slice(0, 10)}`;
export const clipPath = (text, voice) => `audio/${voice}/israeli/dictionary/${fileId(text)}.mp3`;

/** Rows still to record: forms with no playable clip in the lookup for that voice. */
export function listRows(root = ROOT) {
  const lookup = JSON.parse(fs.readFileSync(path.join(root, 'data/vocab/clip-lookup.json'), 'utf8')).clips;
  const have = new Map(Object.entries(lookup).map(([k, slots]) => [clipKey(k), slots]));
  const rows = [];
  for (const f of distinctForms()) for (const voice of ['m', 'f']) {
    if (have.get(clipKey(f.text))?.[`${voice}|israeli`]) continue;
    rows.push({ path: clipPath(f.text, voice), text: f.text, voice, family: 'chirp', mode: 'new', uses: f.uses });
  }
  return rows;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = listRows();
  if (process.argv.includes('--register')) {
    const shard = readJson(SHARD), known = new Set(shard.map((r) => r.path));
    let added = 0;
    for (const r of rows) {
      if (known.has(r.path) || !fs.existsSync(rel(r.path))) continue;
      shard.push({ path: r.path, voice: r.voice, tradition: 'israeli', kind: 'word', id: path.basename(r.path, '.mp3'), text: r.text, status: 'tts' }); added++;
    }
    fs.writeFileSync(rel(SHARD), '[\n' + shard.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
    console.log(`${SHARD}: ${added} verb-form clips registered. Now run: node tools/vocab/build-clip-lookup.mjs`);
  } else {
    const chars = rows.reduce((n, r) => n + [...r.text].length, 0);
    const doc = { schema: 'alef-fill-list/1', mode: 'new', what: 'Forms of the full verb tables (data/roots/conjugations.json) with no clip yet, in both voices.',
      estimate: { rows: rows.length, forms: new Set(rows.map((r) => r.text)).size, chars, ttsUsd: Math.round(chars * USD_PER_MILLION / 1e4) / 100 }, rows };
    fs.writeFileSync(rel(OUT), JSON.stringify(doc, null, 1) + '\n');
    console.log(`${OUT}: ${rows.length} clips (${doc.estimate.forms} forms x 2 voices), ${chars} characters, about US$${doc.estimate.ttsUsd.toFixed(2)} at the Chirp 3 HD list price (reviews by Speech-to-Text are extra).`);
  }
}
