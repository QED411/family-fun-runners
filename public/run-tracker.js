// Pure run-tracking logic for the Live Run screen: wall-clock timing and GPS distance.
// No browser APIs here, so it can be unit tested in Node (see test/run-tracker.test.js).

import { haversineMiles } from './execution.js';

const METERS_PER_MILE = 1609.344;

export const GPS_DEFAULTS = {
  maxAccuracyM: 45, // ignore fixes worse than this
  minStepM: 5, // movement below this (or below the fix's accuracy) is treated as GPS jitter
  maxSpeedMps: 12.5, // ~28 mph; anything faster is a GPS jump, not running
  minSpeedMps: 0.4, // slower than a stroll: GPS drift while standing still, not movement
};

export function createRunTracker() {
  return {
    running: false,
    startedAtMs: null, // wall-clock time the current running segment began
    accumulatedMs: 0, // time from earlier segments (before pauses)
    distanceMi: 0, // unrounded running total
    anchor: null, // last accepted position { lat, lon, timeMs }
    manualMi: 0, // treadmill / manual additions
  };
}

export function startTracker(t, nowMs) {
  if (t.running) return t;
  return { ...t, running: true, startedAtMs: nowMs, anchor: null };
}

export function pauseTracker(t, nowMs) {
  if (!t.running) return t;
  return {
    ...t,
    running: false,
    accumulatedMs: t.accumulatedMs + Math.max(0, nowMs - t.startedAtMs),
    startedAtMs: null,
    anchor: null, // don't count distance walked while paused
  };
}

export function elapsedSeconds(t, nowMs) {
  const live = t.running && t.startedAtMs != null ? Math.max(0, nowMs - t.startedAtMs) : 0;
  return Math.floor((t.accumulatedMs + live) / 1000);
}

export function totalMiles(t) {
  return t.distanceMi + t.manualMi;
}

export function addManualMiles(t, miles) {
  return { ...t, manualMi: t.manualMi + Math.max(0, Number(miles) || 0) };
}

/**
 * Feed one GPS fix. Returns the updated tracker.
 * Small moves are not thrown away: the anchor stays put until the runner has moved
 * far enough from it to be sure it is real movement, then the whole step counts.
 */
export function addGpsFix(t, fix, opts = {}) {
  const o = { ...GPS_DEFAULTS, ...opts };
  if (!t.running) return t;
  const { lat, lon, accuracy, timeMs } = fix || {};
  if (![lat, lon, timeMs].every(Number.isFinite)) return t;
  if (Number.isFinite(accuracy) && accuracy > o.maxAccuracyM) return t;

  const point = { lat, lon, timeMs };
  if (!t.anchor) return { ...t, anchor: point };

  const stepM = haversineMiles(t.anchor.lat, t.anchor.lon, lat, lon) * METERS_PER_MILE;
  const jitterM = Math.max(o.minStepM, Number.isFinite(accuracy) ? accuracy : 0);
  if (stepM < jitterM) return t; // keep anchor; movement will add up on later fixes

  const dtSec = (timeMs - t.anchor.timeMs) / 1000;
  if (dtSec <= 0 || stepM / dtSec > o.maxSpeedMps || stepM / dtSec < o.minSpeedMps) {
    // GPS jump, slow drift while standing, or an out-of-order fix: re-anchor without counting it
    return { ...t, anchor: point };
  }
  return { ...t, anchor: point, distanceMi: t.distanceMi + stepM / METERS_PER_MILE };
}

export function formatClock(totalSec) {
  const s = Math.max(0, Math.floor(totalSec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatPace(elapsedSec, miles) {
  if (!(miles > 0.05) || !(elapsedSec > 0)) return '--:--';
  const secPerMile = Math.round(elapsedSec / miles);
  if (secPerMile >= 45 * 60) return '--:--';
  return `${Math.floor(secPerMile / 60)}:${String(secPerMile % 60).padStart(2, '0')} /mi`;
}
