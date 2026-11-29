// Every screen size (28 Nov 2026 device audit): 312 pages opened at 280px (a folded phone's cover), 320px (small iPhone), 390px,
// 540px (half of a dual screen), 673px (unfolded), 768px, 844x390 (a phone on its side), 1366px and 1920px. These rules are what
// keep the narrowest and the oddest of them tidy; the audit itself runs in a browser and is not part of this suite.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/css/app.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));

test('the page is sized to the device, covers a notched screen, and installs as an app in any orientation', () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.equal(manifest.display, 'standalone'); assert.equal(manifest.orientation, 'any');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'), 'an Android adaptive icon');
  assert.match(css, /env\(safe-area-inset-bottom\)/, 'the tab bar clears the home indicator');
});

test('on the narrowest screens a table scrolls inside itself and nothing is wider than the page', () => {
  const block = css.slice(css.indexOf('@media (max-width: 380px) {', css.indexOf('Every screen size')));
  assert.match(block, /main table \{ display: block; max-inline-size: 100%; overflow-x: auto; \}/);
  assert.match(block, /overflow-wrap: break-word;/); assert.doesNotMatch(block.slice(0, 500), /button\) \{ overflow-wrap: anywhere/, 'short labels must not split letter by letter');
  assert.match(block, /main select, main input, main textarea \{ max-inline-size: 100%; \}/);
  assert.match(readFileSync(new URL('../src/audiolab/ui.js', import.meta.url), 'utf8'), /\.al-tools\{display:grid;gap:\.6rem;grid-template-columns:minmax\(0,1fr\)\}/);
});

test('a dual-screen device opened flat keeps the page off the hinge; a phone on its side gets a compact tab bar', () => {
  assert.match(css, /@media \(horizontal-viewport-segments: 2\) \{\s*main, #alef-companions \{ max-inline-size: env\(viewport-segment-width 0 0, 100%\);/);
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 480px\) \{[^}]*#alef-companions \{ display: none !important; \}\s*\.site-nav a, \.site-nav \.more-btn \{ flex-direction: row;/);
});
