# Family Fun Runners

Cross-platform (iPhone + Android PWA + native SwiftUI iOS companion) family running & healthy habits club with multi-family private spaces and hyper-local discovery.

## Live Site
- Custom URL: https://family-fun-runners.cloud.run
- Cloud Run Default URL: https://thaker-run-club-629229691722.us-east1.run.app
- Trial With Another Family (Start a New Private Club): https://family-fun-runners.cloud.run/?newclub=1

## Architecture
- **Server:** Zero-dependency Node.js 22 static & config server (`server.js`) running on Google Cloud Run (`us-east1`, Starter Tier).
- **Frontend PWA (`public/`):** Native ES Modules + Firebase Web SDK v11 (Google Sign-In + Firestore Enterprise DB `thaker-run-club-db`).
  - `public/app.js` — Main SPA, onboarding interview, 3-tap Daily Health Floor, Intermittent Fasting (12:12, 16:8, 18:6, OMAD, ADF), Struggle-Window Coach, Mon–Sun Calendar Sketchpad, Go-To Default Auto-Order & Menu Advisor, Multi-Family Private Clubs, Group Weigh-In Tracker, Live Earbud-Coached Run (GPS + Web Speech + Web Bluetooth HR), Tiny Wins Badges.
  - `public/local-discovery.js` — Hyper-local city geocoding (Open-Meteo), local 5K/10K fun run & half marathon filtering, local Saturday parkrun matcher, coffee return-loop route generator, and local supermarket finder for any town worldwide.
  - `public/data.js` — Races, founding roster, fasting protocols, struggle windows, lacto-ovo veg defaults, restaurant menu analyzer, `.ics` Calendar-as-Coach generator.
  - `public/execution.js` — Weather clothing kit recommender, grit quotes, micro-wins, Web Speech & Web Bluetooth HR helpers.
  - `public/supermarkets.js` — Local grocery hubs (Waitrose Barbican, Stop & Shop/ACME/Whole Foods Briarcliff, Tesco/Aldi/Sainsbury's Kings Langley, Nottingham, Canberra) and normal restock cadence with healthy adjacent swaps.
  - `public/scales.js` — Compatible Wi-Fi/Bluetooth smart scales (Withings Body Wi-Fi, Eufy P2 Pro, RENPHO) and rolling weigh-in trend calculator.
  - `public/firebase-client.js` — Firebase Auth & Firestore client bootstrap.
  - `public/run-tracker.js` — Live Run timing (wall clock, survives a locked screen) and GPS distance (jitter, jump and drift filtering).
  - `public/workouts.js` — Timed family interval workouts (5 original routines, Starter to Strong) with voice cues; finishing logs a strength session.
  - `public/progress.js` — Streak logic.
- **Security Rules & Schema:** `firestore.rules` (audited 5/5 — private `/clubs/{clubId}` join-code verification, strict cross-club isolation, owner-only `/weighIns`, `/weekPlans`, `/defaultOrders`, `/familyInvites`, bounded stat deltas, immutable `activityLogs`, foreign-key verified `cheers`, element-level nested list validation) and `firebase-blueprint.json`.
- **Native iOS Companion (`ios-app/`):** SwiftUI + HealthKit + Activity Rings reference codebase.

## Testing
Requires Node.js 22+. No packages to install.

```bash
npm test
```

Runs the unit tests in `test/` with Node's built-in test runner: server (including malformed URLs and path traversal), Live Run GPS and timer, calendar (.ics) export, heart-rate zones, race countdown, streaks, weigh-ins, menu analyzer, workouts, and a smoke test that boots `public/app.js` with a fake browser and stubbed Firebase and clicks through the workout and Live Run screens.

Not covered: real Google sign-in, real Firestore rules (needs the Firebase emulator), real GPS/Bluetooth hardware, and the SwiftUI app in `ios-app/`.

## Heart-rate zones
Zones use an estimated max heart rate of 208 − 0.7 × age. Each person can enter their age on the Live Run screen; it is stored only in that phone's browser storage, never in Firestore. Without an age, the original fixed adult thresholds apply.
