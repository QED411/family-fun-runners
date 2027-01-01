// Boots the real public/app.js in Node with a fake DOM and a stubbed Firebase,
// then clicks through the screens changed in this release. Catches template
// errors (undefined variables, bad imports) that the browser would only show at runtime.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { installFakeDom } from './helpers/fake-dom.js';

let dom;
let stub;
let fakeNow = Date.UTC(2027, 0, 6, 15, 0, 0);
const realDateNow = Date.now;

before(async () => {
  register('./helpers/loader-hooks.mjs', import.meta.url);
  dom = installFakeDom();
  Date.now = () => fakeNow;
  stub = await import('./helpers/firebase-stub.js');
  stub.setFakeProfile({
    ownerId: stub.fakeUser.uid,
    clubId: 'test-family',
    clubName: 'Test Family',
    joinCode: 'ABCDEFGH1234',
    displayName: 'Test Parent',
    city: 'Briarcliff Manor, NY',
    targetRace: 'RunThrough Richmond Park Half (Sun, Nov 14, 2027)',
    targetDistance: 'half',
    fitnessLevel: 'beginner',
    trainingMode: 'bodyweight',
    nuffieldMember: false,
    daysPerWeek: 4,
    includeEggs: true,
    nutritionMode: 'simple',
    dailyProteinTarget: 90,
    fastingProtocol: 'none',
    fastingActiveSince: '2027-01-06T08:00:00.000Z',
    struggleWindows: [],
    appleHealthConnected: false,
    totalMiles: 0,
    totalWorkouts: 0,
    floorDays: 0,
    totalXp: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: '',
    interviewCompleted: true,
    createdAt: '2027-01-01T00:00:00.000Z',
    updatedAt: '2027-01-01T00:00:00.000Z',
  });
  await import('../public/app.js');
});

test('app boots and renders the Today tab with the member’s own race countdown', () => {
  const html = dom.appEl.innerHTML;
  assert.match(html, /Family Fun Runners/);
  assert.match(html, /d to RunThrough Richmond Park Half/);
  assert.doesNotMatch(html, /d to Nov 2027/);
});

test('every tab renders without throwing', async () => {
  for (const tab of ['today', 'week', 'order', 'family', 'train']) {
    await dom.click({ action: 'go-tab', tab });
    assert.ok(dom.appEl.innerHTML.length > 500, `${tab} rendered nothing`);
  }
});

test('Train tab lists the family workouts', async () => {
  await dom.click({ action: 'go-tab', tab: 'train' });
  const html = dom.appEl.innerHTML;
  assert.match(html, /Family Workouts/);
  assert.match(html, /Front-Door Starter/);
  assert.match(html, /data-action="open-workout" data-routine="strong-finish"/);
});

test('a workout runs, skips, finishes and logs a strength session the database will accept', async () => {
  stub.calls.addDoc.length = 0;
  await dom.click({ action: 'open-workout', routine: 'ten-minute-reset' });
  assert.match(dom.appEl.innerHTML, /Ten-Minute Reset/);
  assert.match(dom.appEl.innerHTML, /Squat to heel raise/);

  await dom.click({ action: 'workout-start-pause' });
  fakeNow += 55_000; // through the first exercise and its rest
  await dom.click({ action: 'workout-start-pause' }); // pause (re-renders)
  assert.match(dom.appEl.innerHTML, /Push-up/);
  assert.match(dom.appEl.innerHTML, /Resume/);

  await dom.click({ action: 'workout-start-pause' });
  await dom.click({ action: 'workout-skip' });
  fakeNow += 20 * 60_000; // well past the end
  await dom.click({ action: 'workout-start-pause' });
  assert.match(dom.appEl.innerHTML, /Done!/);

  await dom.click({ action: 'workout-finish' });
  const log = stub.calls.addDoc.find((c) => c.path === 'activityLogs')?.data;
  assert.ok(log, 'activity was logged');
  assert.equal(log.type, 'strength');
  assert.equal(log.mode, 'bodyweight');
  assert.match(log.title, /Ten-Minute Reset/);
  assert.ok(log.xpEarned >= 5 && log.xpEarned <= 300);
  assert.ok(log.durationMin >= 1 && log.durationMin <= 360);
  assert.doesNotMatch(dom.appEl.innerHTML, /aria-label="Timed workout"/, 'modal closed');
});

test('Live Run: wall-clock timer, pause, resume and finish without fake miles', async () => {
  stub.calls.addDoc.length = 0;
  await dom.click({ action: 'open-live-run' });
  assert.match(dom.appEl.innerHTML, /Heart-rate zones for your age/);
  await dom.click({ action: 'live-start-pause' });
  fakeNow += 12 * 60_000; // phone locked for 12 minutes, no ticks
  await dom.click({ action: 'live-start-pause' });
  assert.match(dom.appEl.innerHTML, /id="live-elapsed">12:00</);
  assert.match(dom.appEl.innerHTML, /Resume/);
  fakeNow += 60 * 60_000; // paused time is not counted
  await dom.click({ action: 'live-add-quarter' });
  assert.match(dom.appEl.innerHTML, /id="live-miles">0.25</);
  await dom.click({ action: 'live-finish' });
  const log = stub.calls.addDoc.find((c) => c.path === 'activityLogs')?.data;
  assert.equal(log.type, 'run');
  assert.equal(log.durationMin, 12);
  assert.equal(log.miles, 0.25);
});

test('age for heart-rate zones is stored on the device only', async () => {
  await dom.click({ action: 'open-live-run' });
  await dom.change('hr-age-input', '15');
  assert.equal(dom.storage.get('ffr.hrAge.test-uid-123'), '15');
  assert.match(dom.appEl.innerHTML, /Est\. max 198 bpm/);
  const profileWrites = stub.calls.setDoc.filter((c) => c.path.startsWith('members/'));
  assert.ok(profileWrites.every((c) => !('age' in c.data) && !('hrAge' in c.data)));
  await dom.change('hr-age-input', '');
  assert.equal(dom.storage.has('ffr.hrAge.test-uid-123'), false);
  await dom.click({ action: 'close-live-run' });
});

test('restores Date.now', () => {
  Date.now = realDateNow;
  assert.ok(Date.now() > 0);
});
