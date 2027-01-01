import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRaceDate, RACES_2027, resolveTargetRace } from '../public/data.js';
import { getLocalRacesForCity } from '../public/local-discovery.js';

test('parseRaceDate reads the formats used in the app', () => {
  assert.equal(parseRaceDate('Sat, Nov 13, 2027'), '2027-11-13');
  assert.equal(parseRaceDate('~Sat, Nov 6, 2027'), '2027-11-06');
  assert.equal(parseRaceDate('~Nov 13–14, 2027'), '2027-11-13');
  assert.equal(parseRaceDate('Sun, 14 November 2027'), null, 'day-first is not guessed');
  assert.equal(parseRaceDate('Early Nov 2027 (TBA)'), null);
  assert.equal(parseRaceDate('Feb 30, 2027'), null);
  assert.equal(parseRaceDate(''), null);
});

test('parseRaceDate with no year picks the next occurrence', () => {
  assert.equal(parseRaceDate('Pocantico Hills Marathon (Sat, Nov 13)', '2027-01-01'), '2027-11-13');
  assert.equal(parseRaceDate('Pocantico Hills Marathon (Sat, Nov 13)', '2027-11-14'), '2028-11-13');
  assert.equal(parseRaceDate('Race (Nov 13)', '2027-11-13'), '2027-11-13', 'race day itself counts');
});

test('resolveTargetRace uses each member’s own race (regression: was always Pocantico)', () => {
  const richmond = resolveTargetRace('RunThrough Richmond Park Half (Sun, Nov 14, 2027)', RACES_2027, '2027-01-01');
  assert.deepEqual(richmond, { name: 'RunThrough Richmond Park Half', isoDate: '2027-11-14' });
});

test('resolveTargetRace falls back to the race list when the text has no date', () => {
  const r = resolveTargetRace('Pocantico Hills Marathon & Half', RACES_2027, '2027-01-01');
  assert.equal(r.isoDate, '2027-11-13');
});

test('resolveTargetRace returns null when no date can be found', () => {
  assert.equal(resolveTargetRace('Local Fun Run / Half Marathon', RACES_2027, '2027-01-01'), null);
  assert.equal(resolveTargetRace('', RACES_2027), null);
});

test('every curated race has a date the countdown can read, or is marked TBA', () => {
  for (const r of RACES_2027) {
    const iso = parseRaceDate(r.date, '2027-01-01');
    assert.ok(iso || /TBA/i.test(r.date), `${r.name}: unreadable date "${r.date}"`);
  }
});

test('local race finder shows only the member’s own hub', () => {
  const br = getLocalRacesForCity('Briarcliff Manor, NY');
  assert.ok(br.isCurated);
  assert.ok(br.localEvents.every((e) => e.cityHub === 'Briarcliff Manor, NY'));
  const other = getLocalRacesForCity('Denver, CO');
  assert.equal(other.isCurated, false);
  assert.ok(other.localEvents.length > 0);
});
