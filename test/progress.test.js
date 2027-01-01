import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeNextStreak } from '../public/progress.js';
import { computeHistoryDebrief } from '../public/execution.js';
import { computeWeighInTrend, formatWeight, kgToLb, lbToKg } from '../public/scales.js';
import { analyzeRestaurantMenu } from '../public/data.js';

test('streak: first log starts at 1', () => {
  assert.equal(computeNextStreak('', 0, '2027-01-05'), 1);
});

test('streak: same day keeps it, next day extends it, a gap resets it', () => {
  assert.equal(computeNextStreak('2027-01-05', 4, '2027-01-05'), 4);
  assert.equal(computeNextStreak('2027-01-04', 4, '2027-01-05'), 5);
  assert.equal(computeNextStreak('2027-01-02', 4, '2027-01-05'), 1);
});

test('streak: crosses month, year and clock-change boundaries', () => {
  assert.equal(computeNextStreak('2026-12-31', 9, '2027-01-01'), 10);
  assert.equal(computeNextStreak('2027-03-13', 2, '2027-03-14'), 3); // US clocks change
  assert.equal(computeNextStreak('2027-03-27', 2, '2027-03-28'), 3); // UK clocks change
});

test('weight conversion round-trips', () => {
  assert.equal(kgToLb(80), 176.4);
  assert.equal(lbToKg(176.4), 80.01);
  assert.equal(formatWeight(80, 'kg'), '80.0 kg');
  assert.equal(formatWeight(0, 'kg'), '--');
});

test('weigh-in trend', () => {
  assert.equal(computeWeighInTrend([]).trendLabel, 'Ready for First Weigh-In');
  const down = computeWeighInTrend([
    { weightKg: 82, createdAt: '2027-01-01T07:00:00Z' },
    { weightKg: 81, createdAt: '2027-01-08T07:00:00Z' },
  ]);
  assert.equal(down.deltaKg, -1);
  assert.equal(down.trendLabel, 'Trending Down ↘');
  assert.equal(down.latest.weightKg, 81);
});

test('weekly debrief counts this week vs last week', () => {
  const now = Date.now();
  const day = 86_400_000;
  const iso = (ms) => new Date(ms).toISOString();
  const logs = [
    { type: 'run', miles: 3, createdAt: iso(now - 1 * day) },
    { type: 'run', miles: 2, createdAt: iso(now - 3 * day) },
    { type: 'meal', miles: 0, createdAt: iso(now - 2 * day) },
    { type: 'run', miles: 4, createdAt: iso(now - 10 * day) },
  ];
  const d = computeHistoryDebrief({ currentStreak: 2, bestStreak: 5 }, logs);
  assert.equal(d.thisWeekMiles, 5);
  assert.equal(d.prevWeekMiles, 4);
  assert.equal(d.thisWeekSessions, 2, 'meals are not sessions');
  assert.match(d.nextAim, /3 days away/);
});

test('menu analyzer matches whole words (regression: "champagne" counted as ham, "eggplant" as egg)', () => {
  const r = analyzeRestaurantMenu('Grilled paneer, champagne glaze\nEggplant parmesan\nChicken tikka\nLentil soup', 'indian', true);
  const text = r.picks.join(' | ');
  assert.match(text, /Lentil soup/);
  assert.doesNotMatch(text, /Chicken/);
  assert.doesNotMatch(text, /Eggplant/);
});

test('menu analyzer respects the no-eggs setting', () => {
  const withEggs = analyzeRestaurantMenu('Scrambled eggs', 'italian', true);
  const noEggs = analyzeRestaurantMenu('Scrambled eggs', 'italian', false);
  assert.match(withEggs.picks[0], /Scrambled eggs/);
  assert.doesNotMatch(noEggs.picks[0], /Scrambled eggs/);
});
