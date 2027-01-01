import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateMaxHr, getHrZone } from '../public/execution.js';

test('estimateMaxHr uses 208 - 0.7 x age', () => {
  assert.equal(estimateMaxHr(47), 175);
  assert.equal(estimateMaxHr(15), 198);
  assert.equal(estimateMaxHr(0), null);
  assert.equal(estimateMaxHr('abc'), null);
  assert.equal(estimateMaxHr(130), null);
});

test('the same heart rate is a different zone for a teenager and a 47-year-old', () => {
  // 140 bpm: 71% of a 15-year-old's est. max (198), 80% of a 47-year-old's (175)
  assert.equal(getHrZone(140, 15).zone, 'Zone 3');
  assert.equal(getHrZone(140, 47).zone, 'Zone 4+');
  assert.equal(getHrZone(115, 15).zone, 'Zone 1');
  assert.equal(getHrZone(115, 47).zone, 'Zone 2');
});

test('without an age it keeps the original fixed thresholds', () => {
  assert.equal(getHrZone(100).zone, 'Zone 1');
  assert.equal(getHrZone(120).zone, 'Zone 2');
  assert.equal(getHrZone(150).zone, 'Zone 3');
  assert.equal(getHrZone(170).zone, 'Zone 4+');
});

test('no reading means not connected', () => {
  assert.equal(getHrZone(0, 40).zone, '--');
});
