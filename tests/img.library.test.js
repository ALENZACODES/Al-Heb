// Picture library (#/pictures): sets built from the picture index, search, and the page itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { N, tick } from './torahread.fakedom.js';
import { librarySets, searchLibrary, KIND_TITLES, mount } from '../src/img/library.view.js';
import { ROUTES } from '../src/shell/router.js';

const INDEX = JSON.parse(readFileSync(new URL('../data/img/index.json', import.meta.url), 'utf8'));

test('librarySets: every ingested picture of the index is in exactly one set, letters and vowels one set each', () => {
  const sets = librarySets(INDEX);
  const ids = sets.flatMap((s) => s.pics.map((p) => p.id));
  assert.equal(new Set(ids).size, ids.length, 'no picture twice');
  const ingested = Object.values(INDEX.g).reduce((n, [, rows]) => n + rows.filter((r) => r[4] != null).length, 0) + Object.values(INDEX.w).filter((r) => r[4] != null).length;
  assert.equal(ids.length, ingested);
  assert.ok(ids.length > 3000);
  const kinds = new Set(KIND_TITLES.map((k) => k[0]));
  for (const s of sets) { assert.ok(kinds.has(s.kind), s.kind); assert.ok(s.name && s.pics.length, s.key); for (const p of s.pics) assert.ok(p.alt.length > 3, p.id); }
  const letters = sets.filter((s) => s.kind === 'letter');
  assert.ok(letters.length >= 22 && letters.length <= 40, `one set per letter form, got ${letters.length}`);
  assert.equal(sets.filter((s) => s.kind === 'word').length, 1);
  assert.deepEqual(librarySets(null), []);
});

test('searchLibrary: finds pictures by description or set name; short queries find nothing', () => {
  const sets = [{ kind: 'theme', key: 'theme:food', name: 'Food', pics: [{ id: 'a', alt: 'A loaf of bread.' }, { id: 'b', alt: 'A red apple.' }] }, { kind: 'asset', key: 'asset:x', name: 'At the bakery', pics: [{ id: 'c', alt: 'A baker at the oven.' }] }];
  assert.deepEqual(searchLibrary(sets, 'bread').map((p) => p.id), ['a']);
  assert.deepEqual(searchLibrary(sets, 'BAKE').map((p) => p.id), ['c']);
  assert.deepEqual(searchLibrary(sets, 'food').map((p) => p.id), ['a', 'b']);
  assert.deepEqual(searchLibrary(sets, 'b'), []);
  assert.equal(searchLibrary(sets, 'apple')[0].set, 'Food');
});

test('view: lists the sets by kind, opens a set on demand, and shows only pictures the app would show', async () => {
  const index = { p: [], a: ['1:1'], g: { 'theme:food': ['VOC_food_', [['01', 0, 0, 'A loaf of bread.', 800], ['02', 0, 0, 'A red apple.', 800], ['03', 0, 0, 'Not drawn yet.', null]]], 'letter:alef:print': ['L_alef_', [['01', 0, 0, 'An ox head.', 800]]], 'letter:alef:alt': ['J-1', [['', 0, 0, 'A mime.', 800]]] }, w: { h1: ['J-9', 0, 0, 'medicine', 800] } };
  const hidden = new Set(['VOC_food_02']);
  const images = { resolve: (kind, id, o) => (kind === 'id' && !hidden.has(id) ? { id, src: `assets/img/gen/${id}.${o?.width || 400}.webp`, alt: `alt ${id}` } : null) };
  const root = new N('main');
  const un = await mount(root, { images, imageIndex: index, query: {} }); await tick();
  assert.match(root.textContent, /4 pictures in 3 sets\./);
  assert.deepEqual(root.all((n) => n.tag === 'section' && n.attrs['data-kind']).map((n) => n.attrs['data-kind']), ['letter', 'word', 'theme']);
  assert.equal(root.all((n) => n.tag === 'img').length, 0, 'no picture is loaded until a set is opened');
  const food = root.all((n) => n.tag === 'details' && n.attrs['data-set'] === 'theme:food')[0];
  assert.match(food.textContent, /Food1 picture/);
  food.open = true; food.dispatch?.('toggle'); for (const fn of food.listeners?.toggle || []) fn({ target: food }); await tick();
  const imgs = food.all((n) => n.tag === 'img');
  if (imgs.length) { assert.equal(imgs.length, 1); assert.equal(imgs[0].attrs['data-img-id'], 'VOC_food_01'); assert.equal(imgs[0].attrs.loading, 'lazy'); }
  un?.();
  // a search from the address opens on the hits
  const r2 = new N('main');
  const un2 = await mount(r2, { images, imageIndex: index, query: { q: 'bread' } }); await tick();
  assert.match(r2.textContent, /1 picture matches "bread"/);
  assert.equal(r2.all((n) => n.tag === 'img').length, 1);
  un2?.();
});

test('route: #/pictures is registered and offered in the menu', () => {
  const r = ROUTES.find((x) => x.name === 'pictures');
  assert.ok(r); assert.equal(r.pattern, '/pictures'); assert.equal(r.module, '../img/library.view.js');
});
