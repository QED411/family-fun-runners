import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addGpsFix,
  addManualMiles,
  createRunTracker,
  elapsedSeconds,
  formatClock,
  formatPace,
  pauseTracker,
  startTracker,
  totalMiles,
} from '../public/run-tracker.js';

const M_PER_DEG_LAT = 111_195; // metres per degree of latitude (mean Earth radius)

// Simulate running due north at `speedMps`, one GPS fix per second.
function simulateRun({ seconds, speedMps, accuracy = 8, noiseM = 0, startMs = 0, seed = 1 }) {
  let rand = seed;
  const noise = () => {
    rand = (rand * 16807) % 2147483647;
    return ((rand / 2147483647) * 2 - 1) * noiseM;
  };
  let t = startTracker(createRunTracker(), startMs);
  for (let s = 0; s <= seconds; s++) {
    const northM = speedMps * s + noise();
    const eastM = noise();
    t = addGpsFix(t, {
      lat: 41.14 + northM / M_PER_DEG_LAT,
      lon: -73.82 + eastM / (M_PER_DEG_LAT * Math.cos((41.14 * Math.PI) / 180)),
      accuracy,
      timeMs: startMs + s * 1000,
    });
  }
  return t;
}

test('counts distance at normal running pace (regression: used to record ~0 miles)', () => {
  // 10:00 /mi pace = 2.682 m/s; 10 minutes should be about 1 mile.
  const t = simulateRun({ seconds: 600, speedMps: 1609.344 / 600 });
  assert.ok(Math.abs(totalMiles(t) - 1) < 0.02, `got ${totalMiles(t)}`);
});

test('counts distance at walking pace', () => {
  // 1.3 m/s for 20 minutes = 1560 m = 0.969 mi
  const t = simulateRun({ seconds: 1200, speedMps: 1.3 });
  assert.ok(Math.abs(totalMiles(t) - 0.969) < 0.03, `got ${totalMiles(t)}`);
});

test('standing still with GPS jitter adds almost nothing', () => {
  const t = simulateRun({ seconds: 600, speedMps: 0, noiseM: 4, accuracy: 10 });
  assert.ok(totalMiles(t) < 0.02, `got ${totalMiles(t)}`);
});

test('running with GPS jitter stays close to the true distance', () => {
  const t = simulateRun({ seconds: 600, speedMps: 2.682, noiseM: 3, accuracy: 8 });
  assert.ok(Math.abs(totalMiles(t) - 1) < 0.06, `got ${totalMiles(t)}`);
});

test('ignores fixes with poor accuracy', () => {
  let t = startTracker(createRunTracker(), 0);
  t = addGpsFix(t, { lat: 41, lon: -73, accuracy: 8, timeMs: 0 });
  t = addGpsFix(t, { lat: 41.001, lon: -73, accuracy: 80, timeMs: 30_000 });
  assert.equal(totalMiles(t), 0);
});

test('rejects GPS jumps that would mean impossible speed', () => {
  let t = startTracker(createRunTracker(), 0);
  t = addGpsFix(t, { lat: 41, lon: -73, accuracy: 5, timeMs: 0 });
  t = addGpsFix(t, { lat: 41.01, lon: -73, accuracy: 5, timeMs: 2000 }); // ~1.1 km in 2 s
  assert.equal(totalMiles(t), 0);
  // ...and carries on normally from the new position
  t = addGpsFix(t, { lat: 41.01 + 30 / M_PER_DEG_LAT, lon: -73, accuracy: 5, timeMs: 12_000 });
  assert.ok(Math.abs(totalMiles(t) * 1609.344 - 30) < 0.5);
});

test('ignores malformed fixes and fixes while paused', () => {
  let t = createRunTracker();
  t = addGpsFix(t, { lat: 41, lon: -73, accuracy: 5, timeMs: 0 });
  assert.equal(t.anchor, null);
  t = startTracker(t, 0);
  t = addGpsFix(t, { lat: NaN, lon: -73, timeMs: 1000 });
  assert.equal(t.anchor, null);
});

test('timer uses the wall clock, so a locked screen does not lose time', () => {
  let t = startTracker(createRunTracker(), 1_000_000);
  // No ticks at all for 25 minutes (phone locked), elapsed is still right.
  assert.equal(elapsedSeconds(t, 1_000_000 + 25 * 60 * 1000), 1500);
  t = pauseTracker(t, 1_000_000 + 25 * 60 * 1000);
  assert.equal(elapsedSeconds(t, 1_000_000 + 60 * 60 * 1000), 1500, 'paused time is not counted');
  t = startTracker(t, 2_000_000_000);
  assert.equal(elapsedSeconds(t, 2_000_000_000 + 30_000), 1530);
});

test('distance walked while paused is not counted', () => {
  let t = startTracker(createRunTracker(), 0);
  t = addGpsFix(t, { lat: 41, lon: -73, accuracy: 5, timeMs: 0 });
  t = addGpsFix(t, { lat: 41 + 100 / M_PER_DEG_LAT, lon: -73, accuracy: 5, timeMs: 40_000 });
  const before = totalMiles(t);
  t = pauseTracker(t, 40_000);
  t = startTracker(t, 400_000);
  t = addGpsFix(t, { lat: 41 + 600 / M_PER_DEG_LAT, lon: -73, accuracy: 5, timeMs: 400_000 });
  assert.equal(totalMiles(t), before);
});

test('start and pause are idempotent', () => {
  const a = startTracker(createRunTracker(), 5);
  assert.equal(startTracker(a, 999), a);
  const p = pauseTracker(a, 10);
  assert.equal(pauseTracker(p, 20), p);
});

test('manual treadmill miles add to the total', () => {
  let t = addManualMiles(createRunTracker(), 0.25);
  t = addManualMiles(t, 0.25);
  t = addManualMiles(t, -3);
  assert.equal(totalMiles(t), 0.5);
});

test('formatClock', () => {
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(65), '01:05');
  assert.equal(formatClock(3725), '1:02:05');
});

test('formatPace never shows 60 seconds (regression)', () => {
  // 599.8 s per mile used to render as "9:60 /mi"
  assert.equal(formatPace(5998, 10), '10:00 /mi');
  assert.equal(formatPace(600, 1), '10:00 /mi');
  assert.equal(formatPace(100, 0), '--:--');
  assert.equal(formatPace(60 * 60, 1), '--:--'); // slower than 45 min/mi
});

test('slow stroller walk still counts', () => {
  // 0.8 m/s for 15 minutes = 720 m = 0.447 mi
  const t = simulateRun({ seconds: 900, speedMps: 0.8, noiseM: 2, accuracy: 6 });
  assert.ok(Math.abs(totalMiles(t) - 0.447) < 0.03, `got ${totalMiles(t)}`);
});

test('the old Live Run logic really did lose the distance (documents the bug that was fixed)', async () => {
  const { haversineMiles } = await import('../public/execution.js');
  // Copy of the previous app.js watchPosition handler.
  let miles = 0;
  let lastPos = null;
  for (let s = 0; s <= 600; s++) {
    const lat = 41.14 + (2.682 * s) / M_PER_DEG_LAT;
    const lon = -73.82;
    if (lastPos) {
      const delta = haversineMiles(lastPos.lat, lastPos.lon, lat, lon);
      if (delta > 0.004 && delta < 0.25) miles = Number((miles + delta).toFixed(2));
    }
    lastPos = { lat, lon };
  }
  assert.equal(miles, 0, 'a 1-mile run at 10:00/mi recorded as 0 miles');
});
