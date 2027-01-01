# Family Fun Runners — Native SwiftUI iOS Companion

Native iOS (SwiftUI + SwiftData + HealthKit-ready) companion app for the Thaker & Bagga family's **Road to November 2027** half-marathon & marathon journey across Briarcliff Manor (NY), Barbican (London), Kings Langley (London), Nottingham, and Canberra.

## Features
- **Apple-style Activity Rings** (Move / Strength / Fuel) & daily streak tracking
- **6-Step New Member Interview** with Founding Family Roster claim flow (Ashutosh, Punita, Aryan, Aniket, Aditya, Manoj, Pallavi, Shruti, Ana, Gautam) + open invite flow for Canberra & Nottingham
- **Nuffield Health Barbican Mode** (Jan 4, 2027 start — gym, swim recovery, sauna/mobility & classes) alongside **Simple Bodyweight** and **Standard Gym** training modes
- **Lacto-Ovo Vegetarian Nutrition & Recipes** with instant **Egg / No-Egg** toggle and **Simple Basic vs. Specific Athlete Fuel** switch
- **Native iOS `ShareLink`** to share the live family invite URL over iMessage, WhatsApp, or AirDrop
- **HealthKit Hook** (`HealthKitManager`) ready to read Apple Watch running distance & active calories once the HealthKit capability is toggled in Xcode

## Quick Setup in Xcode (macOS)
1. Open Xcode 16+ → **File → New → Project → iOS App** (`ThakerRunClub`, Interface: **SwiftUI**, Storage: **SwiftData**, iOS 17.0+).
2. Drag the `ThakerRunClub/` folder files from this directory into your Xcode project.
3. Optional: In **Signing & Capabilities**, add **HealthKit** (and **iCloud → CloudKit** if you want Apple CloudKit sync alongside the live web app).
4. Update `inviteBaseURL` in `FamilyModels.swift` to your deployed live web app URL.
5. Run on iPhone or distribute to the family via **TestFlight** (free with an Apple Developer account) or direct Xcode install.
