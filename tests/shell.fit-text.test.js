import test from 'node:test';
import assert from 'node:assert/strict';

// A fake box: its text needs `need` px at full size and the box is `w` px wide.
function box(need, w) {
  const style = {}; const dataset = {};
  return { isConnected: true, clientWidth: w, clientHeight: 40, style, dataset,
    get scrollWidth() { const f = parseFloat(style.fontSize) || 20; return Math.round(need * f / 20); },
    get scrollHeight() { return 40; } };
}

test('fit-text: a word that fits is untouched; a long word shrinks in steps until it fits; never below 60%', async () => {
  globalThis.getComputedStyle = () => ({ fontSize: '20px' });
  const { fitBox } = await import('../src/shell/fit-text.js');
  const ok = box(50, 80); assert.equal(fitBox(ok), 1); assert.equal(ok.style.fontSize, undefined);
  const long = box(95, 80); assert.equal(fitBox(long), 0.8); assert.equal(long.style.fontSize, '16.0px');
  const huge = box(400, 80); assert.equal(fitBox(huge), 0.6);
  // the next word in the same tile starts again from full size
  Object.defineProperty(long, 'scrollWidth', { get() { const f = parseFloat(long.style.fontSize) || 20; return Math.round(40 * f / 20); } });
  long.style.fontSize = '16.0px'; assert.equal(fitBox(long), 1); assert.equal(long.style.fontSize, '');
});
