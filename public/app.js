import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getStandaloneUrl,
  handleFirestoreError,
  initFirebase,
  isEmbeddedPreview,
  limit,
  onAuthStateChanged,
  onSnapshot,
  OperationType,
  orderBy,
  query,
  setDoc,
  signInWithGoogle,
  signOutUser,
  where,
} from './firebase-client.js';
import {
  analyzeRestaurantMenu,
  buildCalendarIcs,
  BUILTIN_GO_TO_SPOTS,
  CITY_HUBS,
  daysUntil,
  DEFAULT_STRUGGLE_WINDOWS,
  DEFAULT_WEEK_DAYS,
  EXERCISES,
  FASTING_PROTOCOLS,
  FOUNDING_ROSTER,
  getActiveCoachMoment,
  getTodayIsoDate,
  QUEST_MILESTONES,
  RACES_2027,
  resolveTargetRace,
  SIMPLE_HOME_STAPLES,
} from './data.js';
import {
  buildShoppingListText,
  RESTOCK_CADENCE,
  SUPERMARKET_HUBS,
} from './supermarkets.js';
import {
  AUDIO_PRESETS,
  computeHistoryDebrief,
  connectBluetoothHeartRate,
  fetchTomorrowWeather,
  getClothingRecommendation,
  estimateMaxHr,
  getHrZone,
  GRIT_QUOTES,
  LOCAL_PARKRUNS,
  MICRO_WINS,
  NEIGHBORHOOD_ROUTES,
  speakCoachCue,
} from './execution.js';
import {
  COMPATIBLE_SCALES,
  computeWeighInTrend,
  formatWeight,
  HOUSEHOLD_SHIPPING_HUBS,
  lbToKg,
} from './scales.js';
import {
  detectCountryFromCity,
  fetchWeatherForCoords,
  geocodeLocation,
  getLocalParkrunForCity,
  getLocalRacesForCity,
  getLocalRouteForCity,
  getLocalSupermarketsForCity,
  slugifyClubId,
} from './local-discovery.js';
import { computeNextStreak } from './progress.js';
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
} from './workouts.js';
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
} from './run-tracker.js';

function freshLiveRun() {
  return {
    tracker: createRunTracker(),
    bpm: 0,
    voiceOn: true,
    gpsStatus: 'Ready',
    nextCueAtSec: 300,
  };
}

function liveElapsedSec() {
  return elapsedSeconds(state.liveRun.tracker, Date.now());
}

// Age for heart-rate zones is kept on this device only (never sent to the cloud),
// keyed per signed-in person so family members sharing a phone don't overwrite each other.
function hrAgeKey() {
  return `ffr.hrAge.${state.user?.uid || 'guest'}`;
}

function getLocalAge() {
  try {
    const v = Number(localStorage.getItem(hrAgeKey()));
    return v >= 5 && v <= 100 ? v : null;
  } catch {
    return null;
  }
}

function setLocalAge(raw) {
  const v = Math.round(Number(raw));
  try {
    if (v >= 5 && v <= 100) localStorage.setItem(hrAgeKey(), String(v));
    else localStorage.removeItem(hrAgeKey());
  } catch {
    // storage unavailable (private mode); zones fall back to fixed thresholds
  }
}

function liveMiles() {
  return totalMiles(state.liveRun.tracker);
}

// --- Timed workouts ---
function workoutElapsedSec() {
  const w = state.workout;
  if (!w) return 0;
  return Math.min(w.plan.totalSec, elapsedSeconds(w.tracker, Date.now()) + w.skipOffsetSec);
}

function stopWorkoutTicker() {
  clearInterval(workoutInterval);
  workoutInterval = null;
}

function announceWorkoutStep(pos) {
  if (!state.workout?.voiceOn || pos.done) return;
  const st = pos.step;
  if (st.kind === 'work') {
    speakCoachCue(`${st.label}. ${st.durationSec} seconds. ${st.exercise?.cue || ''}`);
  } else {
    speakCoachCue(`${st.label}. ${pos.next ? `Next up: ${pos.next.label}.` : ''}`);
  }
}

function tickWorkout() {
  const w = state.workout;
  if (!w) return stopWorkoutTicker();
  const elapsed = workoutElapsedSec();
  const pos = getWorkoutPosition(w.plan, elapsed);
  if (pos.done) {
    w.tracker = pauseTracker(w.tracker, Date.now());
    stopWorkoutTicker();
    if (w.voiceOn) speakCoachCue('Workout complete. Great work. Tap finish to log it.');
    render();
    return;
  }
  if (pos.index !== w.lastStepIndex) {
    w.lastStepIndex = pos.index;
    announceWorkoutStep(pos);
    render();
    return;
  }
  const el = document.getElementById('workout-countdown');
  if (el) el.textContent = formatClock(pos.remainingSec);
  const totalEl = document.getElementById('workout-elapsed');
  if (totalEl) totalEl.textContent = `${formatClock(elapsed)} / ${formatClock(w.plan.totalSec)}`;
}

// --- Reactive App State ---
const state = {
  tab: 'today',
  darkMode: false,
  user: null,
  authReady: false,
  myProfile: null,
  activeClub: null,
  members: [],
  logs: [],
  cheers: [],
  invites: [],
  weekDays: DEFAULT_WEEK_DAYS.map((d) => ({ ...d })),
  savedOrders: [],
  weighIns: [],
  weightUnit: 'lb',
  scaleRegion: 'us',
  showInterview: false,
  interviewStep: 0,
  interviewDraft: null,
  equipView: 'bodyweight',
  includeEggsLocal: true,
  foodDepthLocal: 'simple',
  shopHub: 'local',
  showAllHubsRaces: false,
  leaderboardSort: 'xp',
  menuInput: '',
  menuCuisine: 'italian',
  menuResult: null,
  timerSec: 40,
  timerRunning: false,
  saving: false,
  toast: null,
  authFallbackError: null,
  inviteParams: parseUrlParams(),
  showAddSpot: false,
  showCustomLog: false,
  showStruggleEditor: false,
  weather: null,
  weatherCity: '',
  includeCoffeeStop: true,
  quoteIdx: new Date().getDate() % GRIT_QUOTES.length,
  kitPhotoDataUrl: null,
  showLiveRun: false,
  liveRun: freshLiveRun(),
  postRunDebrief: null,
  workout: null,
  completedMicroWins: {},
  hypeBanner: null,
};

let unsubs = [];
let clubUnsubs = [];
let attachedClubId = null;
let timerInterval = null;
let toastTimeout = null;
let fastingTickInterval = null;
let liveRunInterval = null;
let workoutInterval = null;
let gpsWatchId = null;

function generateJoinCode(len = 12) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(len);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

async function ensureWeatherForCity(city) {
  const target = String(city || 'Briarcliff Manor, NY').trim();
  if (state.weatherCity === target && state.weather) return;
  state.weatherCity = target;
  const geo = await geocodeLocation(target);
  if (geo) {
    state.weather = await fetchWeatherForCoords(geo.lat, geo.lon, geo.unit);
  } else {
    state.weather = await fetchTomorrowWeather(target);
  }
  render();
}

function parseUrlParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    invite: p.get('invite') || '',
    club: p.get('club') || '',
    clubName: p.get('clubName') || '',
    code: p.get('code') || '',
    newClub: p.get('newclub') === '1',
    city: p.get('city') || '',
    slot: p.get('slot') || '',
    steps: Number(p.get('steps') || 0),
    miles: Number(p.get('miles') || 0),
    weight: Number(p.get('weight') || 0),
    unit: p.get('unit') === 'kg' ? 'kg' : 'lb',
    hasInvite: Boolean(p.get('invite') || p.get('city') || p.get('slot') || p.get('club') || p.get('code') || p.get('newclub') === '1'),
    hasHealthImport: Boolean(p.get('steps') || p.get('miles')),
    hasScaleImport: Boolean(p.get('weight')),
  };
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  state.toast = msg;
  render();
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    state.toast = null;
    render();
  }, 3400);
}

function getCurrentProfile() {
  if (!state.user) return null;
  return state.myProfile || state.members.find((m) => m.ownerId === state.user.uid) || null;
}

function getActiveClubId() {
  const me = getCurrentProfile();
  if (me?.clubId) return me.clubId;
  if (state.inviteParams.club) return state.inviteParams.club;
  return 'thaker-bagga';
}

function getActiveClubName() {
  const me = getCurrentProfile();
  if (me?.clubName) return me.clubName;
  if (state.activeClub?.clubName) return state.activeClub.clubName;
  if (state.inviteParams.clubName) return state.inviteParams.clubName;
  return 'Thaker & Bagga Family';
}

function getActiveClubJoinCode() {
  const me = getCurrentProfile();
  return state.activeClub?.joinCode || me?.joinCode || state.inviteParams.code || '';
}

function getMyLogs() {
  if (!state.user) return [];
  return state.logs.filter((l) => l.ownerId === state.user.uid);
}

function openInterviewModal(forceNewClub = false) {
  const existing = getCurrentProfile();
  const isNewClub = forceNewClub || state.inviteParams.newClub || (Boolean(state.inviteParams.club) && !state.inviteParams.code && state.inviteParams.club !== 'thaker-bagga');
  const slotObj = !isNewClub
    ? FOUNDING_ROSTER.find((s) => s.slotId === (existing?.rosterSlot || state.inviteParams.slot))
    : null;
  const city = existing?.city || slotObj?.city || state.inviteParams.city || 'Briarcliff Manor, NY';
  const clubName = existing?.clubName || state.inviteParams.clubName || (isNewClub ? '' : 'Thaker & Bagga Family');
  const clubId = existing?.clubId || state.inviteParams.club || (isNewClub ? slugifyClubId(clubName) : 'thaker-bagga');
  const joinCode = existing?.joinCode || state.activeClub?.joinCode || state.inviteParams.code || '';
  const localRaceSet = getLocalRacesForCity(city);

  state.interviewDraft = {
    clubMode: isNewClub ? 'create' : 'join',
    clubId,
    clubName,
    joinCode,
    displayName: existing?.displayName || slotObj?.displayName || '',
    rosterSlot: existing?.rosterSlot || slotObj?.slotId || '',
    city,
    targetRace:
      existing?.targetRace ||
      slotObj?.defaultRace ||
      (localRaceSet.localEvents[0] ? `${localRaceSet.localEvents[0].name} (${localRaceSet.localEvents[0].date})` : `Local Fun Run / Half near ${city}`),
    targetDistance: existing?.targetDistance || slotObj?.defaultDistance || 'half',
    fitnessLevel: existing?.fitnessLevel || slotObj?.defaultLevel || 'beginner',
    trainingMode: existing?.trainingMode || slotObj?.defaultMode || 'bodyweight',
    nuffieldMember: existing?.nuffieldMember ?? slotObj?.nuffieldMember ?? false,
    daysPerWeek: existing?.daysPerWeek || 4,
    includeEggs: existing?.includeEggs ?? true,
    nutritionMode: existing?.nutritionMode || 'simple',
    dailyProteinTarget: existing?.dailyProteinTarget || 90,
    fastingProtocol: existing?.fastingProtocol || slotObj?.defaultFasting || '16_8',
    struggleWindows: existing?.struggleWindows?.length
      ? existing.struggleWindows.map((w) => ({ ...w }))
      : DEFAULT_STRUGGLE_WINDOWS.map((w) => ({ ...w })),
    appleHealthConnected: existing?.appleHealthConnected ?? false,
  };
  state.interviewStep = 0;
  state.showInterview = true;
  render();
}

async function ensureSignedIn() {
  const { auth } = await initFirebase();
  if (auth.currentUser) return auth.currentUser;
  try {
    state.authFallbackError = null;
    const u = await signInWithGoogle();
    return u;
  } catch (err) {
    const code = err?.code || '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      state.authFallbackError =
        'Sign-in popup could not complete inside this view. Open directly in Safari or Chrome to sign in with Google.';
      render();
    } else {
      showToast('Sign-in was cancelled. Tap Sign In whenever ready.');
    }
    return null;
  }
}

function cleanupClubListeners() {
  clubUnsubs.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
  clubUnsubs = [];
  attachedClubId = null;
}

function cleanupListeners() {
  cleanupClubListeners();
  unsubs.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
  unsubs = [];
}

function attachClubListeners(db, clubId) {
  if (!clubId || attachedClubId === clubId) return;
  cleanupClubListeners();
  attachedClubId = clubId;

  clubUnsubs.push(
    onSnapshot(
      doc(db, 'clubs', clubId),
      (snap) => {
        state.activeClub = snap.exists() ? snap.data() : null;
        render();
      },
      (err) => handleFirestoreError(err, OperationType.GET, `clubs/${clubId}`)
    )
  );

  clubUnsubs.push(
    onSnapshot(
      query(collection(db, 'members'), where('clubId', '==', clubId), limit(60)),
      (snap) => {
        state.members = snap.docs.map((d) => d.data());
        render();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'members')
    )
  );

  clubUnsubs.push(
    onSnapshot(
      query(collection(db, 'activityLogs'), where('clubId', '==', clubId), limit(80)),
      (snap) => {
        state.logs = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        render();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'activityLogs')
    )
  );

  clubUnsubs.push(
    onSnapshot(
      query(collection(db, 'cheers'), where('clubId', '==', clubId), limit(120)),
      (snap) => {
        state.cheers = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        render();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'cheers')
    )
  );
}

async function startAuthListener() {
  const { auth, db } = await initFirebase();
  onAuthStateChanged(auth, (nextUser) => {
    cleanupListeners();
    state.user = nextUser;
    state.authReady = true;

    if (!nextUser) {
      state.myProfile = null;
      state.activeClub = null;
      state.members = [];
      state.logs = [];
      state.cheers = [];
      state.invites = [];
      state.savedOrders = [];
      state.weighIns = [];
      render();
      return;
    }

    // 1. Owner's own profile doc -> bootstraps club-scoped listeners once joined/created
    unsubs.push(
      onSnapshot(
        doc(db, 'members', nextUser.uid),
        (snap) => {
          state.myProfile = snap.exists() ? snap.data() : null;
          const me = state.myProfile;
          if (me) {
            state.includeEggsLocal = me.includeEggs;
            state.foodDepthLocal = me.nutritionMode || 'simple';
            state.equipView = me.nuffieldMember ? 'nuffield' : me.trainingMode === 'gym' ? 'gym' : 'bodyweight';
            const country = detectCountryFromCity(me.city);
            state.shopHub = 'local';
            state.weightUnit = country === 'US' ? 'lb' : 'kg';
            state.scaleRegion = country === 'US' ? 'us' : country === 'AU' ? 'au' : 'uk';
            ensureWeatherForCity(me.city);
            if (me.clubId) {
              attachClubListeners(db, me.clubId);
            }
          } else {
            cleanupClubListeners();
            state.activeClub = null;
            state.members = [];
            state.logs = [];
            state.cheers = [];
          }
          render();
        },
        (err) => handleFirestoreError(err, OperationType.GET, `members/${nextUser.uid}`)
      )
    );

    // 2. Strictly owner-only private collections
    unsubs.push(
      onSnapshot(
        query(collection(db, 'familyInvites'), where('ownerId', '==', nextUser.uid), limit(30)),
        (snap) => {
          state.invites = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
          render();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'familyInvites')
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'weekPlans', nextUser.uid),
        (snap) => {
          if (snap.exists() && Array.isArray(snap.data().days) && snap.data().days.length === 7) {
            state.weekDays = snap.data().days;
            render();
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `weekPlans/${nextUser.uid}`)
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'defaultOrders'), where('ownerId', '==', nextUser.uid), limit(30)),
        (snap) => {
          state.savedOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'defaultOrders')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'weighIns'), where('ownerId', '==', nextUser.uid), limit(60)),
        (snap) => {
          state.weighIns = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'weighIns')
      )
    );

    render();
  });
}

async function logWeighIn({ rawWeight, unit, bodyFatPct = 0, musclePct = 0, scaleSource = 'withings', shareMode = 'trend_only' }) {
  const num = Number(rawWeight);
  if (!num || num <= 0) {
    showToast('Enter a valid weight first.');
    return;
  }
  const weightKg = unit === 'lb' ? lbToKg(num) : Number(num.toFixed(2));
  if (weightKg < 20 || weightKg > 300) {
    showToast('Please enter a realistic weight.');
    return;
  }
  state.saving = true;
  render();
  try {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const { db } = await initFirebase();
    const today = getTodayIsoDate();
    const now = new Date().toISOString();

    const payload = {
      ownerId: activeUser.uid,
      weightKg,
      displayUnit: unit === 'kg' ? 'kg' : 'lb',
      bodyFatPct: Math.max(0, Math.min(70, Number(bodyFatPct) || 0)),
      musclePct: Math.max(0, Math.min(85, Number(musclePct) || 0)),
      scaleSource,
      shareMode,
      loggedDate: today,
      createdAt: now,
    };

    try {
      await addDoc(collection(db, 'weighIns'), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'weighIns');
    }

    if (shareMode !== 'private') {
      const nextTrend = computeWeighInTrend([payload, ...state.weighIns]);
      const scaleLabels = {
        withings: 'Withings',
        eufy: 'Eufy Wi-Fi',
        renpho: 'RENPHO',
        'nuffield-inbody': 'Nuffield InBody',
        'apple-health': 'Apple Health',
        'health-connect': 'Health Connect',
        manual: 'Home Scale',
      };
      const label = scaleLabels[scaleSource] || 'Smart Scale';
      const groupTitle =
        shareMode === 'full'
          ? `Group Weigh-In ✓ (${formatWeight(weightKg, unit)} • ${label})`
          : `Group Weigh-In ✓ (${label} • ${nextTrend.trendLabel})`;
      await logActivity({
        type: 'mobility',
        title: groupTitle,
        miles: 0,
        durationMin: 2,
        proteinGrams: 0,
        xpEarned: 20,
        mode: 'nutrition',
        notes: 'Weekly family weigh-in check-in logged!',
      });
    } else {
      showToast(`Private weigh-in saved (${formatWeight(weightKg, unit)}) — only visible to you!`);
    }
  } finally {
    state.saving = false;
    render();
  }
}

// --- Firestore Write Actions ---
function sanitizeStruggleWindows(windows) {
  const src = Array.isArray(windows) && windows.length ? windows : DEFAULT_STRUGGLE_WINDOWS;
  return src.slice(0, 5).map((w, idx) => ({
    id: String(w.id || `win-${idx + 1}`).slice(0, 40),
    pingTime: String(w.pingTime || '16:00').slice(0, 16),
    trapTime: String(w.trapTime || '18:30').slice(0, 16),
    title: String(w.title || 'Daily Guardrail').slice(0, 100),
    preAction: String(w.preAction || 'Hydrate & prep before hunger strikes.').slice(0, 260),
    inMomentCue: String(w.inMomentCue || 'Drink water first and stick to your default.').slice(0, 260),
    enabled: Boolean(w.enabled),
  }));
}

async function ensureClubAndJoinCode(db, activeUser, { clubMode, clubId, clubName, joinCode, existing }) {
  const now = new Date().toISOString();
  const cleanName = (clubName || 'Family Fun Runners').trim().slice(0, 80);
  const cleanId = slugifyClubId(clubId || cleanName);
  const cleanCode = String(joinCode || '').trim().toUpperCase().slice(0, 40);

  // Keeping same club on profile update -> reuse existing verified club & code
  if (existing && existing.clubId === cleanId && existing.joinCode && existing.joinCode.length >= 8) {
    return { clubId: existing.clubId, clubName: existing.clubName || cleanName, joinCode: existing.joinCode };
  }

  // Joining an existing club with an invite code -> let Firestore verify joinCode on members write
  if (clubMode === 'join' && cleanCode.length >= 8) {
    return { clubId: cleanId, clubName: cleanName, joinCode: cleanCode };
  }

  // Creating a new club (or initializing a brand-new club for the very first time)
  const freshCode = generateJoinCode(12);
  try {
    await setDoc(doc(db, 'clubs', cleanId), {
      clubId: cleanId,
      clubName: cleanName,
      ownerId: activeUser.uid,
      joinCode: freshCode,
      createdAt: now,
    });
    return { clubId: cleanId, clubName: cleanName, joinCode: freshCode };
  } catch (err) {
    if (clubMode === 'create') {
      const uniqueId = slugifyClubId(`${cleanId}-${generateJoinCode(4).toLowerCase()}`);
      await setDoc(doc(db, 'clubs', uniqueId), {
        clubId: uniqueId,
        clubName: cleanName,
        ownerId: activeUser.uid,
        joinCode: freshCode,
        createdAt: now,
      });
      return { clubId: uniqueId, clubName: cleanName, joinCode: freshCode };
    }
    throw new Error('CLUB_CODE_REQUIRED');
  }
}

async function saveInterviewProfile() {
  const d = state.interviewDraft;
  if (!d || d.displayName.trim().length < 2) {
    showToast('Please enter your name first.');
    return;
  }
  state.saving = true;
  render();
  try {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const { db } = await initFirebase();
    const existing = getCurrentProfile();
    const now = new Date().toISOString();

    const targetClubName =
      d.clubMode === 'create'
        ? (d.clubName || `${d.displayName.split(' ')[0]}’s Family Club`).trim().slice(0, 80)
        : (d.clubName || 'Thaker & Bagga Family').trim().slice(0, 80);
    const targetClubId =
      d.clubMode === 'create'
        ? slugifyClubId(d.clubId && d.clubId !== 'thaker-bagga' ? d.clubId : targetClubName)
        : d.clubId || 'thaker-bagga';

    let clubInfo;
    try {
      clubInfo = await ensureClubAndJoinCode(db, activeUser, {
        clubMode: d.clubMode,
        clubId: targetClubId,
        clubName: targetClubName,
        joinCode: d.joinCode,
        existing,
      });
    } catch (err) {
      if (err?.message === 'CLUB_CODE_REQUIRED') {
        showToast('That family club is private — ask a member for their Share Link or enter their 12-char Club Invite Code!');
        return;
      }
      handleFirestoreError(err, OperationType.WRITE, `clubs/${targetClubId}`);
    }

    const payload = {
      ownerId: activeUser.uid,
      clubId: clubInfo.clubId,
      clubName: clubInfo.clubName,
      joinCode: clubInfo.joinCode,
      displayName: d.displayName.trim().slice(0, 80),
      rosterSlot: clubInfo.clubId === 'thaker-bagga' ? d.rosterSlot || '' : '',
      city: (d.city || 'Briarcliff Manor, NY').trim().slice(0, 80),
      targetRace: (d.targetRace || 'Local Fun Run / Half Marathon').trim().slice(0, 120),
      targetDistance: d.targetDistance,
      fitnessLevel: d.fitnessLevel,
      trainingMode: d.trainingMode,
      nuffieldMember: Boolean(d.nuffieldMember),
      daysPerWeek: Math.max(2, Math.min(7, Number(d.daysPerWeek) || 4)),
      includeEggs: Boolean(d.includeEggs),
      nutritionMode: d.nutritionMode || 'simple',
      dailyProteinTarget: Math.max(50, Math.min(200, Number(d.dailyProteinTarget) || 90)),
      fastingProtocol: d.fastingProtocol || '16_8',
      fastingActiveSince: existing?.fastingActiveSince || now,
      struggleWindows: sanitizeStruggleWindows(d.struggleWindows),
      appleHealthConnected: Boolean(d.appleHealthConnected),
      totalMiles: existing?.totalMiles ?? 0,
      totalWorkouts: existing?.totalWorkouts ?? 0,
      floorDays: existing?.floorDays ?? 1,
      totalXp: existing?.totalXp ?? 50,
      currentStreak: existing?.currentStreak ?? 1,
      bestStreak: existing?.bestStreak ?? 1,
      lastActiveDate: existing?.lastActiveDate || getTodayIsoDate(),
      interviewCompleted: true,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    try {
      await setDoc(doc(db, 'members', activeUser.uid), payload);
    } catch (err) {
      if (String(err?.code || '').includes('permission-denied')) {
        showToast('Invalid Club Invite Code — please check the Share Link from your family club.');
        return;
      }
      handleFirestoreError(err, OperationType.WRITE, `members/${activeUser.uid}`);
    }

    state.myProfile = payload;
    attachClubListeners(db, payload.clubId);
    state.showInterview = false;
    state.includeEggsLocal = payload.includeEggs;
    state.foodDepthLocal = payload.nutritionMode;
    ensureWeatherForCity(payload.city);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    showToast(`Welcome to ${payload.clubName}, ${payload.displayName}!`);
  } finally {
    state.saving = false;
    render();
  }
}

async function logActivity({ type, title, miles = 0, durationMin = 0, proteinGrams = 0, xpEarned = 25, mode = 'outdoor', notes = '' }) {
  state.saving = true;
  render();
  try {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const { db } = await initFirebase();
    const today = getTodayIsoDate();
    const now = new Date().toISOString();

    let base = getCurrentProfile();
    if (!base) {
      const rawName = (activeUser.displayName || 'Family Runner').trim().slice(0, 80);
      const defaultName = rawName.length >= 2 ? rawName : 'Family Runner';
      const hasUrlJoin = Boolean(state.inviteParams.club && state.inviteParams.code && state.inviteParams.code.length >= 8);
      const starterClubId = hasUrlJoin
        ? state.inviteParams.club
        : slugifyClubId(`${defaultName.split(' ')[0]}-family-${activeUser.uid.slice(0, 6)}`);
      const starterClubName = hasUrlJoin
        ? (state.inviteParams.clubName || 'Family Fun Runners').slice(0, 80)
        : `${defaultName.split(' ')[0]}’s Family Club`.slice(0, 80);
      const clubInfo = await ensureClubAndJoinCode(db, activeUser, {
        clubMode: hasUrlJoin ? 'join' : 'create',
        clubId: starterClubId,
        clubName: starterClubName,
        joinCode: hasUrlJoin ? state.inviteParams.code : '',
        existing: null,
      });

      base = {
        ownerId: activeUser.uid,
        clubId: clubInfo.clubId,
        clubName: clubInfo.clubName,
        joinCode: clubInfo.joinCode,
        displayName: defaultName,
        rosterSlot: '',
        city: (state.inviteParams.city || 'Briarcliff Manor, NY').slice(0, 80),
        targetRace: 'Local Fun Run / Half Marathon',
        targetDistance: 'half',
        fitnessLevel: 'beginner',
        trainingMode: 'bodyweight',
        nuffieldMember: false,
        daysPerWeek: 4,
        includeEggs: state.includeEggsLocal,
        nutritionMode: state.foodDepthLocal,
        dailyProteinTarget: 90,
        fastingProtocol: '16_8',
        fastingActiveSince: now,
        struggleWindows: sanitizeStruggleWindows(DEFAULT_STRUGGLE_WINDOWS),
        appleHealthConnected: false,
        totalMiles: 0,
        totalWorkouts: 0,
        floorDays: 0,
        totalXp: 0,
        currentStreak: 0,
        bestStreak: 0,
        lastActiveDate: '',
        interviewCompleted: false,
        createdAt: now,
        updatedAt: now,
      };
    }

    const logDoc = {
      ownerId: activeUser.uid,
      clubId: base.clubId,
      memberName: base.displayName,
      memberCity: base.city,
      type,
      title: String(title).slice(0, 120),
      miles: Math.max(0, Math.min(50, Number(miles) || 0)),
      durationMin: Math.max(0, Math.min(360, Number(durationMin) || 0)),
      proteinGrams: Math.max(0, Math.min(180, Number(proteinGrams) || 0)),
      xpEarned: Math.max(5, Math.min(300, Number(xpEarned) || 20)),
      mode,
      notes: String(notes || '').slice(0, 280),
      loggedDate: today,
      createdAt: now,
    };

    const nextStreak = computeNextStreak(base.lastActiveDate, base.currentStreak, today);
    const isNewFloorDay = base.lastActiveDate !== today;
    const updatedProfile = {
      ...base,
      struggleWindows: sanitizeStruggleWindows(base.struggleWindows),
      totalMiles: Number(((base.totalMiles || 0) + logDoc.miles).toFixed(2)),
      totalWorkouts: (base.totalWorkouts || 0) + (type === 'meal' ? 0 : 1),
      floorDays: (base.floorDays || 0) + (isNewFloorDay ? 1 : 0),
      totalXp: (base.totalXp || 0) + logDoc.xpEarned,
      currentStreak: nextStreak,
      bestStreak: Math.max(base.bestStreak || 0, nextStreak),
      lastActiveDate: today,
      updatedAt: now,
    };

    // Ensure member profile exists/updates BEFORE creating activityLog (rules verify member profile & clubId)
    try {
      await setDoc(doc(db, 'members', activeUser.uid), updatedProfile);
      state.myProfile = updatedProfile;
      attachClubListeners(db, updatedProfile.clubId);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `members/${activeUser.uid}`);
    }

    try {
      await addDoc(collection(db, 'activityLogs'), logDoc);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'activityLogs');
    }

    showToast(`✓ ${logDoc.title} (+${logDoc.xpEarned} XP)`);
  } finally {
    state.saving = false;
    render();
  }
}

async function updateFastingState(newProtocol, resetTimer = false) {
  const activeUser = await ensureSignedIn();
  if (!activeUser) return;
  const { db } = await initFirebase();
  const existing = getCurrentProfile();
  if (!existing) {
    openInterviewModal();
    return;
  }
  const now = new Date().toISOString();
  const updated = {
    ...existing,
    struggleWindows: sanitizeStruggleWindows(existing.struggleWindows),
    fastingProtocol: newProtocol || existing.fastingProtocol,
    fastingActiveSince: resetTimer ? now : existing.fastingActiveSince || now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'members', activeUser.uid), updated);
    showToast(resetTimer ? 'Fasting timer started! Stay hydrated.' : `Switched fasting mode to ${FASTING_PROTOCOLS.find((p) => p.id === updated.fastingProtocol)?.label || updated.fastingProtocol}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `members/${activeUser.uid}`);
  }
}

async function saveWeekPlanToFirestore() {
  state.saving = true;
  render();
  try {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const { db } = await initFirebase();
    const payload = {
      ownerId: activeUser.uid,
      weekStart: getTodayIsoDate(),
      days: state.weekDays.slice(0, 7).map((d) => ({
        day: String(d.day || 'Mon').slice(0, 10),
        move: String(d.move || 'Strength Floor').slice(0, 60),
        fasting: String(d.fasting || '16:8').slice(0, 60),
        eventFlag: String(d.eventFlag || 'Normal Day').slice(0, 60),
      })),
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'weekPlans', activeUser.uid), payload);
      showToast('Week sketchpad saved! Tap Export to add pings to Apple Calendar.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `weekPlans/${activeUser.uid}`);
    }
  } finally {
    state.saving = false;
    render();
  }
}

async function saveCustomGoToSpot(placeName, cityTag, orderText, proteinGrams, orderUrl, containsEgg) {
  state.saving = true;
  render();
  try {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const { db } = await initFirebase();
    const rawUrl = (orderUrl || '').trim();
    const normalizedUrl =
      rawUrl && !rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')
        ? `https://${rawUrl}`
        : rawUrl;
    const payload = {
      ownerId: activeUser.uid,
      placeName: placeName.trim().slice(0, 80),
      cityTag: (cityTag || 'My Spot').trim().slice(0, 60),
      orderText: orderText.trim().slice(0, 240),
      proteinGrams: Math.max(5, Math.min(120, Number(proteinGrams) || 28)),
      orderUrl: normalizedUrl.slice(0, 300),
      containsEgg: Boolean(containsEgg),
      createdAt: new Date().toISOString(),
    };
    try {
      await addDoc(collection(db, 'defaultOrders'), payload);
      state.showAddSpot = false;
      showToast(`Saved default order for ${payload.placeName}!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'defaultOrders');
    }
  } finally {
    state.saving = false;
    render();
  }
}

async function deleteCustomSpot(orderId) {
  const activeUser = await ensureSignedIn();
  if (!activeUser) return;
  const { db } = await initFirebase();
  try {
    await deleteDoc(doc(db, 'defaultOrders', orderId));
    showToast('Removed saved spot.');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `defaultOrders/${orderId}`);
  }
}

async function sendCheer(activityLogId, emoji) {
  const activeUser = await ensureSignedIn();
  if (!activeUser) return;
  if (state.cheers.some((c) => c.activityLogId === activityLogId && c.ownerId === activeUser.uid && c.emoji === emoji)) {
    return;
  }
  const me = getCurrentProfile();
  if (!me?.clubId) {
    openInterviewModal();
    return;
  }
  const { db } = await initFirebase();
  try {
    await addDoc(collection(db, 'cheers'), {
      ownerId: activeUser.uid,
      clubId: me.clubId,
      fromName: (me.displayName || activeUser.displayName || 'Family').slice(0, 80),
      activityLogId,
      emoji,
      createdAt: new Date().toISOString(),
    });
    showToast(`Sent ${emoji} cheer!`);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'cheers');
  }
}

async function createCityInvite(targetCity, welcomeNote) {
  const activeUser = await ensureSignedIn();
  const me = getCurrentProfile();
  const activeClubId = getActiveClubId();
  const activeClubName = getActiveClubName();
  const activeJoinCode = getActiveClubJoinCode();
  const slug = `${targetCity.split(',')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8)}-${Math.floor(100 + Math.random() * 900)}`;
  if (activeUser && me?.clubId) {
    const { db } = await initFirebase();
    try {
      await addDoc(collection(db, 'familyInvites'), {
        ownerId: activeUser.uid,
        clubId: me.clubId,
        code: slug,
        createdByName: (me.displayName || activeUser.displayName || 'Family Member').slice(0, 80),
        targetCity: targetCity.slice(0, 80),
        welcomeNote: (welcomeNote || '').slice(0, 200),
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'familyInvites');
    }
  }
  const codeParam = activeJoinCode ? `&code=${encodeURIComponent(activeJoinCode)}` : '';
  const url = `${window.location.origin}/?invite=${encodeURIComponent(slug)}&club=${encodeURIComponent(activeClubId)}${codeParam}&clubName=${encodeURIComponent(activeClubName)}&city=${encodeURIComponent(targetCity)}`;
  await shareOrCopy(url, `${targetCity} invite link`);
}

async function shareOrCopy(url, label) {
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Family Fun Runners — 1% Better Together',
        text: 'Join our Family Fun Runners club! Tap to set up your local runs & habits in 60 seconds:',
        url,
      });
      showToast(`Shared ${label}!`);
      return;
    }
  } catch {
    // fall through to clipboard
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast(`Copied ${label}!`);
  } catch {
    showToast(`Link ready: ${url}`);
  }
}

function downloadCalendarIcs() {
  const me = getCurrentProfile();
  const city = me?.city || state.inviteParams.city || 'London – Barbican';
  const parkrunInfo = getLocalParkrunForCity(city);
  const ics = buildCalendarIcs({
    displayName: me?.displayName || 'Family Fun Runner',
    weekDays: state.weekDays,
    struggleWindows: me?.struggleWindows || DEFAULT_STRUGGLE_WINDOWS,
    targetRace: me?.targetRace || 'Local Half Marathon / Fun Run',
    parkrunInfo,
  });
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'family-fun-runners-calendar-coach.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Calendar-as-Coach (.ics) downloaded — includes Night-Before Kit Prep, local Saturday parkrun & 4pm/8:30pm pings!');
}

async function enableBrowserPings() {
  if (!('Notification' in window)) {
    downloadCalendarIcs();
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    new Notification('Family Fun Runners Coach Pings Active', {
      body: 'We will prep you before 6:30 PM walk-in & 9:00 PM fridge raid — plus download the .ics for Apple Watch alerts!',
    });
    showToast('Coach pings enabled! Also grab the .ics for Apple Watch.');
  } else {
    downloadCalendarIcs();
  }
}

// --- SVG Rings Helper ---
function renderRingsSvg(movePct, strengthPct, fuelPct, centerTop, centerSub) {
  const clamp = (v) => Math.max(0.03, Math.min(1, v));
  const specs = [
    { r: 61, stroke: '#FA114F', p: clamp(movePct) },
    { r: 45, stroke: '#8CE800', p: clamp(strengthPct) },
    { r: 29, stroke: '#00C7F2', p: clamp(fuelPct) },
  ];
  const circles = specs
    .map((s) => {
      const c = 2 * Math.PI * s.r;
      const off = c * (1 - s.p);
      return `<g transform="rotate(-90 73 73)">
        <circle cx="73" cy="73" r="${s.r}" fill="none" stroke="${s.stroke}" stroke-opacity="0.18" stroke-width="12"/>
        <circle cx="73" cy="73" r="${s.r}" fill="none" stroke="${s.stroke}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
      </g>`;
    })
    .join('');
  return `
    <div class="rings-svg-wrap">
      <svg viewBox="0 0 146 146" width="146" height="146">${circles}</svg>
      <div class="rings-center-label">
        <span style="font-size:15px;font-weight:800;line-height:1.1">${esc(centerTop)}</span>
        <span style="font-size:10px;color:var(--text-muted);font-weight:600">${esc(centerSub)}</span>
      </div>
    </div>
  `;
}

function getFastingElapsedInfo(profile) {
  const protocolId = profile?.fastingProtocol || '16_8';
  const proto = FASTING_PROTOCOLS.find((p) => p.id === protocolId) || FASTING_PROTOCOLS[1];
  const startIso = profile?.fastingActiveSince;
  if (!startIso) {
    return { proto, hoursElapsed: 0, pct: 0, label: 'Ready to start fast' };
  }
  const ms = Math.max(0, Date.now() - new Date(startIso).getTime());
  const totalMins = Math.floor(ms / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const pct = Math.min(100, Math.round((totalMins / (proto.hoursFast * 60)) * 100));
  return { proto, hoursElapsed: hrs, pct, label: `${hrs}h ${mins}m / ${proto.hoursFast}h` };
}

// --- Tab Renderers ---
function renderTodayTab() {
  const profile = getCurrentProfile();
  const today = getTodayIsoDate();
  const myLogs = getMyLogs();
  const todayLogs = myLogs.filter((l) => l.loggedDate === today);

  const milesToday = todayLogs.reduce((a, b) => a + (b.miles || 0), 0);
  const moveDone = todayLogs.some((l) => l.type === 'run' || l.type === 'walk' || l.type === 'swim');
  const strengthDone = todayLogs.some((l) => l.type === 'strength' || l.type === 'mobility' || l.type === 'swim');
  const proteinToday = todayLogs.reduce((a, b) => a + (b.proteinGrams || 0), 0);
  const fuelDone = proteinToday >= 25 || todayLogs.some((l) => l.type === 'meal' || l.type === 'fast');

  const movePct = moveDone ? Math.max(1, milesToday / 2.5) : Math.min(1, milesToday / 2.5);
  const strengthPct = strengthDone ? 1 : 0;
  const fuelPct = fuelDone ? Math.max(0.7, proteinToday / (profile?.dailyProteinTarget || 90)) : proteinToday / (profile?.dailyProteinTarget || 90);

  const coach = getActiveCoachMoment(profile?.struggleWindows, profile?.fastingProtocol);
  const fastInfo = getFastingElapsedInfo(profile);
  const targetRaceInfo = resolveTargetRace(profile?.targetRace, RACES_2027, today);
  const daysToRace = targetRaceInfo ? daysUntil(targetRaceInfo.isoDate) : null;
  const daysToNuffield = daysUntil('2027-01-04');

  return `
    ${
      state.inviteParams.hasHealthImport
        ? `<section class="nuffield-banner">
            <p class="eyebrow green">Apple Health Shortcut Import Ready</p>
            <div class="row-wrap" style="justify-content:space-between">
              <span style="font-size:13.5px;font-weight:600">Detected ${state.inviteParams.miles || 0} mi &amp; ${state.inviteParams.steps || 0} steps from Apple Health!</span>
              <button class="btn-primary" data-action="import-health">Sync to Today (+35 XP)</button>
            </div>
          </section>`
        : ''
    }

    <!-- Real-Time Struggle-Window Coach Hero -->
    <section class="card coach-hero">
      <div class="row-wrap" style="justify-content:space-between;align-items:flex-start">
        <div>
          <p class="eyebrow" style="color:#FF6482">${esc(coach.badge)} • ${
            targetRaceInfo ? `${daysToRace}d to ${esc(targetRaceInfo.name)}` : 'Pick a target race'
          }</p>
          <h2 class="card-title" style="font-size:21px;color:#fff">${esc(coach.headline)}</h2>
        </div>
        <span class="pill orange" style="background:rgba(255,149,0,0.22);color:#FFB340">🔥 ${profile?.currentStreak ?? 0}d Streak • ${profile?.totalXp ?? 0} XP</span>
      </div>
      <div class="coach-callout">
        <p style="margin:0;font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.92)">${esc(coach.message)}</p>
        <div class="row-wrap" style="margin-top:11px">
          <button class="btn-primary" data-action="coach-win" data-title="${esc(coach.winLabel)}">✓ ${esc(coach.winLabel)}</button>
          <button class="btn-dark-ghost" data-action="export-ics">📅 Add 4pm &amp; 8:30pm Pings to Apple Calendar</button>
          <button class="btn-dark-ghost" data-action="enable-pings">🔔 Alert Me</button>
        </div>
      </div>
    </section>

    ${
      !profile
        ? `<section class="invite-banner">
            <div>
              <p class="eyebrow">Personal Setup Interview • ${esc(getActiveClubName())}</p>
              <h3 class="card-title" style="font-size:16.5px">Tailor Your Local Runs, Fasting &amp; Struggle Windows</h3>
              <p class="card-subtitle">Join ${esc(getActiveClubName())} or start your own family’s club for any town worldwide in 60 seconds.</p>
            </div>
            <div class="row-wrap">
              <button class="btn-primary" data-action="open-interview">Start Interview</button>
              <button class="btn-secondary" data-action="start-new-club">Start New Family Club</button>
            </div>
          </section>`
        : ''
    }

    <!-- 3-Tap Daily Health Floor (Not a Chore!) -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Raise the Health Floor • 1% Better</p>
          <h2 class="card-title">3-Tap Daily Minimums (Zero Chore)</h2>
          <p class="card-subtitle">Don’t overthink it — tap each floor tile as you lock in the basics today.</p>
        </div>
        <span class="pill strength">${[moveDone, strengthDone, fuelDone].filter(Boolean).length}/3 Floor</span>
      </div>

      <div class="floor-grid">
        <button class="floor-tile ${moveDone ? 'done-move' : ''}" data-action="floor-move" ${state.saving ? 'disabled' : ''}>
          <div class="row-wrap" style="justify-content:space-between;width:100%">
            <span style="font-size:18px">🏃</span>
            <span class="pill move">${moveDone ? 'Floor Met ✓' : '+35 XP'}</span>
          </div>
          <div style="font-weight:700;font-size:14.5px">Move Floor</div>
          <div style="font-size:12px;color:var(--text-secondary)">20m walk/run or Apple Health sync</div>
        </button>

        <button class="floor-tile ${strengthDone ? 'done-strength' : ''}" data-action="floor-strength" ${state.saving ? 'disabled' : ''}>
          <div class="row-wrap" style="justify-content:space-between;width:100%">
            <span style="font-size:18px">💪</span>
            <span class="pill strength">${strengthDone ? 'Floor Met ✓' : '+35 XP'}</span>
          </div>
          <div style="font-weight:700;font-size:14.5px">Strength Floor</div>
          <div style="font-size:12px;color:var(--text-secondary)">${profile?.nuffieldMember ? 'Nuffield Barbican gym/pool' : '10–15m bodyweight basics'}</div>
        </button>

        <button class="floor-tile ${fuelDone ? 'done-fuel' : ''}" data-action="floor-fuel" ${state.saving ? 'disabled' : ''}>
          <div class="row-wrap" style="justify-content:space-between;width:100%">
            <span style="font-size:18px">🥗</span>
            <span class="pill fuel">${fuelDone ? 'Floor Met ✓' : '+25 XP'}</span>
          </div>
          <div style="font-weight:700;font-size:14.5px">Fuel &amp; Fast Floor</div>
          <div style="font-size:12px;color:var(--text-secondary)">Held window + veg protein default</div>
        </button>
      </div>

      <div class="rings-layout" style="margin-top:16px">
        ${renderRingsSvg(movePct, strengthPct, fuelPct, `${(profile?.totalMiles || 0).toFixed(1)}`, 'total mi')}
        <div class="rings-legend">
          <div class="ring-metric">
            <div class="row-wrap"><span class="ring-dot" style="background:var(--ring-move)"></span><strong>Move</strong></div>
            <span>${milesToday.toFixed(1)} mi today</span>
          </div>
          <div class="ring-metric">
            <div class="row-wrap"><span class="ring-dot" style="background:var(--ring-strength)"></span><strong>Strength</strong></div>
            <span>${strengthDone ? 'Done ✓' : '10m floor pending'}</span>
          </div>
          <div class="ring-metric">
            <div class="row-wrap"><span class="ring-dot" style="background:var(--ring-fuel)"></span><strong>Veg Fuel</strong></div>
            <span>${proteinToday}g / ${profile?.dailyProteinTarget || 90}g</span>
          </div>
        </div>
      </div>

      <div class="row-wrap" style="margin-top:12px">
        <button class="btn-secondary" data-action="toggle-custom-log">${state.showCustomLog ? 'Hide Custom Log' : '+ Log Exact Miles / Notes'}</button>
        <button class="btn-secondary" data-action="go-tab" data-tab="order">🥙 Quick Default Order</button>
      </div>

      ${
        state.showCustomLog
          ? `<form id="custom-log-form" class="stack" style="margin-top:12px">
              <div class="grid-2">
                <select class="select-field" name="type">
                  <option value="run">Run / Walk-Jog</option>
                  <option value="walk">Brisk Walk</option>
                  <option value="strength">Strength / Nuffield</option>
                  <option value="swim">Pool Swim</option>
                </select>
                <input class="input-field" name="title" maxlength="120" placeholder="Title (e.g. Rockefeller 4 mi)" />
              </div>
              <div class="grid-2">
                <input class="input-field" name="miles" type="number" step="0.1" min="0" max="50" value="2.5" placeholder="Miles" />
                <input class="input-field" name="durationMin" type="number" min="5" max="360" value="30" placeholder="Minutes" />
              </div>
              <input class="input-field" name="notes" maxlength="280" placeholder="Quick note for family feed (optional)" />
              <button class="btn-primary" type="submit">Save Activity</button>
            </form>`
          : ''
      }
    </section>

    <!-- Intermittent Fasting Engine (OMAD, ADF, 16:8, 12:12) -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow indigo">Intermittent Fasting &amp; Rhythm</p>
          <h2 class="card-title">${esc(fastInfo.proto.label)} • ${esc(fastInfo.label)}</h2>
          <p class="card-subtitle">${esc(fastInfo.proto.coachTip)}</p>
        </div>
        <span class="pill indigo">${fastInfo.pct}%</span>
      </div>
      <div class="progress-track" style="margin-bottom:12px">
        <div class="progress-fill" style="width:${Math.max(4, fastInfo.pct)}%"></div>
      </div>
      <div class="segmented" style="margin-bottom:12px">
        ${FASTING_PROTOCOLS.map(
          (fp) => `<button class="segmented-btn ${fastInfo.proto.id === fp.id ? 'active' : ''}" data-action="set-fasting" data-proto="${fp.id}">${esc(fp.id === 'none' ? '12:12' : fp.id === '16_8' ? '16:8' : fp.id === '18_6' ? '18:6' : fp.id === 'omad' ? 'OMAD' : 'Fast/Eat ADF')}</button>`
        ).join('')}
      </div>
      <div class="row-wrap">
        <button class="btn-secondary" data-action="reset-fast-timer">⏱ Start New Fast Now</button>
        <button class="btn-primary" data-action="log-fast-win">✓ Mark Today’s Fast Complete (+40 XP)</button>
      </div>
    </section>

    <!-- Nuffield Health Barbican Jan 4 Callout -->
    ${
      profile?.nuffieldMember ||
      (getActiveClubId() === 'thaker-bagga' && (!profile || state.inviteParams.slot === 'manoj-thaker' || state.inviteParams.slot === 'pallavi-thaker')) ||
      (profile?.city || '').toLowerCase().includes('barbican')
        ? `<section class="nuffield-banner">
            <p class="eyebrow green">Nuffield Health Barbican • ${daysToNuffield === 0 ? 'Open Now!' : `Starts in ${daysToNuffield} Days (Jan 4, 2027)`}</p>
            <div style="font-weight:700;font-size:14.5px">🎉 Note for Manoj &amp; Pallavi: Book Your Free Nuffield Health MOT &amp; InBody Scans!</div>
            <p style="margin:4px 0 0;font-size:12.5px;line-height:1.45;color:var(--text-secondary)">
              Your Barbican membership includes <strong>complimentary Health MOT &amp; InBody body-composition scans</strong> (tracks muscle &amp; body fat for free — just ask reception on Jan 4!). For effortless daily weight tracking at home, grab the <strong>Withings Body Wi-Fi scale</strong> (set up once → just step on barefoot, no phone needed, auto-recognizes each person &amp; records automatically).
            </p>
            <div class="row-wrap" style="margin-top:8px">
              <a class="btn-secondary" style="padding:6px 10px;font-size:12px" href="https://www.amazon.co.uk/s?k=Withings+Body+Wi-Fi+Scale" target="_blank" rel="noopener noreferrer">View Withings Wi-Fi Scale (UK) ↗</a>
              <button class="btn-secondary" style="padding:6px 10px;font-size:12px" data-action="go-tab" data-tab="family">Open Group Weigh-In →</button>
            </div>
          </section>`
        : ''
    }

    <!-- Tonight's Prep & Tomorrow's Zero-Thinking Launch -->
    ${(() => {
      const city = profile?.city || state.inviteParams.city || 'Briarcliff Manor, NY';
      const weather = state.weather;
      const kit = getClothingRecommendation(weather);
      const topRoute = getLocalRouteForCity(city);
      const tempLabel = weather
        ? weather.unit === 'F'
          ? `${weather.tempF}°F (${weather.tempC}°C)`
          : `${weather.tempC}°C (${weather.tempF}°F)`
        : 'Checking forecast...';
      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow indigo">Night-Before Prep • Zero Morning Thinking</p>
              <h2 class="card-title">Tomorrow’s Kit, Route &amp; Audio Launch</h2>
              <p class="card-subtitle">${esc(city)} • Tomorrow AM: <strong>${esc(tempLabel)}</strong> ${weather?.rainLikely ? '• Rain likely 🌧️' : '• Mostly dry'}</p>
            </div>
            <span class="pill indigo">${kit.moodEmoji} Lay Out Tonight</span>
          </div>

          <div class="kit-preview-wrap">
            <div class="kit-photo-box">
              ${
                state.kitPhotoDataUrl
                  ? `<img src="${state.kitPhotoDataUrl}" alt="Your night-before kit preview" />`
                  : `<div style="font-size:40px;margin-bottom:6px">${kit.moodEmoji}</div>
                     <div style="font-size:11px;font-weight:700;text-align:center;padding:0 8px">Add Selfie for Kit Card</div>`
              }
              <div class="kit-overlay-badges" title="Lay these out tonight">
                ${kit.layers.map((l) => `<span>${l.icon}</span>`).join('')}
                ${state.includeCoffeeStop ? `<span>☕</span>` : ''}
              </div>
            </div>

            <div style="flex:1;min-width:200px">
              <div style="font-weight:700;font-size:13.5px;margin-bottom:6px">${esc(kit.headline)}</div>
              <div class="stack" style="gap:5px;font-size:12.5px">
                ${kit.layers.map((l) => `<div>${l.icon} ${esc(l.item)}</div>`).join('')}
              </div>
              <div class="row-wrap" style="margin-top:10px">
                <label class="btn-secondary" style="cursor:pointer;font-size:12px;padding:7px 11px">
                  📷 ${state.kitPhotoDataUrl ? 'Change My Kit Photo' : 'Preview on My Photo'}
                  <input type="file" accept="image/*" id="kit-photo-input" style="display:none" />
                </label>
                ${state.kitPhotoDataUrl ? `<button class="btn-secondary" style="font-size:12px;padding:7px 10px" data-action="clear-kit-photo">Clear</button>` : ''}
              </div>
            </div>
          </div>

          <!-- Next Route + Coffee Return Loop -->
          <div style="margin-top:14px;padding:13px;background:var(--surface-subtle);border-radius:16px">
            <div class="row-wrap" style="justify-content:space-between;margin-bottom:6px">
              <strong style="font-size:14px">🗺️ Next Route: ${esc(topRoute.name)}</strong>
              <span class="pill move">${esc(topRoute.distance)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-secondary)">${esc(topRoute.vibe)}</div>
            <div class="toggle-row" style="margin-top:9px;padding:8px 10px;background:var(--surface)">
              <div style="font-size:12.5px">
                <strong>☕ Include Coffee Stop on Return Loop</strong>
                ${state.includeCoffeeStop ? `<div style="color:var(--ring-strength);font-weight:600;margin-top:2px">Reward Stop: ${esc(topRoute.coffeeStop)}</div>` : ''}
              </div>
              <button class="ios-switch ${state.includeCoffeeStop ? 'on' : ''}" data-action="toggle-coffee"></button>
            </div>
            <div class="row-wrap" style="margin-top:10px">
              <button class="btn-primary" data-action="open-live-run">🎧 Start Live Earbud-Coached Run</button>
              <a class="btn-secondary" href="${esc(topRoute.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open Route &amp; Coffee in Maps ↗</a>
            </div>
          </div>

          <!-- Zero-Thinking Music & Podcast Launchers -->
          <div style="margin-top:14px">
            <p class="eyebrow" style="margin-bottom:6px">1-Tap Music &amp; Podcast Launch</p>
            <div class="grid-2">
              ${AUDIO_PRESETS.map(
                (a) => `<div style="padding:11px;background:var(--surface-subtle);border-radius:14px">
                  <span class="pill ${a.type === 'Podcast' ? 'indigo' : 'move'}">${esc(a.type)}</span>
                  <div style="font-weight:700;font-size:13px;margin-top:5px">${esc(a.title)}</div>
                  <div style="font-size:11.5px;color:var(--text-secondary);margin:2px 0 8px">${esc(a.vibe)}</div>
                  <div class="row-wrap">
                    <a class="btn-secondary" style="padding:5px 9px;font-size:11.5px" href="${esc(a.spotifyUrl)}" target="_blank" rel="noopener noreferrer">Spotify ↗</a>
                    <a class="btn-secondary" style="padding:5px 9px;font-size:11.5px" href="${esc(a.appleUrl)}" target="_blank" rel="noopener noreferrer">${a.type === 'Podcast' ? 'Apple Podcasts ↗' : 'YouTube Music ↗'}</a>
                  </div>
                </div>`
              ).join('')}
            </div>
          </div>
        </section>
      `;
    })()}

    <!-- History vs. Streak Run-Down & Next Target -->
    ${(() => {
      const dbrief = computeHistoryDebrief(profile, myLogs);
      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow orange">Quick Run-Down vs. Your History</p>
              <h2 class="card-title">Momentum &amp; What to Aim For Next</h2>
            </div>
          </div>
          <div class="debrief-grid" style="margin-bottom:11px">
            <div class="live-stat-box">
              <div class="live-stat-val">${dbrief.thisWeekMiles}</div>
              <div style="font-size:11px;color:var(--text-secondary);font-weight:600">mi last 7d (${dbrief.milesDelta >= 0 ? '+' : ''}${dbrief.milesDelta})</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val">🔥 ${dbrief.streak}d</div>
              <div style="font-size:11px;color:var(--text-secondary);font-weight:600">Best Streak: ${dbrief.best}d</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val">${dbrief.nextMileTarget}</div>
              <div style="font-size:11px;color:var(--text-secondary);font-weight:600">Next Run Aim (mi)</div>
            </div>
          </div>
          <div class="nuffield-banner">
            <strong style="font-size:13px">🎯 Next Session Target:</strong>
            <span style="font-size:13px;color:var(--text-secondary)"> ${esc(dbrief.nextAim)}</span>
          </div>
        </section>
      `;
    })()}

    <!-- Jocko Willink & Discipline Grit Quote -->
    ${(() => {
      const q = GRIT_QUOTES[state.quoteIdx % GRIT_QUOTES.length];
      return `
        <section class="card quote-card">
          <p class="eyebrow orange">Daily Discipline &amp; Grit</p>
          <blockquote style="margin:6px 0 8px;font-size:16px;font-weight:700;line-height:1.4">&ldquo;${esc(q.quote)}&rdquo;</blockquote>
          <div class="row-wrap" style="justify-content:space-between">
            <span style="font-size:12.5px;color:rgba(255,255,255,0.72);font-weight:600">— ${esc(q.author)}</span>
            <div class="row-wrap">
              <button class="btn-dark-ghost" style="padding:6px 10px;font-size:12px" data-action="speak-quote">🔊 Hear in Earbuds</button>
              <button class="btn-dark-ghost" style="padding:6px 10px;font-size:12px" data-action="next-quote">Next Push →</button>
            </div>
          </div>
        </section>
      `;
    })()}

    <!-- Tiny Wins = Big Badges (Celebrate Even The Smallest Steps!) -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Celebrate Every Tiny Win • Instant Badges</p>
          <h2 class="card-title">Tick Off Small Wins &amp; Collect Badges</h2>
          <p class="card-subtitle">Even laying out your clothes tonight or stepping out the door earns hype, a badge, and keeps your streak alive!</p>
        </div>
        <span class="pill orange">${Object.values(state.completedMicroWins).filter(Boolean).length}/${MICRO_WINS.length} Badges</span>
      </div>

      ${
        state.hypeBanner
          ? `<div style="margin-bottom:12px;padding:13px 15px;border-radius:16px;background:linear-gradient(135deg,rgba(250,17,79,0.16),rgba(255,149,0,0.18));border:1.5px solid rgba(250,17,79,0.45)">
              <div class="row-wrap" style="justify-content:space-between">
                <strong style="font-size:14.5px">${esc(state.hypeBanner.badgeIcon)} ${esc(state.hypeBanner.hype)}</strong>
              </div>
              <div style="font-size:12px;margin-top:4px;font-weight:700;color:var(--ring-move)">Unlocked Badge: ${esc(state.hypeBanner.badgeName)} (+${state.hypeBanner.xp} XP)</div>
            </div>`
          : ''
      }

      <div class="stack">
        ${MICRO_WINS.map((mw) => {
          const checked = Boolean(state.completedMicroWins[mw.id]) || todayLogs.some((l) => l.title.includes(mw.badgeName));
          return `
            <button
              type="button"
              class="list-row ${checked ? 'highlight' : ''}"
              style="width:100%;text-align:left;cursor:pointer;border:1.5px solid ${checked ? 'rgba(94,184,0,0.5)' : 'var(--border)'};background:${checked ? 'var(--ring-strength-soft)' : 'var(--surface-subtle)'}"
              data-action="tick-micro-win"
              data-win-id="${esc(mw.id)}"
            >
              <div class="row-wrap">
                <span style="font-size:20px">${checked ? '✅' : '⬜'}</span>
                <div>
                  <div style="font-weight:700;font-size:14px">${esc(mw.label)}</div>
                  <div style="font-size:11.5px;color:var(--text-secondary)">${mw.badgeIcon} Badge: ${esc(mw.badgeName)} • +${mw.xp} XP</div>
                </div>
              </div>
              <span class="pill ${checked ? 'strength' : 'orange'}">${checked ? 'Earned!' : 'Tick ✓'}</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Local Saturday parkrun Spotlight -->
    ${(() => {
      const city = profile?.city || state.inviteParams.city || 'London – Barbican';
      const prHub = getLocalParkrunForCity(city);
      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow green">Free Weekly Community 5K • ${esc(prHub.startTime)}</p>
              <h2 class="card-title">🌳 Local parkrun Near ${esc(city)}</h2>
              <p class="card-subtitle">Walk, jog, or run at any speed! Register once for your free scannable barcode — UK, Australia &amp; USA all sync on Saturday mornings.</p>
            </div>
          </div>

          <div class="stack">
            ${prHub.events
              .map(
                (ev) => `<div style="padding:13px;background:var(--surface-subtle);border-radius:16px;border:1px solid var(--border)">
                  <div class="row-wrap" style="justify-content:space-between">
                    <strong style="font-size:14.5px">${esc(ev.name)}</strong>
                    <span class="pill strength">${esc(prHub.startTime.replace('Every ', ''))}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">📍 ${esc(ev.location)}</div>
                  <div style="font-size:12px;margin-top:3px">${esc(ev.vibe)} • ☕ ${esc(ev.coffee)}</div>
                  <div class="row-wrap" style="margin-top:8px">
                    <a class="btn-secondary" style="padding:6px 10px;font-size:12px" href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">Course &amp; Info ↗</a>
                  </div>
                </div>`
              )
              .join('')}
          </div>

          <div class="row-wrap" style="margin-top:12px">
            <a class="btn-primary" href="${esc(prHub.registerUrl)}" target="_blank" rel="noopener noreferrer">🎟️ Register Free ${esc(prHub.country)} parkrun Barcode ↗</a>
            <button class="btn-secondary" data-action="export-ics">📅 Add parkrun + Coach to Calendar</button>
          </div>
        </section>
      `;
    })()}
  `;
}

function renderWeekTab() {
  const clientDinnerCount = state.weekDays.filter((d) => d.eventFlag === 'Evening Client Dinner').length;
  const city = getCurrentProfile()?.city || state.inviteParams.city || 'London – Barbican';
  const prHub = getLocalParkrunForCity(city);
  const mainPr = prHub.events[0];

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow indigo">Calendar as Your Daily Coach</p>
          <h2 class="card-title">Sketch Your Week + Sync to Apple / Google Calendar</h2>
          <p class="card-subtitle">Turn your calendar into an autopilot coach: Night-Before 9pm kit prep, Saturday parkrun, 4pm coffee prep, 8:30pm fridge shield &amp; Sunday 6pm reset.</p>
        </div>
        <span class="pill orange">${clientDinnerCount} Client Dinner${clientDinnerCount === 1 ? '' : 's'}</span>
      </div>

      <div class="stack">
        ${state.weekDays
          .map((d, idx) => {
            const isRisk = d.eventFlag === 'Evening Client Dinner' || d.eventFlag === 'Travel / Busy Office';
            const isSat = d.day === 'Sat';
            return `
              <div class="list-row ${isRisk ? 'risk-flag' : isSat ? 'highlight' : ''}" style="flex-direction:column;align-items:stretch;gap:8px">
                <div class="row-wrap" style="justify-content:space-between">
                  <strong style="font-size:15px">${esc(d.day)}${isSat ? ' • 🌳 parkrun Day!' : ''}</strong>
                  ${isRisk ? `<span class="pill orange">⚡ Client Dinner Playbook</span>` : isSat ? `<span class="pill strength">${esc(prHub.startTime.replace('Every ', ''))}</span>` : `<span class="pill strength">Steady Floor</span>`}
                </div>
                <div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
                  <select class="select-field" data-week-field="move" data-idx="${idx}">
                    ${['Strength Floor', 'Easy Run / Walk', 'Nuffield Gym / Pool', 'Saturday parkrun (5K)', 'Weekend Long Run', 'Bodyweight 15m', 'Active Recovery', 'Rest']
                      .map((opt) => `<option value="${esc(opt)}" ${d.move === opt ? 'selected' : ''}>🏃 ${esc(opt)}</option>`)
                      .join('')}
                  </select>
                  <select class="select-field" data-week-field="fasting" data-idx="${idx}">
                    ${['Normal (12:12)', '16:8', '18:6', 'OMAD (1 Meal)', 'ADF Fast Day', 'ADF Eat Day', 'Normal (Fuel Run)']
                      .map((opt) => `<option value="${esc(opt)}" ${d.fasting === opt ? 'selected' : ''}>⏱ ${esc(opt)}</option>`)
                      .join('')}
                  </select>
                  <select class="select-field" data-week-field="eventFlag" data-idx="${idx}">
                    ${['Normal Day', 'Evening Client Dinner', 'Travel / Busy Office', 'Nuffield Barbican Class', 'Family Meal']
                      .map((opt) => `<option value="${esc(opt)}" ${d.eventFlag === opt ? 'selected' : ''}>📅 ${esc(opt)}</option>`)
                      .join('')}
                  </select>
                </div>
                ${
                  isSat && mainPr
                    ? `<div style="font-size:12px;line-height:1.45;color:var(--text-secondary)">
                        <strong>🌳 Highlighted parkrun:</strong> ${esc(mainPr.name)} (${esc(mainPr.location)}) — ${esc(prHub.startTime)}. Post-run coffee: ${esc(mainPr.coffee)}.
                        <a href="${esc(prHub.registerUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--ring-move);font-weight:700;margin-left:4px">Free Barcode Sign-Up ↗</a>
                      </div>`
                    : ''
                }
                ${
                  d.eventFlag === 'Evening Client Dinner'
                    ? `<div style="font-size:12px;color:var(--text-secondary);line-height:1.45">
                        <strong>Auto-Adapted Client Dinner Plan:</strong> Hold OMAD or light 30g veg protein lunch before 2pm → 4:00 PM coffee + water → Sparkling water on arrival → Order veg protein + greens first (use Menu Advisor in Order tab!).
                      </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="row-wrap" style="margin-top:14px">
        <button class="btn-primary" data-action="save-week" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving...' : 'Save Week Sketchpad'}</button>
        <button class="btn-secondary" data-action="export-ics">📅 Export Full Calendar-as-Coach Pack (.ics)</button>
      </div>
    </section>

    <!-- Calendar-as-Coach Automated Schedule Preview -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Automated Calendar-as-Coach Pack</p>
          <h2 class="card-title">What Gets Added to Apple &amp; Google Calendar</h2>
          <p class="card-subtitle">Works on both iPhone &amp; Android — your phone calendar nudges you automatically so you never have to rely on memory.</p>
        </div>
      </div>
      <div class="stack" style="font-size:13px">
        <div class="list-row"><div><strong>🌙 9:00 PM Nightly — Lay Out Tomorrow’s Kit</strong><div style="font-size:12px;color:var(--text-secondary)">2-min win to unlock your Night-Before Ninja badge</div></div><span class="pill indigo">Daily</span></div>
        <div class="list-row"><div><strong>🏃 7:30 AM — Daily Health Floor &amp; Fasting Cue</strong><div style="font-size:12px;color:var(--text-secondary)">Matches your exact Mon–Sun sketchpad above</div></div><span class="pill move">Daily</span></div>
        <div class="list-row"><div><strong>☕ 4:00 PM &amp; 8:30 PM — Struggle-Window Pings</strong><div style="font-size:12px;color:var(--text-secondary)">Beats the 6:30 PM walk-in snack ambush &amp; 9 PM fridge raid</div></div><span class="pill orange">Daily</span></div>
        <div class="list-row"><div><strong>🌳 ${esc(prHub.startTime)} — ${esc(mainPr?.name || 'Local parkrun')}</strong><div style="font-size:12px;color:var(--text-secondary)">Includes 45-min barcode alert &amp; coffee stop</div></div><span class="pill strength">Weekly</span></div>
        <div class="list-row"><div><strong>📅 Sun 6:00 PM — 3-Min Week-Ahead Sketch</strong><div style="font-size:12px;color:var(--text-secondary)">Flag client dinners &amp; lock in next week’s fasting days</div></div><span class="pill">Weekly</span></div>
      </div>
    </section>

    <!-- Struggle Window Guardrails Summary -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow orange">Pre-Emptive Struggle Guardrails</p>
          <h2 class="card-title">Automated Coach Check-In Times</h2>
          <p class="card-subtitle">Prepare BEFORE your toughest windows so &ldquo;I won’t&rdquo; becomes &ldquo;I can’t.&rdquo;</p>
        </div>
      </div>
      <div class="stack">
        ${(getCurrentProfile()?.struggleWindows || DEFAULT_STRUGGLE_WINDOWS)
          .map(
            (w) => `
            <div class="list-row" style="align-items:flex-start">
              <div>
                <div class="row-wrap">
                  <span class="pill orange">Ping ${esc(w.pingTime)}</span>
                  <strong>${esc(w.title)}</strong>
                </div>
                <p style="margin:5px 0 0;font-size:12.5px;color:var(--text-secondary)">${esc(w.preAction)}</p>
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderOrderAndFuelTab() {
  const eggsOn = state.includeEggsLocal;
  const allSpots = [
    ...state.savedOrders.map((s) => ({ ...s, isCustom: true })),
    ...BUILTIN_GO_TO_SPOTS.map((s) => ({ ...s, isCustom: false })),
  ];

  const simpleStaples = SIMPLE_HOME_STAPLES.filter((r) => (eggsOn || !r.containsEgg) && (state.foodDepthLocal === 'specific' || r.simple));

  return `
    <!-- Diet Quick Switch -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow cyan">Automate &amp; Default • Zero Decision Fatigue</p>
          <h2 class="card-title">Go-To Spots, Menu Advisor &amp; Veg Basics</h2>
          <p class="card-subtitle">Save where you actually eat (Naya, Chipotle, Pret, Chopt &amp; more) so ordering the high-protein veg default takes 1 tap.</p>
        </div>
      </div>
      <div class="toggle-row">
        <div>
          <strong style="font-size:13.5px">${eggsOn ? 'Lacto-Ovo Vegetarian (Eggs On)' : 'Pure Lacto-Vegetarian (No Eggs)'}</strong>
          <div style="font-size:12px;color:var(--text-secondary)">Automatically adapts all default orders, menu picks &amp; home staples</div>
        </div>
        <button class="ios-switch ${eggsOn ? 'on' : ''}" data-action="toggle-eggs" aria-pressed="${eggsOn}"></button>
      </div>
    </section>

    <!-- Default Go-To Spots & Auto-Order Launcher -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Default Auto-Order Spots</p>
          <h2 class="card-title">Your Regulars (1-Tap Order + Log)</h2>
        </div>
        <button class="btn-secondary" data-action="toggle-add-spot">${state.showAddSpot ? 'Close' : '+ Add My Spot'}</button>
      </div>

      ${
        state.showAddSpot
          ? `<form id="add-spot-form" class="stack" style="margin-bottom:14px;padding:13px;background:var(--surface-subtle);border-radius:16px">
              <div style="font-weight:700;font-size:13.5px">Memorize a New Regular Spot</div>
              <div class="grid-2">
                <input class="input-field" name="placeName" required maxlength="80" placeholder="Spot name (e.g. Sweetgreen, CAVA, Dishoom)" />
                <input class="input-field" name="cityTag" maxlength="60" placeholder="City (NYC / London / Canberra)" />
              </div>
              <textarea class="textarea-field" name="orderText" required rows="2" maxlength="240" placeholder="Exact default veg order (e.g. Double tofu + lentils + greens, dressing on side)"></textarea>
              <div class="grid-2">
                <input class="input-field" name="proteinGrams" type="number" min="5" max="120" value="30" placeholder="Protein (g)" />
                <input class="input-field" name="orderUrl" maxlength="300" placeholder="Order app/web URL (optional)" />
              </div>
              <button class="btn-primary" type="submit" ${state.saving ? 'disabled' : ''}>Save My Default Order</button>
            </form>`
          : ''
      }

      <div class="stack">
        ${allSpots
          .map((spot) => {
            const text = !eggsOn && spot.noEggText ? spot.noEggText : spot.orderText;
            return `
              <div style="padding:14px;background:var(--surface-subtle);border-radius:17px;border:1px solid var(--border)">
                <div class="row-wrap" style="justify-content:space-between">
                  <div class="row-wrap">
                    <strong style="font-size:15.5px">${esc(spot.placeName)}</strong>
                    <span class="pill">${esc(spot.cityTag || 'Saved')}</span>
                    <span class="pill fuel">${spot.proteinGrams}g Protein</span>
                  </div>
                  ${spot.isCustom ? `<button class="btn-secondary" style="padding:4px 8px;font-size:11px" data-action="delete-spot" data-id="${esc(spot.id)}">Remove</button>` : ''}
                </div>
                <p style="margin:7px 0 10px;font-size:13px;line-height:1.45;color:var(--text-secondary)">${esc(text)}</p>
                <div class="row-wrap">
                  ${
                    spot.orderUrl
                      ? `<button class="btn-primary" data-action="launch-order" data-url="${esc(spot.orderUrl)}" data-order="${esc(text)}" data-place="${esc(spot.placeName)}">🚀 Copy &amp; Open ${esc(spot.placeName)} Order</button>`
                      : `<button class="btn-secondary" data-action="copy-order" data-order="${esc(text)}" data-place="${esc(spot.placeName)}">📋 Copy Default Order</button>`
                  }
                  <button class="btn-secondary" data-action="log-spot-meal" data-place="${esc(spot.placeName)}" data-protein="${spot.proteinGrams}">✓ Ate Default (+${spot.proteinGrams}g P)</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>

    <!-- Client Dinner & Restaurant Menu Advisor -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow orange">Client Dinner Rescue</p>
          <h2 class="card-title">Restaurant Menu Advisor</h2>
          <p class="card-subtitle">Heading to a client dinner? Pick the cuisine or paste menu lines to get instant high-protein lacto-ovo veg picks.</p>
        </div>
      </div>

      <form id="menu-advisor-form" class="stack">
        <select class="select-field" name="cuisine">
          ${[
            ['italian', 'Italian / Trattoria'],
            ['steakhouse', 'Steakhouse / Client Grill'],
            ['indian', 'Indian / Curry House'],
            ['mediterranean', 'Mediterranean / Greek / Lebanese'],
            ['mexican', 'Mexican / Taqueria'],
            ['asian', 'Japanese / Thai / Asian'],
          ]
            .map(([v, l]) => `<option value="${v}" ${state.menuCuisine === v ? 'selected' : ''}>${l}</option>`)
            .join('')}
        </select>
        <textarea class="textarea-field" name="menuInput" rows="3" placeholder="Optional: Paste a few menu dishes here (e.g. Grilled Halloumi, Wild Mushroom Risotto, Burrata, Lentil Soup, Crispy Tofu)...">${esc(state.menuInput)}</textarea>
        <button class="btn-primary" type="submit">Suggest What to Order</button>
      </form>

      ${
        state.menuResult
          ? `<div style="margin-top:14px;padding:14px;background:var(--ring-strength-soft);border-radius:16px;border:1px solid rgba(94,184,0,0.3)">
              <p class="eyebrow green">Smartest Picks For Tonight</p>
              <ul style="margin:6px 0 10px;padding-left:18px;font-size:13px;line-height:1.55">
                ${state.menuResult.picks.map((p) => `<li>${esc(p)}</li>`).join('')}
              </ul>
              <p class="eyebrow orange">Easy Guardrails</p>
              <ul style="margin:4px 0 0;padding-left:18px;font-size:12.5px;line-height:1.5;color:var(--text-secondary)">
                ${state.menuResult.swaps.map((s) => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </div>`
          : ''
      }
    </section>

    <!-- Ultra-Simple Home Kitchen Staples (Not Elaborate!) -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow cyan">Simple Home Defaults (2–15 Min)</p>
          <h2 class="card-title">Zero-Fuss Kitchen Staples</h2>
        </div>
      </div>
      <div class="segmented" style="margin-bottom:12px">
        <button class="segmented-btn ${state.foodDepthLocal === 'simple' ? 'active' : ''}" data-action="set-food-depth" data-depth="simple">Simple Everyday Basics</button>
        <button class="segmented-btn ${state.foodDepthLocal === 'specific' ? 'active' : ''}" data-action="set-food-depth" data-depth="specific">+ Specific Athlete Boosters</button>
      </div>
      <div class="stack">
        ${simpleStaples
          .map(
            (r) => `
            <div class="list-row" style="flex-direction:column;align-items:stretch;gap:6px">
              <div class="row-wrap" style="justify-content:space-between">
                <strong>${esc(r.name)}</strong>
                <div class="row-wrap">
                  <span class="pill fuel">${r.protein}g P</span>
                  <span class="pill">${r.prepMin} min</span>
                </div>
              </div>
              <div style="font-size:12.5px;color:var(--text-secondary)">${esc(r.steps)}</div>
              <div>
                <button class="btn-secondary" style="padding:6px 11px;font-size:12px" data-action="log-spot-meal" data-place="${esc(r.name)}" data-protein="${r.protein}">✓ Log Staple (+${r.protein}g P)</button>
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    </section>

    <!-- Local Supermarket Deals & Healthy Staples Restock Cadence -->
    ${(() => {
      const userCity = getCurrentProfile()?.city || state.inviteParams.city || 'London – Barbican';
      const localHub = getLocalSupermarketsForCity(userCity) || SUPERMARKET_HUBS[0];
      const hub =
        state.shopHub === 'local'
          ? localHub
          : SUPERMARKET_HUBS.find((h) => h.hubId === state.shopHub) || localHub;
      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow green">Local Supermarket Deals &amp; Home Cooking Cadence</p>
              <h2 class="card-title">${esc(hub.label || `Local Groceries near ${userCity}`)}</h2>
              <p class="card-subtitle">Filtered to your local area (${esc(userCity)}) — check weekly offers, restock veg basics on a normal cadence, and grab smart adjacent swaps.</p>
            </div>
          </div>

          <div class="segmented" style="margin-bottom:12px">
            <button class="segmented-btn ${state.shopHub === 'local' ? 'active' : ''}" data-action="set-shop-hub" data-hub="local">📍 My Area</button>
            ${SUPERMARKET_HUBS.map(
              (h) => `<button class="segmented-btn ${state.shopHub === h.hubId ? 'active' : ''}" data-action="set-shop-hub" data-hub="${h.hubId}">${esc(
                h.hubId === 'barbican'
                  ? 'Barbican'
                  : h.hubId === 'briarcliff'
                    ? 'Briarcliff NY'
                    : h.hubId === 'kings-langley'
                      ? 'Kings Langley'
                      : 'Nottingham / AU'
              )}</button>`
            ).join('')}
          </div>

          <div class="stack">
            ${hub.stores
              .map(
                (st) => `<div style="padding:14px;background:var(--surface-subtle);border-radius:17px;border:1px solid var(--border)">
                  <div class="row-wrap" style="justify-content:space-between">
                    <strong style="font-size:15px">${esc(st.name)}</strong>
                    <button class="btn-secondary" style="padding:5px 10px;font-size:11.5px" data-action="copy-shop-list" data-store="${esc(st.name)}">📋 Copy Cadence List</button>
                  </div>
                  <p style="margin:5px 0 8px;font-size:12.5px;color:var(--ring-strength);font-weight:600">💡 ${esc(st.loyaltyTip)}</p>
                  <ul style="margin:0 0 10px;padding-left:18px;font-size:12.5px;line-height:1.5;color:var(--text-secondary)">
                    ${st.topDealsToWatch.map((item) => `<li>${esc(item)}</li>`).join('')}
                  </ul>
                  <div class="row-wrap">
                    <a class="btn-primary" href="${esc(st.dealsUrl)}" target="_blank" rel="noopener noreferrer">Live Weekly Deals ↗</a>
                    <a class="btn-secondary" href="${esc(st.vegUrl)}" target="_blank" rel="noopener noreferrer">Veg Staples Aisle ↗</a>
                  </div>
                </div>`
              )
              .join('')}
          </div>

          <div style="margin-top:16px">
            <p class="eyebrow cyan">Normal Cadence &amp; Healthy Adjacent Swaps</p>
            <div class="stack" style="margin-top:6px">
              ${RESTOCK_CADENCE.map(
                (grp) => `<div style="padding:13px;background:var(--surface-subtle);border-radius:16px">
                  <div class="row-wrap" style="margin-bottom:6px">
                    <span class="pill fuel">${esc(grp.badge)}</span>
                    <strong style="font-size:13.5px">${esc(grp.cadence)}</strong>
                  </div>
                  <div class="stack" style="gap:6px">
                    ${grp.items
                      .filter((it) => eggsOn || !it.containsEgg)
                      .map(
                        (it) => `<div style="font-size:12.5px;line-height:1.45">
                          <strong>${esc(it.name)}</strong><br/>
                          <span style="color:var(--text-secondary)">Adjacent swap if not on offer: ${esc(it.adjacentSwap)}</span>
                        </div>`
                      )
                      .join('')}
                  </div>
                </div>`
              ).join('')}
            </div>
          </div>
        </section>
      `;
    })()}
  `;
}

function renderFamilyTab() {
  const me = getCurrentProfile();
  const origin = window.location.origin;
  const activeClubId = getActiveClubId();
  const activeClubName = getActiveClubName();
  const activeJoinCode = getActiveClubJoinCode();
  const isThakerClub = activeClubId === 'thaker-bagga';

  const clubMembers = state.members.filter((m) => (m.clubId || 'thaker-bagga') === activeClubId);
  const clubLogs = state.logs.filter((l) => (l.clubId || 'thaker-bagga') === activeClubId);

  const codeQuery = activeJoinCode ? `&code=${encodeURIComponent(activeJoinCode)}` : '';
  const universalUrl = `${origin}/?club=${encodeURIComponent(activeClubId)}${codeQuery}&clubName=${encodeURIComponent(activeClubName)}`;
  const totalFamilyMiles = clubMembers.reduce((sum, m) => sum + (m.totalMiles || 0), 0);
  const questPct = Math.min(100, (totalFamilyMiles / 2027) * 100);
  const claimedSlots = new Set(clubMembers.map((m) => m.rosterSlot).filter(Boolean));

  const sorted = [...clubMembers].sort((a, b) => {
    if (state.leaderboardSort === 'streak') return (b.currentStreak || 0) - (a.currentStreak || 0);
    if (state.leaderboardSort === 'miles') return (b.totalMiles || 0) - (a.totalMiles || 0);
    return (b.totalXp || 0) - (a.totalXp || 0);
  });

  return `
    <!-- Cooperative Family Mileage Quest -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow">${esc(activeClubName)} • Cooperative Quest</p>
          <h2 class="card-title">${isThakerClub ? 'Briarcliff NY → Barbican → Nottingham → Canberra' : `${esc(activeClubName)} — 2,027 Mile Club Quest`}</h2>
          <p class="card-subtitle">Every walk, fun run, parkrun, and gym session counts toward your family’s shared milestone.</p>
        </div>
        <span class="pill move">${totalFamilyMiles.toFixed(1)} / 2027 mi</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${Math.max(3, questPct)}%"></div></div>
      <div class="quest-stops">
        ${QUEST_MILESTONES.map(
          (st) => `<div class="quest-stop ${totalFamilyMiles >= st.miles ? 'reached' : ''}">
            <div style="font-weight:700">${esc(st.label)}</div>
            <div style="font-size:11px;color:var(--text-secondary)">${esc(st.region)} • ${st.miles} mi</div>
          </div>`
        ).join('')}
      </div>
    </section>

    <!-- Shareable Sign-Up Link Hub -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Shareable Sign-Up Link • ${esc(activeClubName)}</p>
          <h2 class="card-title">Invite People to Your Family Club</h2>
          <p class="card-subtitle">Each new person gets a personal interview for their own local town, races, fasting rhythm, and struggle windows.</p>
        </div>
      </div>

      <div class="list-row" style="flex-wrap:wrap">
        <div style="flex:1;min-width:180px">
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">${esc(activeClubName)} Join Link</div>
          <div style="font-size:13px;font-weight:700;word-break:break-all">${esc(universalUrl)}</div>
        </div>
        <div class="row-wrap">
          <button class="btn-primary" data-action="share-url" data-url="${esc(universalUrl)}" data-label="${esc(activeClubName)} Join Link">Share Link</button>
        </div>
      </div>

      <form id="city-invite-form" class="stack" style="margin-top:12px">
        <div style="font-size:13px;font-weight:700">Create Location-Tagged Invite for Someone in Another City</div>
        <div class="grid-2">
          <input class="input-field" name="targetCity" list="city-hubs-datalist" required maxlength="80" value="${esc(isThakerClub ? 'Canberra, AU' : me?.city || '')}" placeholder="Any town or city (e.g. Canberra, AU or Bristol, UK)" />
          <datalist id="city-hubs-datalist">
            ${CITY_HUBS.map((c) => `<option value="${esc(c)}"></option>`).join('')}
          </datalist>
          <input class="input-field" name="welcomeNote" maxlength="200" value="Join ${esc(activeClubName)} on Family Fun Runners — 60-sec local setup!" />
        </div>
        <button class="btn-secondary" type="submit">Generate &amp; Share Location Invite Link</button>
      </form>
    </section>

    <!-- Trial With Another Family (Multi-Family Club Builder) -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow indigo">Trial With Other Families • Location-Specific</p>
          <h2 class="card-title">🏡 Launch a Club for Another Family</h2>
          <p class="card-subtitle">Want friends or relatives to trial Family Fun Runners with their own private group? Enter their family name and hometown — their app will automatically filter local fun runs, half marathons, parkruns, weather &amp; groceries to their area.</p>
        </div>
      </div>
      <form id="new-family-trial-form" class="stack">
        <div class="grid-2">
          <input class="input-field" name="familyName" required maxlength="80" placeholder="Family / Club Name (e.g. Patel Family Runners)" />
          <input class="input-field" name="homeCity" required maxlength="80" placeholder="Their Town / City (e.g. Austin, TX or Bristol, UK)" />
        </div>
        <div class="row-wrap">
          <button class="btn-primary" type="submit">🚀 Generate &amp; Share Their Private Club Link</button>
          <button class="btn-secondary" type="button" data-action="start-new-club">Switch / Start My Own Club</button>
        </div>
      </form>
    </section>

    <!-- Consistency Leaderboard -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Consistency Over Speed • ${esc(activeClubName)}</p>
          <h2 class="card-title">Family Standings</h2>
        </div>
      </div>
      <div class="segmented" style="margin-bottom:12px">
        <button class="segmented-btn ${state.leaderboardSort === 'xp' ? 'active' : ''}" data-action="sort-board" data-sort="xp">1% XP</button>
        <button class="segmented-btn ${state.leaderboardSort === 'streak' ? 'active' : ''}" data-action="sort-board" data-sort="streak">Streaks</button>
        <button class="segmented-btn ${state.leaderboardSort === 'miles' ? 'active' : ''}" data-action="sort-board" data-sort="miles">Miles</button>
      </div>

      ${
        !state.user
          ? `<div class="list-row" style="flex-wrap:wrap">
              <div><strong>Sign in to sync live family standings</strong><div style="font-size:12px;color:var(--text-secondary)">See everyone’s streaks, health floor wins &amp; cheers in real time.</div></div>
              <button class="btn-primary" data-action="sign-in">Sign In with Google</button>
            </div>`
          : sorted.length === 0
            ? `<p class="card-subtitle">Complete your personal interview to appear first on the ${esc(activeClubName)} board!</p>`
            : `<div class="stack">
                ${sorted
                  .map(
                    (m, i) => `<div class="list-row ${me?.ownerId === m.ownerId ? 'highlight' : ''}">
                      <div>
                        <strong>#${i + 1} ${esc(m.displayName)} ${me?.ownerId === m.ownerId ? '(You)' : ''}</strong>
                        <div style="font-size:12px;color:var(--text-secondary)">${esc(m.city)} • ${esc((m.targetDistance || 'half').toUpperCase())}${m.nuffieldMember ? ' • Nuffield' : ''}</div>
                      </div>
                      <div style="text-align:right">
                        <strong>${state.leaderboardSort === 'streak' ? `${m.currentStreak}d 🔥` : state.leaderboardSort === 'miles' ? `${(m.totalMiles || 0).toFixed(1)} mi` : `${m.totalXp || 0} XP`}</strong>
                        <div style="font-size:11.5px;color:var(--text-secondary)">${m.floorDays || 0} floor days</div>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>`
      }
    </section>

    <!-- Group Weigh-In Tracker & Compatible Smart Scales Hub -->
    ${(() => {
      const trend = computeWeighInTrend(state.weighIns);
      const sevenDaysAgo = Date.now() - 7 * 86400000;
      const weeklyWeighInLogs = clubLogs.filter(
        (l) =>
          (l.title || '').startsWith('Group Weigh-In') &&
          new Date(l.createdAt || `${l.loggedDate}T12:00:00`).getTime() >= sevenDaysAgo
      );
      const uniqueWeighedUsers = new Set(weeklyWeighInLogs.map((l) => l.ownerId)).size;
      const scaleSyncUrl = `${origin}/?weight=[Weight]&unit=${state.weightUnit}`;

      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow cyan">Group Weigh-In Tracker • Privacy-First</p>
              <h2 class="card-title">⚖️ Family Smart-Scale Check-In</h2>
              <p class="card-subtitle">Your exact numbers stay private to you unless you opt in — the group board celebrates consistency &amp; healthy trends together.</p>
            </div>
            <span class="pill fuel">${uniqueWeighedUsers} Weighed In (7d)</span>
          </div>

          ${
            state.inviteParams.hasScaleImport
              ? `<div class="nuffield-banner" style="margin-bottom:12px">
                  <div class="row-wrap" style="justify-content:space-between">
                    <strong style="font-size:13px">⚖️ Smart Scale Sync Detected: ${state.inviteParams.weight} ${state.inviteParams.unit}</strong>
                    <button class="btn-primary" data-action="import-scale-weight">Save Weigh-In (+20 XP)</button>
                  </div>
                </div>`
              : ''
          }

          <!-- Private Rolling Trend Summary -->
          <div class="debrief-grid" style="margin-bottom:12px">
            <div class="live-stat-box">
              <div class="live-stat-val">${trend.latest ? formatWeight(trend.latest.weightKg, state.weightUnit) : '--'}</div>
              <div style="font-size:11px;color:var(--text-secondary)">Latest (Private)</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val">${trend.rolling7AvgKg ? formatWeight(trend.rolling7AvgKg, state.weightUnit) : '--'}</div>
              <div style="font-size:11px;color:var(--text-secondary)">7-Check Avg</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val" style="font-size:15px;padding-top:6px">${esc(trend.trendLabel)}</div>
              <div style="font-size:11px;color:var(--text-secondary)">Trend Status</div>
            </div>
          </div>

          <!-- Quick Weigh-In Form -->
          <form id="weighin-form" class="stack" style="padding:13px;background:var(--surface-subtle);border-radius:16px">
            <div class="row-wrap" style="justify-content:space-between">
              <strong style="font-size:13.5px">Log Scale Reading (or Gym InBody)</strong>
              <div class="segmented" style="padding:2px">
                <button type="button" class="segmented-btn ${state.weightUnit === 'lb' ? 'active' : ''}" style="min-width:44px;padding:4px 8px" data-action="set-weight-unit" data-unit="lb">lb</button>
                <button type="button" class="segmented-btn ${state.weightUnit === 'kg' ? 'active' : ''}" style="min-width:44px;padding:4px 8px" data-action="set-weight-unit" data-unit="kg">kg</button>
              </div>
            </div>
            <div class="grid-2">
              <input class="input-field" name="rawWeight" type="number" step="0.1" min="40" max="600" required placeholder="Weight (${state.weightUnit})" />
              <select class="select-field" name="scaleSource">
                <option value="withings">Withings Body Wi-Fi (Simplest!)</option>
                <option value="eufy">Eufy Smart Scale P2 Pro</option>
                <option value="renpho">RENPHO Smart Scale</option>
                <option value="nuffield-inbody">Gym / Nuffield InBody Scan</option>
                <option value="apple-health">Apple Health Sync</option>
                <option value="health-connect">Android Health Connect</option>
                <option value="manual">Standard Home Scale</option>
              </select>
            </div>
            <div class="grid-2">
              <input class="input-field" name="bodyFatPct" type="number" step="0.1" min="0" max="70" placeholder="Body Fat % (optional)" />
              <select class="select-field" name="shareMode">
                <option value="trend_only">🔒 Private Number • Share Trend Only (Recommended)</option>
                <option value="private">🔒 100% Private (Only Me)</option>
                <option value="full">🌍 Share Exact Weight on Group Board</option>
              </select>
            </div>
            <button class="btn-primary" type="submit" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving...' : 'Save Weigh-In (+20 XP)'}</button>
          </form>

          <div style="margin-top:10px;font-size:12px;color:var(--text-secondary);line-height:1.45">
            <strong>Indirect Scale Sync (Zero Typing):</strong> Step on your Wi-Fi scale → it syncs to Apple Health / Health Connect → run a 1-tap Shortcut to <code style="word-break:break-all;color:var(--text)">${esc(scaleSyncUrl)}</code> (or auto-reads in the SwiftUI iOS companion app).
          </div>

          ${
            weeklyWeighInLogs.length > 0
              ? `<div style="margin-top:12px">
                  <p class="eyebrow green">This Week’s Group Weigh-In Board</p>
                  <div class="stack" style="margin-top:6px">
                    ${weeklyWeighInLogs
                      .slice(0, 8)
                      .map(
                        (w) => `<div class="list-row">
                          <div>
                            <strong>${esc(w.memberName)}</strong> <span style="font-size:12px;color:var(--text-secondary)">• ${esc(w.memberCity)}</span>
                            <div style="font-size:12.5px;margin-top:2px">${esc(w.title)}</div>
                          </div>
                          <span class="pill strength">${esc(w.loggedDate)}</span>
                        </div>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </section>

        <!-- Order Compatible Smart Scales to Each Family Address -->
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow indigo">Order Compatible Scales to Each Household</p>
              <h2 class="card-title">📦 Smart Scales (iPhone + Android Compatible)</h2>
              <p class="card-subtitle">All 3 Wi-Fi/Bluetooth scales auto-sync to Apple Health &amp; Android Health Connect and recognize multiple family members automatically.</p>
            </div>
          </div>

          <div class="segmented" style="margin-bottom:12px">
            <button class="segmented-btn ${state.scaleRegion === 'us' ? 'active' : ''}" data-action="set-scale-region" data-region="us">🇺🇸 Amazon US</button>
            <button class="segmented-btn ${state.scaleRegion === 'uk' ? 'active' : ''}" data-action="set-scale-region" data-region="uk">🇬🇧 Amazon UK</button>
            <button class="segmented-btn ${state.scaleRegion === 'au' ? 'active' : ''}" data-action="set-scale-region" data-region="au">🇦🇺 Amazon AU</button>
          </div>

          <div class="stack">
            ${COMPATIBLE_SCALES.map(
              (sc) => `<div style="padding:13px;background:var(--surface-subtle);border-radius:16px;border:1px solid var(--border)">
                <div class="row-wrap" style="justify-content:space-between">
                  <strong style="font-size:14.5px">${esc(sc.name)}</strong>
                  <span class="pill strength">${esc(sc.badge)}</span>
                </div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:3px">${esc(sc.priceRange)} • ${esc(sc.usersSupported)}</div>
                <div style="font-size:12.5px;margin:5px 0 9px;line-height:1.45">${esc(sc.highlight)}</div>
                <a class="btn-primary" href="${esc(sc.buyLinks[state.scaleRegion] || sc.buyLinks.us)}" target="_blank" rel="noopener noreferrer">
                  Order on ${state.scaleRegion === 'us' ? 'Amazon US' : state.scaleRegion === 'uk' ? 'Amazon UK' : 'Amazon AU'} ↗
                </a>
              </div>`
            ).join('')}
          </div>

          ${
            isThakerClub
              ? `<div style="margin-top:12px">
                  <p class="eyebrow">Household Delivery Checklist</p>
                  <div class="stack" style="margin-top:6px">
                    ${HOUSEHOLD_SHIPPING_HUBS.map(
                      (h) => `<div class="list-row">
                        <div>
                          <strong style="font-size:13.5px">${esc(h.label)}</strong>
                          <div style="font-size:12px;color:var(--text-secondary)">${esc(h.members)} — ${esc(h.recommended)}</div>
                        </div>
                        <a class="btn-secondary" style="padding:6px 10px;font-size:11.5px;flex-shrink:0" href="${esc(COMPATIBLE_SCALES[0].buyLinks[h.region])}" target="_blank" rel="noopener noreferrer">${esc(h.storeLabel)}</a>
                      </div>`
                    ).join('')}
                  </div>
                </div>`
              : ''
          }
        </section>
      `;
    })()}

    ${
      isThakerClub
        ? `<!-- Founding 10 Roster with 1-Tap Personal Claim Links -->
          <section class="card">
            <div class="card-header">
              <div>
                <p class="eyebrow indigo">Founding 10 Family Roster</p>
                <h2 class="card-title">Briarcliff NY • Barbican • Kings Langley</h2>
                <p class="card-subtitle">Tap Invite next to anyone to send their pre-filled personal onboarding link over WhatsApp or iMessage.</p>
              </div>
            </div>
            <div class="stack">
              ${FOUNDING_ROSTER.map((slot) => {
                const joined = claimedSlots.has(slot.slotId);
                const pUrl = `${origin}/?club=thaker-bagga${codeQuery}&clubName=${encodeURIComponent('Thaker & Bagga Family')}&slot=${encodeURIComponent(slot.slotId)}`;
                return `<div class="list-row">
                  <div>
                    <div class="row-wrap">
                      <strong>${esc(slot.displayName)}</strong>
                      ${slot.nuffieldMember ? `<span class="pill strength">Nuffield Jan 4</span>` : ''}
                      ${joined ? `<span class="pill move">Active ✓</span>` : ''}
                    </div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${esc(slot.city)} — ${esc(slot.note)}</div>
                  </div>
                  ${!joined ? `<button class="btn-secondary" style="padding:7px 11px;font-size:12px;flex-shrink:0" data-action="share-url" data-url="${esc(pUrl)}" data-label="Invite for ${esc(slot.displayName)}">Invite</button>` : ''}
                </div>`;
              }).join('')}
            </div>
          </section>`
        : ''
    }

    <!-- Live Family Cheers Feed -->
    ${
      state.user && clubLogs.length > 0
        ? `<section class="card">
            <div class="card-header"><h2 class="card-title">Live ${esc(activeClubName)} Check-Ins</h2></div>
            <div class="stack">
              ${clubLogs
                .slice(0, 12)
                .map((item) => {
                  const itemCheers = state.cheers.filter((c) => c.activityLogId === item.id);
                  return `<div style="padding:13px;background:var(--surface-subtle);border-radius:16px">
                    <div class="row-wrap" style="justify-content:space-between">
                      <strong>${esc(item.memberName)} <span style="font-weight:500;color:var(--text-secondary)">• ${esc(item.memberCity)}</span></strong>
                      <span class="pill">${esc(item.loggedDate)}</span>
                    </div>
                    <div style="font-size:14px;font-weight:600;margin-top:3px">${esc(item.title)} (+${item.xpEarned} XP)</div>
                    ${item.notes ? `<div style="font-size:12px;font-style:italic;margin-top:3px">&ldquo;${esc(item.notes)}&rdquo;</div>` : ''}
                    <div class="row-wrap" style="margin-top:8px">
                      ${['🔥', '👏', '💪', '🥗']
                        .map((em) => {
                          const cnt = itemCheers.filter((c) => c.emoji === em).length;
                          const mine = itemCheers.some((c) => c.emoji === em && c.ownerId === me?.ownerId);
                          return `<button class="cheer-btn ${mine ? 'cheered' : ''}" data-action="cheer" data-log="${esc(item.id)}" data-emoji="${em}">${em}${cnt > 0 ? ` ${cnt}` : ''}</button>`;
                        })
                        .join('')}
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </section>`
        : ''
    }
  `;
}

function renderTrainAndRacesTab() {
  const profile = getCurrentProfile();
  const visibleEx = EXERCISES.filter((e) => {
    if (state.equipView === 'bodyweight') return e.cat === 'bodyweight';
    if (state.equipView === 'gym') return e.cat === 'gym';
    return e.cat === 'nuffield' || e.cat === 'gym';
  });

  const shortcutTemplate = `${window.location.origin}/?miles=[Distance]&steps=[Steps]`;

  return `
    <!-- Timed family workouts -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Timed Intervals • Voice Cues • No Equipment</p>
          <h2 class="card-title">Family Workouts</h2>
        </div>
      </div>
      ${WORKOUT_ROUTINES.map(
        (r) => `
          <div class="list-row" style="margin-bottom:8px">
            <div>
              <div style="font-weight:700;font-size:14px">${esc(r.name)} <span class="pill">${esc(WORKOUT_LEVELS[r.level] || r.level)}</span></div>
              <div style="font-size:12px;color:var(--text-secondary)">${routineMinutes(r)} min • ${r.rounds} rounds • ${r.workSec}s on / ${r.restSec}s off</div>
              <div style="font-size:12px;color:var(--text-secondary)">${esc(r.forWho)}</div>
            </div>
            <button class="btn-primary" data-action="open-workout" data-routine="${esc(r.id)}">Start</button>
          </div>`
      ).join('')}
    </section>

    <!-- Training Floor: Bodyweight vs Nuffield Barbican vs Gym -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow green">Simple Basics or Full Gym Access</p>
          <h2 class="card-title">Strength &amp; Endurance Floor</h2>
        </div>
      </div>

      <div class="segmented" style="margin-bottom:12px">
        <button class="segmented-btn ${state.equipView === 'bodyweight' ? 'active' : ''}" data-action="set-equip" data-equip="bodyweight">Bodyweight Basic</button>
        <button class="segmented-btn ${state.equipView === 'nuffield' ? 'active' : ''}" data-action="set-equip" data-equip="nuffield">Nuffield Barbican</button>
        <button class="segmented-btn ${state.equipView === 'gym' ? 'active' : ''}" data-action="set-equip" data-equip="gym">Gym Equipment</button>
      </div>

      ${
        state.equipView === 'nuffield'
          ? `<div class="nuffield-banner" style="margin-bottom:12px">
              <p class="eyebrow green">Nuffield Health Barbican • Starts Jan 4, 2027</p>
              <p style="margin:3px 0 0;font-size:13px;line-height:1.45">Book the complimentary Health MOT in Week 1. Keep it joyful &amp; repeatable: <strong>2× 30-min machine circuits</strong> + <strong>1–2× Pool Swim/Aqua-Walk</strong> + <strong>1× Pilates/Stretch &amp; Sauna</strong>.</p>
            </div>`
          : ''
      }

      <!-- Built-In Rest/Plank Timer -->
      <div class="list-row" style="margin-bottom:12px">
        <div>
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:700">Quick Plank / Rest Timer</div>
          <div id="timer-display" style="font-size:21px;font-weight:800;font-variant-numeric:tabular-nums">00:${String(state.timerSec).padStart(2, '0')}</div>
        </div>
        <div class="row-wrap">
          <button class="btn-secondary" data-action="timer-set" data-sec="40">40s</button>
          <button class="btn-secondary" data-action="timer-set" data-sec="60">60s</button>
          <button class="btn-primary" data-action="timer-toggle">${state.timerRunning ? 'Pause' : 'Start'}</button>
        </div>
      </div>

      <div class="stack">
        ${visibleEx
          .map(
            (ex) => `<div class="list-row" style="align-items:flex-start">
              <div>
                <strong>${esc(ex.name)}</strong>
                <div style="font-size:12px;margin-top:3px"><strong>Accessible:</strong> ${esc(ex.easy)}</div>
                <div style="font-size:12px;color:var(--text-secondary)"><strong>Level Up:</strong> ${esc(ex.strong)}</div>
              </div>
              <span class="pill move" style="flex-shrink:0">${esc(ex.reps)}</span>
            </div>`
          )
          .join('')}
      </div>

      <div style="margin-top:12px">
        <button class="btn-primary" style="width:100%" data-action="floor-strength" ${state.saving ? 'disabled' : ''}>✓ Complete Circuit &amp; Close Strength Ring (+35 XP)</button>
      </div>
    </section>

    <!-- iPhone & Android Health + Watch Integration -->
    <section class="card">
      <div class="card-header">
        <div>
          <p class="eyebrow indigo">iPhone &amp; Android • Works Across the Whole Family</p>
          <h2 class="card-title">Install on iPhone or Android + Watch/HR Sync</h2>
        </div>
      </div>
      <div class="stack" style="font-size:13px;line-height:1.5;color:var(--text-secondary)">
        <div><strong>📱 iPhone (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>. Sync Apple Watch via the companion SwiftUI app or 2-action Apple Shortcut to: <code style="word-break:break-all;color:var(--text)">${esc(shortcutTemplate)}</code></div>
        <div><strong>🤖 Android (Chrome):</strong> Tap the <strong>⋮ menu</strong> → <strong>Add to Home screen / Install app</strong>. Pair any chest strap or optical heart rate monitor directly inside <strong>Live Earbud-Coached Run</strong> via Bluetooth, and track with Google Health Connect / Wear OS / Garmin.</div>
        <div class="row-wrap">
          <button class="btn-primary" data-action="open-live-run">🎧 Launch Live Earbud Coach &amp; HR</button>
          <button class="btn-secondary" data-action="open-interview">Re-Run Personal Interview</button>
        </div>
      </div>
    </section>

    <!-- Local Fun Runs & Half Marathons (Filtered to Your Area) -->
    ${(() => {
      const userCity = profile?.city || state.inviteParams.city || 'Briarcliff Manor, NY';
      const localRaceData = getLocalRacesForCity(userCity);
      const displayedRaces = state.showAllHubsRaces ? RACES_2027 : localRaceData.localEvents;
      return `
        <section class="card">
          <div class="card-header">
            <div>
              <p class="eyebrow">Location-Specific Events • ${esc(userCity)}</p>
              <h2 class="card-title">${state.showAllHubsRaces ? 'All Preset Family Hub Races' : `Local Fun Runs & Marathons Near ${esc(userCity)}`}</h2>
              <p class="card-subtitle">Filtered to your area so you never have to dig through events in other cities.</p>
            </div>
          </div>
          <div class="stack">
            ${displayedRaces
              .map(
                (r) => `<div style="padding:13px;background:var(--surface-subtle);border-radius:16px;border:1px solid var(--border)">
                  <div class="row-wrap" style="justify-content:space-between">
                    <span class="pill move">${esc(r.cityHub)}</span>
                    <span class="pill ${r.status === 'Confirmed' ? 'strength' : 'orange'}">${esc(r.status)} • ${esc(r.date)}</span>
                  </div>
                  <div style="font-weight:700;font-size:15px;margin-top:6px">${esc(r.name)}</div>
                  <div style="font-size:12.5px;color:var(--text-secondary);margin:3px 0 8px">${esc(r.highlight)} (${esc(r.distances)})</div>
                  <a class="btn-secondary" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open Local Race Page ↗</a>
                </div>`
              )
              .join('')}
          </div>
          <div class="row-wrap" style="margin-top:12px">
            <a class="btn-primary" href="${esc(localRaceData.searchLinks.funRunUrl)}" target="_blank" rel="noopener noreferrer">🔍 More 5K / 10K Fun Runs Near Me ↗</a>
            <a class="btn-secondary" href="${esc(localRaceData.searchLinks.halfUrl)}" target="_blank" rel="noopener noreferrer">🏅 More Local Half Marathons ↗</a>
            <button class="btn-secondary" data-action="toggle-all-hubs-races">${state.showAllHubsRaces ? 'Show Only My Area' : 'Browse Other Family Hubs'}</button>
          </div>
        </section>
      `;
    })()}
  `;
}

function renderInterviewModal() {
  if (!state.showInterview || !state.interviewDraft) return '';
  const d = state.interviewDraft;
  const step = state.interviewStep;
  const total = 6;
  const claimed = new Set(state.members.map((m) => m.rosterSlot).filter(Boolean));
  const titles = [
    'Your Family Club & Name',
    'Your Local Town & Goal',
    'Fitness & Gym Mode',
    'Intermittent Fasting Rhythm',
    'Your Tough Struggle Windows',
    'Lacto-Ovo Veg Defaults',
  ];

  let body = '';
  if (step === 0) {
    const showThakerSlots = d.clubMode === 'join' && (d.clubId || 'thaker-bagga') === 'thaker-bagga';
    body = `
      <div class="segmented" style="margin-bottom:4px">
        <button type="button" class="segmented-btn ${d.clubMode === 'join' ? 'active' : ''}" data-iv-clubmode="join">Join Family Club</button>
        <button type="button" class="segmented-btn ${d.clubMode === 'create' ? 'active' : ''}" data-iv-clubmode="create">Start New Family Club</button>
      </div>
      ${
        d.clubMode === 'create'
          ? `<div>
              <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:5px">Your New Family / Club Name</label>
              <input class="input-field" id="iv-club-name" maxlength="80" value="${esc(d.clubName)}" placeholder="e.g. Patel Family Runners or Bristol Crew" />
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px">Creates your own private standings, shareable invite link, and location-specific local runs.</div>
            </div>`
          : showThakerSlots
            ? `<p class="card-subtitle" style="margin:0">Tap your name from the Thaker &amp; Bagga founding roster, or type your name if joining from Canberra, Nottingham, or elsewhere.</p>
               <div class="choice-grid">
                 ${FOUNDING_ROSTER.map(
                   (s) => `<button type="button" class="choice-card ${d.rosterSlot === s.slotId ? 'selected' : ''}" data-interview-slot="${esc(s.slotId)}">
                     <div style="font-weight:700;font-size:13.5px">${esc(s.displayName)}</div>
                     <div style="font-size:11.5px;color:var(--text-secondary)">${esc(s.city)}</div>
                     ${s.nuffieldMember ? `<span class="pill strength" style="margin-top:5px;font-size:10px">Nuffield Jan 4</span>` : ''}
                     ${claimed.has(s.slotId) ? `<span class="pill" style="margin-top:5px;font-size:10px">Joined</span>` : ''}
                   </button>`
                 ).join('')}
               </div>`
            : `<div class="nuffield-banner">
                 <p class="eyebrow green">Joining Private Family Club</p>
                 <strong style="font-size:14px">${esc(d.clubName || d.clubId)}</strong>
               </div>`
      }
      <div>
        <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:5px">Your Name</label>
        <input class="input-field" id="iv-name" maxlength="80" value="${esc(d.displayName)}" placeholder="Enter your name..." />
      </div>
      ${
        d.clubMode === 'join'
          ? `<div>
              <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:5px">Private Club Invite Code</label>
              <input class="input-field" id="iv-join-code" maxlength="40" value="${esc(d.joinCode || '')}" placeholder="Auto-filled from Share Link (leave blank if first founder)" />
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px">Keeps every family club 100% private. Auto-filled when you tap a family Share Link!</div>
            </div>`
          : ''
      }
    `;
  } else if (step === 1) {
    const localPreview = getLocalRacesForCity(d.city || 'London – Barbican');
    body = `
      <div>
        <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:5px">Your Town or City (Anywhere Worldwide)</label>
        <input class="input-field" id="iv-city" maxlength="80" value="${esc(d.city)}" placeholder="e.g. Austin, TX • Bristol, UK • Sydney, AU" />
        <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px">We filter fun runs, half marathons, parkruns, weather &amp; groceries specifically to your town.</div>
      </div>
      <div class="choice-grid">
        ${CITY_HUBS.map(
          (c) => `<button type="button" class="choice-card ${d.city === c ? 'selected' : ''}" data-iv-city="${esc(c)}"><strong>${esc(c)}</strong></button>`
        ).join('')}
      </div>
      ${
        localPreview.localEvents[0]
          ? `<div class="nuffield-banner" style="padding:10px 12px">
               <div style="font-size:11.5px;font-weight:700;color:var(--ring-strength)">📍 Auto-Matched Local Event</div>
               <div style="font-size:12.5px;font-weight:600;margin-top:2px">${esc(localPreview.localEvents[0].name)} (${esc(localPreview.localEvents[0].date)})</div>
             </div>`
          : ''
      }
      <div class="stack">
        ${[
          ['half', 'Half Marathon (13.1 mi)', 'Classic endurance milestone'],
          ['marathon', 'Full Marathon (26.2 mi)', 'Full 26.2 mi race track'],
          ['10k', '10K (6.2 mi)', 'Steady endurance milestone'],
          ['5k', '5K Fun Run / Daily Health Floor', 'Accessible habit & walk-run track'],
        ]
          .map(
            ([val, lbl, sub]) => `<button type="button" class="choice-card ${d.targetDistance === val ? 'selected' : ''}" data-iv-dist="${val}">
              <strong>${lbl}</strong><div style="font-size:12px;color:var(--text-secondary)">${sub}</div>
            </button>`
          )
          .join('')}
      </div>
    `;
  } else if (step === 2) {
    body = `
      <div class="segmented">
        ${[
          ['beginner', 'Starting Fresh'],
          ['casual', 'Casual Mover'],
          ['experienced', 'Experienced'],
        ]
          .map(([v, l]) => `<button type="button" class="segmented-btn ${d.fitnessLevel === v ? 'active' : ''}" data-iv-level="${v}">${l}</button>`)
          .join('')}
      </div>
      <div class="stack">
        ${[
          ['bodyweight', 'Simple Bodyweight Floor (Home)', '15m compound moves, zero equipment'],
          ['nuffield', 'Nuffield Health Barbican (Jan 4 Full Access)', 'Gym machines, pool recovery, Pilates/Yoga & sauna'],
          ['gym', 'Specific Gym Equipment', 'Dumbbells, cables, leg press & hill step-ups'],
          ['hybrid', 'Hybrid (Bodyweight + Gym)', 'Flexible mix for busy travel/work weeks'],
        ]
          .map(
            ([v, l, s]) => `<button type="button" class="choice-card ${d.trainingMode === v ? 'selected' : ''}" data-iv-mode="${v}">
              <strong>${l}</strong><div style="font-size:12px;color:var(--text-secondary)">${s}</div>
            </button>`
          )
          .join('')}
      </div>
    `;
  } else if (step === 3) {
    body = `
      <p class="card-subtitle" style="margin:0">Choose the fasting rhythm that fits your life (you can change day-by-day on the Week Calendar for client dinners!).</p>
      <div class="stack">
        ${FASTING_PROTOCOLS.map(
          (fp) => `<button type="button" class="choice-card ${d.fastingProtocol === fp.id ? 'selected' : ''}" data-iv-fast="${fp.id}">
            <strong>${esc(fp.label)}</strong>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${esc(fp.summary)}</div>
          </button>`
        ).join('')}
      </div>
    `;
  } else if (step === 4) {
    body = `
      <p class="card-subtitle" style="margin:0">Tell your Coach when you struggle most so we ping you <em>before</em> willpower runs out:</p>
      <div class="stack">
        ${d.struggleWindows
          .map(
            (w, idx) => `<div class="toggle-row" style="align-items:flex-start">
              <div>
                <div style="font-weight:700;font-size:13.5px">${esc(w.title)} (Ping ${esc(w.pingTime)})</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${esc(w.preAction)}</div>
              </div>
              <button type="button" class="ios-switch ${w.enabled ? 'on' : ''}" data-iv-window="${idx}"></button>
            </div>`
          )
          .join('')}
      </div>
    `;
  } else {
    const resolvedClubPreview =
      d.clubMode === 'create'
        ? (d.clubName || `${d.displayName.split(' ')[0] || 'My'}’s Family Club`).trim()
        : (d.clubName || 'Thaker & Bagga Family').trim();
    body = `
      <div class="toggle-row">
        <div>
          <strong style="font-size:14px">Include Eggs (Lacto-Ovo Veg)</strong>
          <div style="font-size:12px;color:var(--text-secondary)">Turn off for 100% egg-free veg defaults</div>
        </div>
        <button type="button" class="ios-switch ${d.includeEggs ? 'on' : ''}" data-iv-eggs="1"></button>
      </div>
      <div class="segmented">
        <button type="button" class="segmented-btn ${d.nutritionMode === 'simple' ? 'active' : ''}" data-iv-nutr="simple">Simple Everyday Basics</button>
        <button type="button" class="segmented-btn ${d.nutritionMode === 'specific' ? 'active' : ''}" data-iv-nutr="specific">Specific Athlete Fuel</button>
      </div>
      <div class="nuffield-banner">
        <p class="eyebrow green">Ready to Launch, ${esc(d.displayName)}!</p>
        <div style="font-size:13px"><strong>${esc(resolvedClubPreview)}</strong> • ${esc(d.city)} • ${esc(d.targetDistance.toUpperCase())} • ${esc(FASTING_PROTOCOLS.find((p) => p.id === d.fastingProtocol)?.label || '')} • ${d.includeEggs ? 'Lacto-Ovo Veg' : 'No Eggs'}</div>
      </div>
    `;
  }

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-sheet">
        <div style="padding:15px 18px 11px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
          <div>
            <p class="eyebrow" style="margin-bottom:2px">Step ${step + 1} of ${total} • Personal Interview</p>
            <h2 style="margin:0;font-size:17.5px">${titles[step]}</h2>
          </div>
          <button class="icon-btn" data-action="close-interview" aria-label="Close">✕</button>
        </div>
        <div style="padding:9px 18px 0">
          <div class="progress-track" style="height:6px"><div class="progress-fill" style="width:${((step + 1) / total) * 100}%"></div></div>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-footer">
          ${step > 0 ? `<button class="btn-secondary" data-action="iv-prev">Back</button>` : `<button class="btn-secondary" data-action="close-interview">Browse First</button>`}
          ${
            step < total - 1
              ? `<button class="btn-primary" data-action="iv-next" ${step === 0 && d.displayName.trim().length < 2 ? 'disabled' : ''}>Continue →</button>`
              : `<button class="btn-primary" data-action="iv-save" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving...' : state.user ? 'Save My Plan' : 'Sign In with Google & Save'}</button>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderLiveRunModal() {
  if (!state.showLiveRun) return '';
  const lr = state.liveRun;
  const elapsed = liveElapsedSec();
  const miles = liveMiles();
  const paceStr = formatPace(elapsed, miles);
  const hrZone = getHrZone(lr.bpm, getLocalAge());
  const city = getCurrentProfile()?.city || state.inviteParams.city || 'Briarcliff Manor, NY';
  const route = getLocalRouteForCity(city);

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Live Earbud Coached Run">
      <div class="modal-sheet">
        <div style="padding:15px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
          <div>
            <p class="eyebrow" style="margin-bottom:2px">Live Earbud Coach • GPS &amp; HR</p>
            <h2 style="margin:0;font-size:17.5px">${esc(route.name)}</h2>
          </div>
          <button class="icon-btn" data-action="close-live-run" aria-label="Close">✕</button>
        </div>

        <div class="modal-body">
          <div class="live-hud-grid">
            <div class="live-stat-box">
              <div class="live-stat-val" id="live-elapsed">${formatClock(elapsed)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">Elapsed Time</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val" id="live-miles">${miles.toFixed(2)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">Miles (${esc(lr.gpsStatus)})</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val" id="live-pace">${paceStr}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">Avg Pace</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val" style="color:${hrZone.color}">${lr.bpm || '--'}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">BPM • ${esc(hrZone.zone)}</div>
            </div>
          </div>

          <div class="toggle-row">
            <div>
              <strong style="font-size:13.5px">❤️ Heart-rate zones for your age</strong>
              <div style="font-size:12px;color:var(--text-secondary)">${
                getLocalAge()
                  ? `Est. max ${estimateMaxHr(getLocalAge())} bpm. Saved on this phone only.`
                  : 'Add your age so zones fit you, not a generic adult. Saved on this phone only.'
              }</div>
            </div>
            <input id="hr-age-input" type="number" inputmode="numeric" min="5" max="100" placeholder="Age" value="${getLocalAge() ?? ''}" style="width:70px" aria-label="Age for heart-rate zones" />
          </div>

          <div class="toggle-row">
            <div>
              <strong style="font-size:13.5px">🎧 Earbud Voice Coach (${lr.voiceOn ? 'On' : 'Muted'})</strong>
              <div style="font-size:12px;color:var(--text-secondary)">Speaks Zone 2 pace checks &amp; grit cues every 5 mins into your earbuds</div>
            </div>
            <button class="ios-switch ${lr.voiceOn ? 'on' : ''}" data-action="toggle-voice-coach"></button>
          </div>

          ${
            state.includeCoffeeStop
              ? `<div class="nuffield-banner">
                  <strong style="font-size:12.5px">☕ Return Loop Reward:</strong>
                  <span style="font-size:12.5px;color:var(--text-secondary)"> ${esc(route.coffeeStop)}</span>
                </div>`
              : ''
          }

          <div class="row-wrap">
            <button class="btn-secondary" data-action="pair-hr">❤️ Connect Bluetooth HR Monitor</button>
            <button class="btn-secondary" data-action="live-add-quarter">+0.25 mi (Treadmill)</button>
            <button class="btn-secondary" data-action="live-jocko-push">🔊 Need a Jocko Push!</button>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" data-action="live-start-pause">${lr.tracker.running ? '⏸ Pause' : elapsed > 0 ? '▶ Resume' : '▶ Start Run'}</button>
          <button class="btn-primary" data-action="live-finish" ${state.saving ? 'disabled' : ''}>✓ Finish &amp; See Debrief</button>
        </div>
      </div>
    </div>
  `;
}

function renderWorkoutModal() {
  const w = state.workout;
  if (!w) return '';
  const routine = getRoutine(w.routineId);
  const elapsed = workoutElapsedSec();
  const pos = getWorkoutPosition(w.plan, elapsed);
  const st = pos.step;
  const isWork = st?.kind === 'work';
  const started = elapsed > 0 || w.tracker.running;

  let body;
  if (pos.done) {
    body = `
      <div class="live-stat-box" style="text-align:center">
        <div class="live-stat-val">Done!</div>
        <div style="font-size:12.5px;color:var(--text-secondary)">${w.plan.rounds} rounds • ${formatClock(w.plan.totalSec)} • +${workoutXp(w.plan, elapsed)} XP</div>
      </div>`;
  } else {
    body = `
      <div class="live-stat-box" style="text-align:center">
        <div style="font-size:12px;color:var(--text-secondary);font-weight:700">Round ${st.round} of ${w.plan.rounds} • ${isWork ? 'Work' : 'Rest'}</div>
        <div class="live-stat-val" style="font-size:22px">${esc(st.label)}</div>
        <div class="live-stat-val" id="workout-countdown" style="color:${isWork ? '#34C759' : 'var(--text-secondary)'}">${formatClock(pos.remainingSec)}</div>
        <div id="workout-elapsed" style="font-size:12px;color:var(--text-secondary)">${formatClock(elapsed)} / ${formatClock(w.plan.totalSec)}</div>
      </div>
      ${
        isWork && st.exercise
          ? `<div class="nuffield-banner">
              <div style="font-size:13px">${esc(st.exercise.cue)}</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">Easier: ${esc(st.exercise.easier)} • Harder: ${esc(st.exercise.harder)}</div>
            </div>`
          : ''
      }
      ${pos.next ? `<div style="font-size:12.5px;color:var(--text-secondary)">Next up: <strong>${esc(pos.next.label)}</strong></div>` : ''}`;
  }

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Timed workout">
      <div class="modal-sheet">
        <div style="padding:15px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
          <div>
            <p class="eyebrow" style="margin-bottom:2px">${esc(WORKOUT_LEVELS[routine?.level] || '')} • ${esc(routine?.where || '')}</p>
            <h2 style="margin:0;font-size:17.5px">${esc(routine?.name || 'Workout')}</h2>
          </div>
          <button class="icon-btn" data-action="close-workout" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">
          ${body}
          <div class="toggle-row">
            <div><strong style="font-size:13.5px">🎧 Voice cues (${w.voiceOn ? 'On' : 'Muted'})</strong></div>
            <button class="ios-switch ${w.voiceOn ? 'on' : ''}" data-action="workout-toggle-voice"></button>
          </div>
        </div>
        <div class="modal-footer">
          ${
            pos.done
              ? ''
              : `<button class="btn-secondary" data-action="workout-start-pause">${w.tracker.running ? '⏸ Pause' : started ? '▶ Resume' : '▶ Start'}</button>
                 <button class="btn-secondary" data-action="workout-skip" ${started ? '' : 'disabled'}>Skip ⏭</button>`
          }
          <button class="btn-primary" data-action="workout-finish" ${state.saving || workSecondsDone(w.plan, elapsed) < 60 ? 'disabled' : ''}>✓ Finish &amp; Log</button>
        </div>
      </div>
    </div>
  `;
}

function renderPostRunDebriefModal() {
  if (!state.postRunDebrief) return '';
  const d = state.postRunDebrief;
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Post-Workout Debrief">
      <div class="modal-sheet">
        <div style="padding:16px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
          <div>
            <p class="eyebrow green" style="margin-bottom:2px">1% Better Locked In!</p>
            <h2 style="margin:0;font-size:18px">Session Debrief vs. Your History</h2>
          </div>
          <button class="icon-btn" data-action="close-debrief">✕</button>
        </div>
        <div class="modal-body">
          <div class="debrief-grid">
            <div class="live-stat-box">
              <div class="live-stat-val">${d.thisWeekMiles}</div>
              <div style="font-size:11px;color:var(--text-secondary)">mi (7 days)</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val">🔥 ${d.streak}d</div>
              <div style="font-size:11px;color:var(--text-secondary)">Best: ${d.best}d</div>
            </div>
            <div class="live-stat-box">
              <div class="live-stat-val">+${d.xpEarned}</div>
              <div style="font-size:11px;color:var(--text-secondary)">XP Earned</div>
            </div>
          </div>
          <div class="nuffield-banner">
            <p class="eyebrow green">🎯 What To Aim For Next Time</p>
            <p style="margin:3px 0 0;font-size:13.5px;line-height:1.45">${esc(d.nextAim)}</p>
          </div>
          <div class="card quote-card" style="padding:14px">
            <div style="font-size:14px;font-weight:700">&ldquo;${esc(d.quote.quote)}&rdquo;</div>
            <div style="font-size:12px;color:rgba(255,255,255,0.72);margin-top:4px">— ${esc(d.quote.author)}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-primary" style="width:100%" data-action="close-debrief">Done — Back to Today</button>
        </div>
      </div>
    </div>
  `;
}

// --- Root Render ---
function render() {
  document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
  const me = getCurrentProfile();
  const embedded = isEmbeddedPreview();

  let tabHtml = '';
  if (state.tab === 'today') tabHtml = renderTodayTab();
  else if (state.tab === 'week') tabHtml = renderWeekTab();
  else if (state.tab === 'order') tabHtml = renderOrderAndFuelTab();
  else if (state.tab === 'family') tabHtml = renderFamilyTab();
  else tabHtml = renderTrainAndRacesTab();

  document.getElementById('app').innerHTML = `
    <div class="app-shell">
      <header class="ios-header">
        <div class="ios-header-inner">
          <div class="brand-group">
            <div class="brand-badge"><img src="/icon.svg" alt="Family Fun Runners" width="30" height="30" /></div>
            <div>
              <h1 class="brand-title">Family Fun Runners</h1>
              <p class="brand-sub">${esc(getActiveClubName())} • ${esc(me?.city || state.inviteParams.city || 'Local Runs & Habits')}</p>
            </div>
          </div>
          <div class="header-actions">
            <button class="icon-btn" data-action="toggle-theme" aria-label="Toggle dark mode">${state.darkMode ? '☀️' : '🌙'}</button>
            ${
              state.authReady && state.user
                ? `<button class="auth-pill signed-in" data-action="sign-out">${esc((me?.displayName || state.user.displayName || 'Me').split(' ')[0])} · Out</button>`
                : `<button class="auth-pill" data-action="sign-in">Sign In</button>`
            }
          </div>
        </div>
      </header>

      <main class="main-content">
        ${
          embedded || state.authFallbackError
            ? `<div class="alert-banner" role="alert">
                <span>${esc(state.authFallbackError || 'Open directly in Safari or Chrome for seamless Google Sign-In.')}</span>
                <a class="btn-secondary" href="${esc(getStandaloneUrl())}" target="_blank" rel="noopener noreferrer">Open in Browser to Sign In ↗</a>
              </div>`
            : ''
        }
        ${tabHtml}
      </main>

      <nav class="ios-tabbar" aria-label="Primary">
        <div class="ios-tabbar-inner">
          ${[
            ['today', 'Today', '🔥'],
            ['week', 'Week', '📅'],
            ['order', 'Order', '🥙'],
            ['family', 'Family', '🌍'],
            ['train', 'Train', '🏋️'],
          ]
            .map(
              ([id, label, ico]) => `<button class="tab-btn ${state.tab === id ? 'active' : ''}" data-action="go-tab" data-tab="${id}">
                <span class="tab-ico">${ico}</span>
                <span>${label}</span>
              </button>`
            )
            .join('')}
        </div>
      </nav>

      ${renderInterviewModal()}
      ${renderLiveRunModal()}
      ${renderWorkoutModal()}
      ${renderPostRunDebriefModal()}
      ${state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : ''}
    </div>
  `;
}

// --- Event Delegation ---
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('button, [data-action], [data-iv-clubmode], [data-interview-slot], [data-iv-city], [data-iv-dist], [data-iv-level], [data-iv-mode], [data-iv-fast], [data-iv-window], [data-iv-eggs], [data-iv-nutr]');
  if (!btn) return;

  if (btn.dataset.ivClubmode && state.interviewDraft) {
    const mode = btn.dataset.ivClubmode === 'create' ? 'create' : 'join';
    state.interviewDraft.clubMode = mode;
    if (mode === 'create') {
      state.interviewDraft.rosterSlot = '';
      if (state.interviewDraft.clubId === 'thaker-bagga') {
        state.interviewDraft.clubId = '';
        state.interviewDraft.clubName = '';
      }
    } else {
      state.interviewDraft.clubId = state.inviteParams.club || 'thaker-bagga';
      state.interviewDraft.clubName = state.inviteParams.clubName || 'Thaker & Bagga Family';
    }
    render();
    return;
  }

  if (btn.dataset.interviewSlot) {
    const slot = FOUNDING_ROSTER.find((s) => s.slotId === btn.dataset.interviewSlot);
    if (slot && state.interviewDraft) {
      state.interviewDraft.rosterSlot = slot.slotId;
      state.interviewDraft.displayName = slot.displayName;
      state.interviewDraft.city = slot.city;
      state.interviewDraft.targetRace = slot.defaultRace;
      state.interviewDraft.targetDistance = slot.defaultDistance;
      state.interviewDraft.fitnessLevel = slot.defaultLevel;
      state.interviewDraft.trainingMode = slot.defaultMode;
      state.interviewDraft.nuffieldMember = slot.nuffieldMember;
      state.interviewDraft.fastingProtocol = slot.defaultFasting;
      render();
    }
    return;
  }

  if (btn.dataset.ivCity && state.interviewDraft) {
    state.interviewDraft.city = btn.dataset.ivCity;
    const localSet = getLocalRacesForCity(btn.dataset.ivCity);
    if (localSet.localEvents[0]) {
      state.interviewDraft.targetRace = `${localSet.localEvents[0].name} (${localSet.localEvents[0].date})`;
    }
    render();
    return;
  }
  if (btn.dataset.ivDist && state.interviewDraft) {
    state.interviewDraft.targetDistance = btn.dataset.ivDist;
    render();
    return;
  }
  if (btn.dataset.ivLevel && state.interviewDraft) {
    state.interviewDraft.fitnessLevel = btn.dataset.ivLevel;
    render();
    return;
  }
  if (btn.dataset.ivMode && state.interviewDraft) {
    state.interviewDraft.trainingMode = btn.dataset.ivMode;
    state.interviewDraft.nuffieldMember = btn.dataset.ivMode === 'nuffield';
    render();
    return;
  }
  if (btn.dataset.ivFast && state.interviewDraft) {
    state.interviewDraft.fastingProtocol = btn.dataset.ivFast;
    render();
    return;
  }
  if (btn.dataset.ivWindow !== undefined && state.interviewDraft) {
    const idx = Number(btn.dataset.ivWindow);
    state.interviewDraft.struggleWindows[idx].enabled = !state.interviewDraft.struggleWindows[idx].enabled;
    render();
    return;
  }
  if (btn.dataset.ivEggs && state.interviewDraft) {
    state.interviewDraft.includeEggs = !state.interviewDraft.includeEggs;
    render();
    return;
  }
  if (btn.dataset.ivNutr && state.interviewDraft) {
    state.interviewDraft.nutritionMode = btn.dataset.ivNutr;
    render();
    return;
  }

  const action = btn.dataset.action;
  if (!action) return;

  switch (action) {
    case 'go-tab':
      state.tab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'toggle-theme':
      state.darkMode = !state.darkMode;
      render();
      break;
    case 'sign-in':
      await ensureSignedIn();
      break;
    case 'sign-out':
      await signOutUser();
      showToast('Signed out.');
      break;
    case 'open-interview':
      openInterviewModal(false);
      break;
    case 'start-new-club':
      openInterviewModal(true);
      break;
    case 'toggle-all-hubs-races':
      state.showAllHubsRaces = !state.showAllHubsRaces;
      render();
      break;
    case 'close-interview':
      state.showInterview = false;
      render();
      break;
    case 'iv-prev':
      state.interviewStep = Math.max(0, state.interviewStep - 1);
      render();
      break;
    case 'iv-next':
      state.interviewStep = Math.min(5, state.interviewStep + 1);
      render();
      break;
    case 'iv-save':
      await saveInterviewProfile();
      break;
    case 'coach-win':
      await logActivity({ type: 'mobility', title: btn.dataset.title || 'Coach Guardrail Win', xpEarned: 25, mode: 'nutrition' });
      break;
    case 'floor-move':
      await logActivity({ type: 'run', title: 'Daily Move Floor (Walk/Run)', miles: 2.0, durationMin: 22, xpEarned: 35, mode: 'outdoor' });
      break;
    case 'floor-strength': {
      const me = getCurrentProfile();
      await logActivity({
        type: 'strength',
        title: me?.nuffieldMember || state.equipView === 'nuffield' ? 'Nuffield Barbican Strength/Pool' : 'Bodyweight Compound Floor',
        durationMin: 20,
        xpEarned: 35,
        mode: me?.nuffieldMember ? 'nuffield' : 'bodyweight',
      });
      break;
    }
    case 'floor-fuel':
      await logActivity({ type: 'meal', title: 'Veg Protein & Fasting Floor Met', proteinGrams: 35, xpEarned: 25, mode: 'nutrition' });
      break;
    case 'import-health':
      await logActivity({
        type: 'run',
        title: `Apple Health Sync (${state.inviteParams.steps || 0} steps)`,
        miles: state.inviteParams.miles || Number(((state.inviteParams.steps || 0) / 2100).toFixed(2)),
        durationMin: 30,
        xpEarned: 35,
        mode: 'outdoor',
      });
      state.inviteParams.hasHealthImport = false;
      window.history.replaceState({}, '', window.location.pathname);
      break;
    case 'toggle-custom-log':
      state.showCustomLog = !state.showCustomLog;
      render();
      break;
    case 'set-fasting':
      await updateFastingState(btn.dataset.proto, false);
      break;
    case 'reset-fast-timer':
      await updateFastingState(null, true);
      break;
    case 'log-fast-win':
      await logActivity({ type: 'meal', title: 'Completed Fasting Window Cleanly', proteinGrams: 0, xpEarned: 40, mode: 'nutrition' });
      break;
    case 'export-ics':
      downloadCalendarIcs();
      break;
    case 'enable-pings':
      await enableBrowserPings();
      break;
    case 'save-week':
      await saveWeekPlanToFirestore();
      break;
    case 'toggle-eggs':
      state.includeEggsLocal = !state.includeEggsLocal;
      render();
      break;
    case 'toggle-add-spot':
      state.showAddSpot = !state.showAddSpot;
      render();
      break;
    case 'set-food-depth':
      state.foodDepthLocal = btn.dataset.depth;
      render();
      break;
    case 'set-shop-hub':
      state.shopHub = btn.dataset.hub;
      render();
      break;
    case 'copy-shop-list': {
      const listTxt = buildShoppingListText(btn.dataset.store || 'Supermarket', state.includeEggsLocal);
      await shareOrCopy(listTxt, `${btn.dataset.store || 'Supermarket'} veg basics list`);
      break;
    }
    case 'launch-order':
      try {
        await navigator.clipboard.writeText(btn.dataset.order || '');
      } catch {
        // ignore clipboard error
      }
      showToast(`Copied your ${btn.dataset.place} default order & opening ordering page!`);
      window.open(btn.dataset.url, '_blank', 'noopener,noreferrer');
      break;
    case 'copy-order':
      await shareOrCopy(btn.dataset.order || '', `${btn.dataset.place} default order`);
      break;
    case 'log-spot-meal':
      await logActivity({
        type: 'meal',
        title: `Default Veg Fuel: ${btn.dataset.place}`,
        proteinGrams: Number(btn.dataset.protein) || 28,
        xpEarned: 20,
        mode: 'nutrition',
      });
      break;
    case 'delete-spot':
      await deleteCustomSpot(btn.dataset.id);
      break;
    case 'share-url':
      await shareOrCopy(btn.dataset.url, btn.dataset.label || 'invite link');
      break;
    case 'sort-board':
      state.leaderboardSort = btn.dataset.sort;
      render();
      break;
    case 'cheer':
      await sendCheer(btn.dataset.log, btn.dataset.emoji);
      break;
    case 'set-equip':
      state.equipView = btn.dataset.equip;
      render();
      break;
    case 'timer-set':
      clearInterval(timerInterval);
      state.timerRunning = false;
      state.timerSec = Number(btn.dataset.sec) || 40;
      render();
      break;
    case 'timer-toggle':
      state.timerRunning = !state.timerRunning;
      clearInterval(timerInterval);
      if (state.timerRunning) {
        timerInterval = setInterval(() => {
          if (state.timerSec <= 1) {
            state.timerSec = 0;
            state.timerRunning = false;
            clearInterval(timerInterval);
            showToast('Timer done! Great set.');
          } else {
            state.timerSec -= 1;
            const el = document.getElementById('timer-display');
            if (el) el.textContent = `00:${String(state.timerSec).padStart(2, '0')}`;
          }
        }, 1000);
      }
      render();
      break;
    case 'clear-kit-photo':
      state.kitPhotoDataUrl = null;
      render();
      break;
    case 'toggle-coffee':
      state.includeCoffeeStop = !state.includeCoffeeStop;
      render();
      break;
    case 'speak-quote': {
      const q = GRIT_QUOTES[state.quoteIdx % GRIT_QUOTES.length];
      if (!speakCoachCue(q.audioLine)) {
        showToast('Voice playback unavailable on this browser.');
      }
      break;
    }
    case 'next-quote':
      state.quoteIdx = (state.quoteIdx + 1) % GRIT_QUOTES.length;
      render();
      break;
    case 'open-workout': {
      const routine = getRoutine(btn.dataset.routine);
      if (!routine) break;
      stopWorkoutTicker();
      state.workout = {
        routineId: routine.id,
        plan: buildWorkoutPlan(routine),
        tracker: createRunTracker(),
        skipOffsetSec: 0,
        lastStepIndex: -1,
        voiceOn: true,
      };
      render();
      break;
    }
    case 'close-workout':
      stopWorkoutTicker();
      state.workout = null;
      render();
      break;
    case 'workout-toggle-voice':
      if (state.workout) state.workout.voiceOn = !state.workout.voiceOn;
      render();
      break;
    case 'workout-start-pause': {
      const w = state.workout;
      if (!w) break;
      if (w.tracker.running) {
        w.tracker = pauseTracker(w.tracker, Date.now());
        stopWorkoutTicker();
      } else {
        w.tracker = startTracker(w.tracker, Date.now());
        const pos = getWorkoutPosition(w.plan, workoutElapsedSec());
        w.lastStepIndex = pos.index;
        announceWorkoutStep(pos);
        stopWorkoutTicker();
        workoutInterval = setInterval(tickWorkout, 500);
      }
      render();
      break;
    }
    case 'workout-skip': {
      const w = state.workout;
      if (!w) break;
      const cur = workoutElapsedSec();
      w.skipOffsetSec += skipToNextStep(w.plan, cur) - cur;
      tickWorkout();
      render();
      break;
    }
    case 'workout-finish': {
      const w = state.workout;
      if (!w) break;
      stopWorkoutTicker();
      w.tracker = pauseTracker(w.tracker, Date.now());
      const elapsed = workoutElapsedSec();
      const routine = getRoutine(w.routineId);
      const pos = getWorkoutPosition(w.plan, elapsed);
      const roundsDone = pos.done ? w.plan.rounds : Math.max(0, (pos.step?.round || 1) - 1);
      const xpEarned = workoutXp(w.plan, elapsed);
      state.workout = null;
      await logActivity({
        type: 'strength',
        title: `Workout: ${routine?.name || 'Family Workout'}`,
        durationMin: Math.max(1, Math.round(elapsed / 60)),
        xpEarned,
        mode: 'bodyweight',
        notes: `${roundsDone} of ${w.plan.rounds} rounds`,
      });
      break;
    }
    case 'open-live-run':
      state.showLiveRun = true;
      render();
      break;
    case 'close-live-run':
      clearInterval(liveRunInterval);
      if (gpsWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
      }
      state.liveRun.tracker = pauseTracker(state.liveRun.tracker, Date.now());
      state.showLiveRun = false;
      render();
      break;
    case 'toggle-voice-coach':
      state.liveRun.voiceOn = !state.liveRun.voiceOn;
      if (state.liveRun.voiceOn) {
        speakCoachCue('Earbud coach active. Keep it smooth in Zone 2.');
      }
      render();
      break;
    case 'pair-hr':
      await connectBluetoothHeartRate(
        (bpm) => {
          state.liveRun.bpm = bpm;
          if (state.liveRun.voiceOn && getHrZone(bpm, getLocalAge()).zone === 'Zone 4+' && state.liveRun.tracker.running) {
            speakCoachCue(`Heart rate ${bpm}. Ease off slightly to protect your Zone 2 base.`);
          }
          render();
        },
        (errMsg) => showToast(errMsg)
      );
      break;
    case 'live-add-quarter':
      state.liveRun.tracker = addManualMiles(state.liveRun.tracker, 0.25);
      if (state.liveRun.voiceOn) {
        speakCoachCue(`${liveMiles().toFixed(2)} miles logged. Strong steady rhythm.`);
      }
      render();
      break;
    case 'live-jocko-push': {
      const q = GRIT_QUOTES[Math.floor(Math.random() * GRIT_QUOTES.length)];
      speakCoachCue(q.audioLine);
      showToast(`🔊 "${q.quote}" — ${q.author}`);
      break;
    }
    case 'live-start-pause': {
      const nowMs = Date.now();
      const wasRunning = state.liveRun.tracker.running;
      clearInterval(liveRunInterval);
      if (!wasRunning) {
        const isFirstStart = liveElapsedSec() === 0;
        state.liveRun.tracker = startTracker(state.liveRun.tracker, nowMs);
        if (state.liveRun.voiceOn) {
          speakCoachCue(
            isFirstStart
              ? `Session started. Relax your shoulders, breathe easy, and lock in Zone 2.${state.includeCoffeeStop ? ' Coffee on the return loop is earned step by step.' : ''}`
              : 'Resumed. Settle back into an easy rhythm.'
          );
        }
        if (navigator.geolocation && gpsWatchId === null) {
          state.liveRun.gpsStatus = 'GPS Active';
          gpsWatchId = navigator.geolocation.watchPosition(
            (pos) => {
              state.liveRun.tracker = addGpsFix(state.liveRun.tracker, {
                lat: pos.coords.latitude,
                lon: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
                timeMs: pos.timestamp || Date.now(),
              });
            },
            () => {
              state.liveRun.gpsStatus = 'Treadmill / Manual';
            },
            { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
          );
        }
        // The interval only refreshes the screen; time comes from the wall clock,
        // so it stays right when the phone locks or the browser throttles timers.
        liveRunInterval = setInterval(() => {
          const elapsed = liveElapsedSec();
          const miles = liveMiles();
          const el = document.getElementById('live-elapsed');
          if (el) el.textContent = formatClock(elapsed);
          const miEl = document.getElementById('live-miles');
          if (miEl) miEl.textContent = miles.toFixed(2);
          const paceEl = document.getElementById('live-pace');
          if (paceEl) paceEl.textContent = formatPace(elapsed, miles);
          if (state.liveRun.voiceOn && elapsed >= state.liveRun.nextCueAtSec) {
            while (state.liveRun.nextCueAtSec <= elapsed) state.liveRun.nextCueAtSec += 300;
            const minsDone = Math.round(elapsed / 60);
            const q = GRIT_QUOTES[minsDone % GRIT_QUOTES.length];
            const hrCue = state.liveRun.bpm ? ` Heart rate ${state.liveRun.bpm}.` : '';
            speakCoachCue(`${minsDone} minutes in. Distance ${miles.toFixed(2)} miles.${hrCue} ${q.audioLine}`);
          }
        }, 1000);
      } else {
        state.liveRun.tracker = pauseTracker(state.liveRun.tracker, nowMs);
        if (gpsWatchId !== null && navigator.geolocation) {
          navigator.geolocation.clearWatch(gpsWatchId);
          gpsWatchId = null;
        }
      }
      render();
      break;
    }
    case 'live-finish': {
      clearInterval(liveRunInterval);
      if (gpsWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
      }
      state.liveRun.tracker = pauseTracker(state.liveRun.tracker, Date.now());
      const durMin = Math.max(1, Math.round(liveElapsedSec() / 60));
      // Log the distance actually measured; no invented miles when GPS had no signal.
      const finalMiles = Number(liveMiles().toFixed(2));
      const xpEarned = Math.max(30, Math.round(finalMiles * 15 + durMin * 0.8));
      const city = getCurrentProfile()?.city || state.inviteParams.city || 'Briarcliff Manor, NY';
      const route = getLocalRouteForCity(city);
      state.liveRun = freshLiveRun();
      state.showLiveRun = false;
      await logActivity({
        type: 'run',
        title: `Coached Run: ${route.name}`,
        miles: finalMiles,
        durationMin: durMin,
        xpEarned,
        mode: getCurrentProfile()?.nuffieldMember ? 'nuffield' : 'outdoor',
        notes:
          finalMiles > 0
            ? state.includeCoffeeStop
              ? `Earned return coffee at ${route.coffeeStop}`
              : 'Live earbud-coached session'
            : 'Time only: no GPS distance recorded',
      });
      const dbrief = computeHistoryDebrief(getCurrentProfile(), getMyLogs());
      const q = GRIT_QUOTES[(state.quoteIdx + 1) % GRIT_QUOTES.length];
      state.postRunDebrief = { ...dbrief, xpEarned, quote: q };
      if (speakCoachCue(`Great work! ${finalMiles} miles complete. ${dbrief.nextAim}`)) {
        // spoken debrief
      }
      render();
      break;
    }
    case 'close-debrief':
      state.postRunDebrief = null;
      render();
      break;
    case 'set-weight-unit':
      state.weightUnit = btn.dataset.unit === 'kg' ? 'kg' : 'lb';
      render();
      break;
    case 'set-scale-region':
      state.scaleRegion = btn.dataset.region || 'us';
      render();
      break;
    case 'import-scale-weight':
      await logWeighIn({
        rawWeight: state.inviteParams.weight,
        unit: state.inviteParams.unit,
        scaleSource: 'apple-health',
        shareMode: 'trend_only',
      });
      state.inviteParams.hasScaleImport = false;
      window.history.replaceState({}, '', window.location.pathname);
      break;
    case 'tick-micro-win': {
      const mw = MICRO_WINS.find((m) => m.id === btn.dataset.winId);
      if (!mw) break;
      state.completedMicroWins[mw.id] = true;
      state.hypeBanner = mw;
      speakCoachCue(mw.hype);
      render();
      await logActivity({
        type: 'mobility',
        title: `Tiny Win Badge: ${mw.badgeName} (${mw.label})`,
        miles: 0,
        durationMin: 2,
        proteinGrams: 0,
        xpEarned: mw.xp,
        mode: 'bodyweight',
        notes: mw.hype,
      });
      break;
    }
  }
});

document.addEventListener('input', (e) => {
  if (!state.interviewDraft) return;
  if (e.target.id === 'iv-name') {
    state.interviewDraft.displayName = e.target.value;
    const match = FOUNDING_ROSTER.find((s) => s.displayName === e.target.value);
    state.interviewDraft.rosterSlot = state.interviewDraft.clubMode === 'join' && match ? match.slotId : '';
    const nextBtn = document.querySelector('[data-action="iv-next"]');
    if (nextBtn) nextBtn.disabled = e.target.value.trim().length < 2;
  } else if (e.target.id === 'iv-club-name') {
    state.interviewDraft.clubName = e.target.value;
    state.interviewDraft.clubId = slugifyClubId(e.target.value);
  } else if (e.target.id === 'iv-join-code') {
    state.interviewDraft.joinCode = e.target.value.trim().toUpperCase();
  } else if (e.target.id === 'iv-city') {
    const val = e.target.value;
    state.interviewDraft.city = val;
    const localSet = getLocalRacesForCity(val);
    if (localSet.localEvents[0]) {
      state.interviewDraft.targetRace = `${localSet.localEvents[0].name} (${localSet.localEvents[0].date})`;
    }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'hr-age-input') {
    setLocalAge(e.target.value);
    render();
    return;
  }
  if (e.target.id === 'kit-photo-input' && e.target.files?.[0]) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      state.kitPhotoDataUrl = String(reader.result || '');
      showToast('Kit photo preview ready on your device (stays private on your phone)!');
      render();
    };
    reader.readAsDataURL(file);
    return;
  }
  const field = e.target.dataset?.weekField;
  if (field) {
    const idx = Number(e.target.dataset.idx);
    state.weekDays[idx][field] = e.target.value;
    render();
  }
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);

  if (form.id === 'custom-log-form') {
    const type = String(fd.get('type') || 'run');
    const miles = Number(fd.get('miles') || 0);
    const dur = Number(fd.get('durationMin') || 25);
    await logActivity({
      type,
      title: String(fd.get('title') || '').trim() || 'Family Workout',
      miles: type === 'strength' ? 0 : miles,
      durationMin: dur,
      xpEarned: Math.max(20, Math.round(miles * 12 + dur * 0.6)),
      mode: getCurrentProfile()?.nuffieldMember ? 'nuffield' : 'outdoor',
      notes: String(fd.get('notes') || ''),
    });
    state.showCustomLog = false;
    render();
  } else if (form.id === 'weighin-form') {
    await logWeighIn({
      rawWeight: fd.get('rawWeight'),
      unit: state.weightUnit,
      bodyFatPct: fd.get('bodyFatPct') || 0,
      musclePct: 0,
      scaleSource: String(fd.get('scaleSource') || 'withings'),
      shareMode: String(fd.get('shareMode') || 'trend_only'),
    });
    form.reset();
  } else if (form.id === 'add-spot-form') {
    await saveCustomGoToSpot(
      String(fd.get('placeName') || ''),
      String(fd.get('cityTag') || ''),
      String(fd.get('orderText') || ''),
      Number(fd.get('proteinGrams') || 28),
      String(fd.get('orderUrl') || ''),
      false
    );
  } else if (form.id === 'menu-advisor-form') {
    state.menuCuisine = String(fd.get('cuisine') || 'italian');
    state.menuInput = String(fd.get('menuInput') || '');
    state.menuResult = analyzeRestaurantMenu(state.menuInput, state.menuCuisine, state.includeEggsLocal);
    render();
  } else if (form.id === 'city-invite-form') {
    await createCityInvite(String(fd.get('targetCity') || 'Canberra, AU'), String(fd.get('welcomeNote') || ''));
  } else if (form.id === 'new-family-trial-form') {
    const familyName = String(fd.get('familyName') || '').trim().slice(0, 80);
    const homeCity = String(fd.get('homeCity') || '').trim().slice(0, 80);
    if (!familyName || !homeCity) {
      showToast('Enter both a family name and their town/city.');
      return;
    }
    const slug = slugifyClubId(`${familyName}-${Math.floor(10 + Math.random() * 89)}`);
    const trialUrl = `${window.location.origin}/?newclub=1&club=${encodeURIComponent(slug)}&clubName=${encodeURIComponent(familyName)}&city=${encodeURIComponent(homeCity)}`;
    await shareOrCopy(trialUrl, `${familyName} private club link (${homeCity})`);
    form.reset();
  }
});

// --- Boot ---
if (state.inviteParams.hasInvite) {
  openInterviewModal();
} else if (state.inviteParams.hasScaleImport) {
  state.tab = 'family';
  state.weightUnit = state.inviteParams.unit;
}
render();
startAuthListener();
ensureWeatherForCity(state.inviteParams.city || 'Briarcliff Manor, NY');
fastingTickInterval = setInterval(() => {
  if (state.tab === 'today' && state.user) render();
}, 60000);

