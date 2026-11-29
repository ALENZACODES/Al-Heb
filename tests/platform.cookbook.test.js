// The Jewish Table (#/cookbook): the route is in the menu, its links reach the standalone page, and the page ships.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ROUTES } from '../src/shell/router.js';
import { SECTION_ROUTES } from '../src/shell/nav-model.js';
import { COOKBOOK_HREF, SECTIONS } from '../src/platform/cookbook.view.js';
import { listShipFiles } from '../tools/deploy/make-dist.mjs';

const root = new URL('../', import.meta.url);

test('cookbook route: a menu page under Read with its own label', () => {
  const r = ROUTES.find((x) => x.name === 'cookbook');
  assert.ok(r && r.pattern === '/cookbook' && r.module === '../platform/cookbook.view.js');
  assert.ok(SECTION_ROUTES.read.includes('cookbook'));
  assert.match(readFileSync(new URL('src/shell/nav.strings.js', root), 'utf8'), /'nav\.route\.cookbook': 'The Jewish Table'/);
});

test('cookbook links: every section link names a view the standalone page has', () => {
  const page = readFileSync(new URL('cookbook/index.html', root), 'utf8');
  assert.equal(COOKBOOK_HREF, 'cookbook/');
  for (const [, , hash] of SECTIONS) if (hash) assert.ok(page.includes(`id="v-${hash}"`), hash);
});

test('cookbook page: the standalone page and its script ship with the built site', () => {
  const files = listShipFiles({ img: false });
  for (const f of ['cookbook/index.html', 'cookbook/cookbook.js', 'cookbook/foods.json', 'cookbook/enrich.json', 'cookbook/logos.png']) {
    assert.ok(existsSync(new URL(f, root)), f);
    assert.ok(files.includes(f), f);
  }
});
