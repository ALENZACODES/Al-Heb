const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { extname, resolve } = require('node:path');
const { chromium } = require('playwright');

const root = resolve(__dirname, '../..');
const git = (args) => execFileSync('git', ['-C', root, ...args], { maxBuffer: 32 * 1024 * 1024 });
const original = process.argv[2] || '7f1aced46cf959b296b6a1943b25c0b5b5ce8a27';

function version(script) {
  return /self\.ALEF_VERSION = "([0-9a-f]+)"/.exec(script)[1];
}

async function check() {
  const { createAppServer, MIME } = await import('../serve.mjs');
  const previous = git(['rev-parse', '--verify', '--end-of-options', original + '^{commit}']).toString().trim();
  const oldFile = (name) => git(['show', previous + ':' + name]);
  const before = version(oldFile('precache-manifest.js'));
  const after = version(readFileSync(resolve(root, 'precache-manifest.js')));
  assert.notEqual(before, after, 'Choose an older release with a different build stamp');

  // Unchanged assets are served from disk. For every changed path, the first release
  // serves its exact committed bytes, including the original page, worker and manifest.
  const changes = git(['diff', '--name-status', '--no-renames', '-z', previous, '--']).toString().split('\0');
  const changed = new Map();
  for (let i = 0; i < changes.length - 1; i += 2) changed.set(changes[i + 1], changes[i]);
  const serveCurrent = createAppServer({ root }).listeners('request')[0];
  let published = false;
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1)) || 'index.html';
    const change = changed.get(path);
    if (published || !change) return serveCurrent(req, res);
    if (change === 'A') { res.writeHead(404); res.end(); return; }
    const body = oldFile(path);
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  });

  await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined });
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
    const url = 'http://127.0.0.1:' + server.address().port;
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('alef:settings', JSON.stringify({ onboarded: true, veilOptOut: true, voice: 'm' })));
    await page.goto(url + '/#/about');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#about-build[data-deploy="' + before + '"]').waitFor();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const originalDocument = await page.evaluate(() => performance.timeOrigin);

    const other = await context.newPage();
    await other.goto(url + '/#/about', { waitUntil: 'domcontentloaded' });
    await other.locator('#about-build[data-deploy="' + before + '"]').waitFor();
    const otherDocument = await other.evaluate(() => performance.timeOrigin);
    // An exercise in the other tab may have unsaved input when the learner accepts here.
    await other.evaluate(() => { document.body.dataset.busy = 'true'; });
    // The pending-banner check starts with the old page listening for updates.
    await page.waitForFunction(() => typeof window.alef?.update?.state === 'function');
    published = true;
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    const reload = page.locator('#alef-update-reload');
    await reload.waitFor({ timeout: 60000 });
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).waiting.state), 'installed');
    const started = Date.now();
    await reload.tap();
    await page.locator('#about-build[data-deploy="' + after + '"]').waitFor({ timeout: 15000 });
    const elapsed = Date.now() - started;
    assert.notEqual(await page.evaluate(() => performance.timeOrigin), originalDocument);
    assert.equal(await other.evaluate(() => performance.timeOrigin), otherDocument);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('alef:settings')).voice), 'm');
    assert.equal(context.pages().length, 2);
    console.log('One tap updated ' + before + ' to ' + after + ' in ' + elapsed + ' ms. The other tab kept its document and the saved voice survived.');
  } finally {
    if (browser) await browser.close();
    server.closeAllConnections();
    await new Promise((closed) => server.close(closed));
  }
}

check().catch((error) => { console.error(error); process.exitCode = 1; });
