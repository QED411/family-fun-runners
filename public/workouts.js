// Timed interval workouts for the whole family.
// Original routines written for Family Fun Runners (no equipment beyond a chair, counter or park bench).
// Pure logic only, so it can be unit tested in Node (see test/workouts.test.js).

export const WORKOUT_LEVELS = {
  starter: 'Starter',
  building: 'Building',
  strong: 'Strong',
};

export const WORKOUT_ROUTINES = [
  {
    id: 'front-door-starter',
    name: 'Front-Door Starter',
    level: 'starter',
    forWho: 'Anyone starting from zero, or coming back after a break',
    where: 'Living room, a chair and a kitchen counter',
    workSec: 30,
    restSec: 30,
    rounds: 2,
    roundRestSec: 90,
    exercises: [
      { name: 'Sit-to-stand', cue: 'Stand up from a chair and sit back down slowly.', easier: 'Use your hands on your thighs', harder: 'Pause just above the seat' },
      { name: 'Counter push-up', cue: 'Hands on the counter edge, lower your chest, press away.', easier: 'Step your feet closer', harder: 'Use a lower surface like a bench' },
      { name: 'Heel raises', cue: 'Hold the counter, rise onto your toes, lower for 2 seconds.', easier: 'Smaller range', harder: 'One leg at a time' },
      { name: 'Glute bridge', cue: 'Lie on your back, feet flat, lift your hips and squeeze.', easier: 'Lower halfway', harder: 'Hold 3 seconds at the top' },
      { name: 'Side-step shuffle', cue: 'Four steps left, four steps right, knees soft.', easier: 'Walk it', harder: 'Stay low the whole time' },
      { name: 'Dead bug', cue: 'On your back, arms up, lower opposite arm and leg slowly.', easier: 'Arms only', harder: 'Straighten the leg fully' },
    ],
  },
  {
    id: 'family-park-circuit',
    name: 'Family Park Circuit',
    level: 'starter',
    forWho: 'Kids and parents together; everyone works at their own pace',
    where: 'Local park with a bench; walk there together as the warm-up',
    workSec: 40,
    restSec: 20,
    rounds: 3,
    roundRestSec: 60,
    exercises: [
      { name: 'Bench step-ups', cue: 'Step up, stand tall, step down. Switch the lead leg each round.', easier: 'Use the kerb or a low step', harder: 'Drive the knee up at the top' },
      { name: 'Bench incline push-up', cue: 'Hands on the bench, body straight, chest to the edge.', easier: 'Hands on the backrest', harder: 'Feet on the bench, hands on the ground' },
      { name: 'Bear crawl', cue: 'Hands and feet, knees just off the ground, crawl 5 metres and back.', easier: 'Crawl on hands and knees', harder: 'Go backwards on the return' },
      { name: 'Walking lunges', cue: 'Long steps, back knee towards the grass, stay tall.', easier: 'Shorter steps', harder: 'Pause at the bottom' },
      { name: 'Skater hops', cue: 'Bound side to side, land softly on one foot.', easier: 'Step side to side', harder: 'Reach for the ground on each landing' },
      { name: 'Plank shoulder taps', cue: 'High plank, tap the opposite shoulder, hips still.', easier: 'Knees down', harder: 'Feet close together' },
    ],
  },
  {
    id: 'runners-strength',
    name: "Runner's Strength",
    level: 'building',
    forWho: 'Anyone training for a 5K to half marathon; 2 times a week on non-run days',
    where: 'Anywhere with a wall to hold',
    workSec: 45,
    restSec: 15,
    rounds: 3,
    roundRestSec: 90,
    exercises: [
      { name: 'Reverse lunge (alternating)', cue: 'Step back, lower with control, push through the front heel.', easier: 'Hold a wall', harder: 'Slow 3-second lower' },
      { name: 'Single-leg hip hinge', cue: 'Hinge forward on one leg, back flat, other leg reaching back. Switch halfway.', easier: 'Toes of back foot stay on the floor', harder: 'Pause with your chest parallel to the floor' },
      { name: 'Single-leg calf raise', cue: 'On a step edge, full rise, slow lower. Switch halfway.', easier: 'Both feet', harder: 'Bent knee for the lower calf' },
      { name: 'Side plank', cue: 'Elbow under shoulder, hips high. Switch sides halfway.', easier: 'Bottom knee down', harder: 'Lift the top leg' },
      { name: 'Bridge march', cue: 'Hold a glute bridge and lift one foot at a time.', easier: 'Plain bridge hold', harder: 'Arms across your chest' },
      { name: 'Lateral lunge', cue: 'Big step to the side, sit into that hip, push back.', easier: 'Smaller step', harder: 'Touch the floor at the bottom' },
    ],
  },
  {
    id: 'ten-minute-reset',
    name: 'Ten-Minute Reset',
    level: 'building',
    forWho: 'Busy days; fits before school drop-off or between calls',
    where: 'Any floor space',
    workSec: 50,
    restSec: 10,
    rounds: 2,
    roundRestSec: 30,
    exercises: [
      { name: 'Squat to heel raise', cue: 'Squat down, stand up and finish on your toes.', easier: 'Squat to a chair', harder: 'Add a small jump' },
      { name: 'Push-up', cue: 'Body in a straight line, chest to the floor.', easier: 'Knees down or hands on a sofa', harder: '3-second lower' },
      { name: 'Hollow hold', cue: 'Lower back pressed down, shoulders and legs lifted.', easier: 'Knees bent', harder: 'Arms overhead' },
      { name: 'Alternating reverse lunge', cue: 'Step back, lower, return. Alternate legs.', easier: 'Hold a wall', harder: 'Knee drive on the way up' },
      { name: 'Step-back burpee', cue: 'Hands down, step back to plank, step in, stand.', easier: 'Skip the plank, just squat and stand', harder: 'Jump back and jump up' },
    ],
  },
  {
    id: 'strong-finish',
    name: 'Strong Finish',
    level: 'strong',
    forWho: 'Experienced; teenagers and adults who already train regularly',
    where: 'Any floor space; land softly on jumps',
    workSec: 40,
    restSec: 20,
    rounds: 4,
    roundRestSec: 60,
    exercises: [
      { name: 'Jump squats', cue: 'Sit back, explode up, land quietly.', easier: 'Fast bodyweight squats', harder: 'Pause at the bottom before each jump' },
      { name: 'Push-ups', cue: 'Full range, steady tempo.', easier: 'Hands raised', harder: 'Feet raised' },
      { name: 'Split-squat switches', cue: 'Lunge stance, jump and switch legs in the air.', easier: 'Step the switch', harder: 'Two pulses at the bottom' },
      { name: 'Pike push-up', cue: 'Hips high, lower your head between your hands.', easier: 'Hands on a step', harder: 'Feet on a step' },
      { name: 'Burpees', cue: 'Chest to the floor, jump and reach at the top.', easier: 'Step back and in', harder: 'Tuck jump at the top' },
      { name: 'Plank to push-up position', cue: 'Elbows to hands and back, hips still.', easier: 'Knees down', harder: 'Feet together' },
    ],
  },
];

export function getRoutine(id) {
  return WORKOUT_ROUTINES.find((r) => r.id === id) || null;
}

/**
 * Expand a routine into an ordered list of timed steps.
 * No rest after the last exercise of a round; a longer round rest between rounds; none at the very end.
 */
export function buildWorkoutPlan(routine) {
  if (!routine || !Array.isArray(routine.exercises) || routine.exercises.length === 0) {
    return { routineId: routine?.id || null, steps: [], totalSec: 0 };
  }
  const rounds = Math.max(1, Math.floor(routine.rounds || 1));
  const workSec = Math.max(1, Math.floor(routine.workSec || 30));
  const restSec = Math.max(0, Math.floor(routine.restSec || 0));
  const roundRestSec = Math.max(0, Math.floor(routine.roundRestSec || 0));
  const steps = [];
  let t = 0;
  const push = (step) => {
    steps.push({ ...step, startSec: t });
    t += step.durationSec;
  };
  for (let r = 1; r <= rounds; r++) {
    routine.exercises.forEach((ex, i) => {
      push({ kind: 'work', label: ex.name, exercise: ex, round: r, durationSec: workSec });
      const lastInRound = i === routine.exercises.length - 1;
      if (!lastInRound && restSec > 0) {
        push({ kind: 'rest', label: 'Rest', round: r, durationSec: restSec });
      }
    });
    if (r < rounds && roundRestSec > 0) {
      push({ kind: 'round-rest', label: `Round ${r} done: rest`, round: r, durationSec: roundRestSec });
    }
  }
  return { routineId: routine.id, rounds, steps, totalSec: t };
}

/** Where the workout is at `elapsedSec`: the current step, seconds left in it, and what comes next. */
export function getWorkoutPosition(plan, elapsedSec) {
  const steps = plan?.steps || [];
  const e = Math.max(0, Math.floor(elapsedSec || 0));
  if (steps.length === 0 || e >= plan.totalSec) {
    return { done: true, index: steps.length, step: null, remainingSec: 0, next: null };
  }
  let lo = 0;
  let hi = steps.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (steps[mid].startSec <= e) lo = mid;
    else hi = mid - 1;
  }
  const step = steps[lo];
  const nextWork = steps.slice(lo + 1).find((s) => s.kind === 'work') || null;
  return {
    done: false,
    index: lo,
    step,
    remainingSec: step.startSec + step.durationSec - e,
    next: nextWork,
  };
}

/** Elapsed time at the start of the step after the current one (for a Skip button). */
export function skipToNextStep(plan, elapsedSec) {
  const pos = getWorkoutPosition(plan, elapsedSec);
  if (pos.done) return plan?.totalSec || 0;
  return pos.step.startSec + pos.step.durationSec;
}

/** Seconds of actual work (not rest) completed by `elapsedSec`. */
export function workSecondsDone(plan, elapsedSec) {
  const e = Math.max(0, elapsedSec || 0);
  return (plan?.steps || [])
    .filter((s) => s.kind === 'work')
    .reduce((sum, s) => sum + Math.max(0, Math.min(s.durationSec, e - s.startSec)), 0);
}

/** XP for a workout: 3 XP per minute of work, 10 bonus for finishing. Clamped to the 5..300 the database allows. */
export function workoutXp(plan, elapsedSec) {
  const workMin = workSecondsDone(plan, elapsedSec) / 60;
  const finished = (plan?.totalSec || 0) > 0 && elapsedSec >= plan.totalSec;
  return Math.max(5, Math.min(300, Math.round(workMin * 3 + (finished ? 10 : 0))));
}

export function routineMinutes(routine) {
  return Math.round(buildWorkoutPlan(routine).totalSec / 60);
}
