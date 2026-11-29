// 29 Nov 2026 polish pass: small contradictions a learner met (dead addresses, a mistyped search, machine dates).
import test from 'node:test';
import assert from 'node:assert/strict';
import { matchRoute } from '../src/shell/router.js';
import { rankEntries, keepBand, BAND } from '../src/vocab/rank.js';
import { longDate, shortDate, isoDate } from '../src/curriculum/calendar.js';

test('addresses people type open a real page: #/torah, #/rhyme-lab, #/profile, #/account', () => {
  assert.equal(matchRoute('#/torah').route?.name, 'torahreader');
  assert.equal(matchRoute('#/rhyme-lab').route?.name, 'rhymelab');
  assert.equal(matchRoute('#/profile').route?.name, 'profile');
  assert.equal(matchRoute('#/account').route?.name, 'profile');
});

test('dictionary: "shlom" finds shalom first, as a close spelling, and an exact spelling still ranks above it', () => {
  const words = [
    { id: 'a', he: 'מֻשְׁלָם', translit: 'mushlam', en: 'perfect', rank: 900 },
    { id: 'b', he: 'שָׁלוֹם', translit: 'shalom', en: 'peace; hello', rank: 40 },
    { id: 'c', he: 'שֻׁלְחָן', translit: 'shulchan', en: 'table', rank: 300 },
  ];
  const near = rankEntries(words, 'shlom').filter((x) => keepBand(x.band, 'shlom', false));
  assert.equal(near[0].entry.id, 'b');
  assert.equal(near[0].band, BAND.near);
  assert.equal(rankEntries(words, 'shalom')[0].band, BAND.translit);
  assert.ok(BAND.translit < BAND.near && BAND.near < BAND.prefix);
});

test('dates a learner reads are written out; the key form stays ISO', () => {
  assert.equal(longDate({ y: 2026, m: 12, d: 5 }), 'Saturday, December 5, 2026');
  assert.equal(longDate('2026-12-05'), 'Saturday, December 5, 2026');
  assert.equal(shortDate('2027-01-23'), 'January 23, 2027');
  assert.equal(isoDate({ y: 2026, m: 12, d: 5 }), '2026-12-05');
});
