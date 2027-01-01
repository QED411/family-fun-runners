import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWorkoutPlan,
  getRoutine,
  getWorkoutPosition,
  routineMinutes,
  skipToNextStep,
  WORKOUT_LEVELS,
  WORKOUT_ROUTINES,
  workoutXp,
  workSecondsDone,
} from '../public/workouts.js';

const tiny = {
  id: 'tiny',
  workSec: 30,
  restSec: 10,
  rounds: 2,
  roundRestSec: 60,
  exercises: [{ name: 'A' }, { name: 'B' }],
};

test('plan: work/rest per round, round rest between rounds, nothing at the end', () => {
  const plan = buildWorkoutPlan(tiny);
  assert.deepEqual(
    plan.steps.map((s) => `${s.kind}:${s.label}:${s.durationSec}`),
    ['work:A:30', 'rest:Rest:10', 'work:B:30', 'round-rest:Round 1 done: rest:60', 'work:A:30', 'rest:Rest:10', 'work:B:30']
  );
  assert.equal(plan.totalSec, 200);
  assert.equal(plan.steps[4].startSec, 130);
  assert.equal(plan.steps[4].round, 2);
});

test('position: current step, seconds left, next exercise', () => {
  const plan = buildWorkoutPlan(tiny);
  let p = getWorkoutPosition(plan, 0);
  assert.equal(p.step.label, 'A');
  assert.equal(p.remainingSec, 30);
  assert.equal(p.next.label, 'B');
  p = getWorkoutPosition(plan, 35);
  assert.equal(p.step.kind, 'rest');
  assert.equal(p.remainingSec, 5);
  p = getWorkoutPosition(plan, 199);
  assert.equal(p.step.label, 'B');
  assert.equal(p.next, null);
  assert.equal(getWorkoutPosition(plan, 200).done, true);
  assert.equal(getWorkoutPosition(plan, -5).step.label, 'A');
});

test('skip jumps to the start of the next step', () => {
  const plan = buildWorkoutPlan(tiny);
  assert.equal(skipToNextStep(plan, 12), 30);
  assert.equal(skipToNextStep(plan, 75), 130);
  assert.equal(skipToNextStep(plan, 500), 200);
});

test('work seconds and XP count only work, with a finishing bonus', () => {
  const plan = buildWorkoutPlan(tiny);
  assert.equal(workSecondsDone(plan, 45), 35);
  assert.equal(workSecondsDone(plan, 200), 120);
  assert.equal(workoutXp(plan, 200), 16); // 2 min work x 3 + 10
  assert.equal(workoutXp(plan, 0), 5, 'database minimum');
});

test('empty or missing routine gives an empty plan', () => {
  assert.equal(buildWorkoutPlan(null).totalSec, 0);
  assert.equal(getWorkoutPosition(buildWorkoutPlan({ exercises: [] }), 0).done, true);
});

test('every built-in routine is complete and sensible', () => {
  const ids = new Set();
  for (const r of WORKOUT_ROUTINES) {
    assert.ok(!ids.has(r.id), `duplicate id ${r.id}`);
    ids.add(r.id);
    assert.ok(WORKOUT_LEVELS[r.level], `${r.id}: unknown level`);
    assert.ok(r.exercises.length >= 4, `${r.id}: too few exercises`);
    for (const ex of r.exercises) {
      for (const f of ['name', 'cue', 'easier', 'harder']) assert.ok(ex[f], `${r.id}/${ex.name}: missing ${f}`);
    }
    const mins = routineMinutes(r);
    assert.ok(mins >= 5 && mins <= 30, `${r.id}: ${mins} min`);
    const xp = workoutXp(buildWorkoutPlan(r), buildWorkoutPlan(r).totalSec);
    assert.ok(xp >= 5 && xp <= 300, `${r.id}: xp ${xp} outside what Firestore rules accept`);
    assert.equal(getRoutine(r.id), r);
  }
  assert.ok(WORKOUT_ROUTINES.some((r) => r.level === 'starter'));
  assert.ok(WORKOUT_ROUTINES.some((r) => r.level === 'strong'));
});
