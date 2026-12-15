# Grama Waste Tracker — React Native (Android & iOS)

Cross-platform mobile application built with **React Native, TypeScript, Expo, Firebase, and MapLibre React Native + OpenFreeMap** for village waste collection operations, citizen blackspot reporting, and Panchayat sanitation tracking.

> The original Kotlin Jetpack Compose Android project at the repository root was **not modified or deleted**. This directory (`grama-waste-tracker-react-native/`) is a standalone cross-platform Expo project.

---

## 1. Phase 1 Audit Summary (Existing Kotlin Android App)

| Feature | Exists in Kotlin App? | Kotlin Source File(s) | Status in Kotlin | React Native Implementation |
|---|---|---|---|---|
| **Live Tractor Map** | Yes | `MainActivity.kt`, `OpenFreeMapView.kt` | Functional (reads RTDB `/tractor` `lat`, `lng`, `status`) | **Migrated & Enhanced** using `@maplibre/maplibre-react-native` + OpenFreeMap Liberty vector tiles (`src/features/maps/OpenFreeMapCanvas.tsx`, `src/app/(tabs)/map.tsx`) |
| **Blackspot Photo Reporting** | Yes | `MainActivity.kt` (`ReportScreen`) | Partially functional (camera/gallery + Storage upload worked, but GPS coordinates were hardcoded to `12.9716, 77.5946`) | **Migrated & Fixed** with real foreground device GPS (`expo-location`) + camera/gallery (`expo-image-picker`) + Firebase Storage upload (`src/app/(tabs)/report.tsx`) |
| **Waste Separation Guide** | Yes | `MainActivity.kt` (`WasteGuideScreen`) | Functional (static Dry vs Wet waste cards) | **Migrated** with bilingual English/Kannada copy (`src/app/guide.tsx`) |
| **English / Kannada Language Toggle** | Yes | `MainActivity.kt` | Functional (in-memory state only) | **Migrated & Persisted** in AsyncStorage (`src/constants/i18n.ts`, `src/store/useSettingsStore.ts`) |
| **Firebase Auth & Roles** | No (`firebase-auth` declared in Gradle, unused) | `app/build.gradle.kts` | Not implemented | **Added** Firebase Auth (Sign In, Register, Password Reset, Sign Out, persistence) with `citizen`, `worker`, `admin` roles under `/users/{uid}` |
| **Operations Dashboard** | No | — | Not implemented | **Added** live backend-derived dashboard metrics (`src/app/(tabs)/index.tsx`) with zero hardcoded statistics |
| **Collection Task Workflow & Worker Assignment** | No | — | Not implemented | **Added** `/collections` tasks (`PENDING`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`), real registered worker assignment, and Admin conversion of `/blackspots` reports into tasks |
| **Admin Screen** | Incomplete | `AdminActivity.kt` | Map counter only; no auth/RBAC or resolution actions | **Replaced** with role-aware task creation, blackspot-to-task dispatch, and worker assignment inside the unified app |
| **Background Location Tracking** | No (`play-services-location` declared, unused) | `AndroidManifest.xml`, `app/build.gradle.kts` | Not implemented | **Intentionally omitted** (foreground-only GPS is used for map centering and blackspot reporting; no background tracking requirement exists) |

---

## 2. Features

- **Firebase Authentication & RBAC**: Email/password login, registration with role selection (`Citizen`, `Collection Worker`, `Panchayat Admin`), password reset, persistent sessions via AsyncStorage, and Zod form validation.
- **Live Operations Dashboard**: Real-time counts computed directly from Firebase Realtime Database (`/collections`, `/blackspots`, `/users`, `/tractor`)—total registered workers, completed/pending/in-progress tasks, today's completion progress, tractor live status, and recent activity. Shows clear empty states instead of fake numbers when no records exist.
- **MapLibre + OpenFreeMap Vector Map**: Interactive pan/zoom map using OpenStreetMap data via OpenFreeMap Liberty vector tiles (no Google Maps API key required), showing user's current foreground GPS location, live tractor marker (`/tractor`), reported blackspots (`/blackspots`), and geolocated collection tasks (`/collections`).
- **Waste Collection Task Management**: Filterable task list (`All`, `PENDING`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`), task detail screen with role-based status transitions, Admin creation form, blackspot-to-task conversion, and worker assignment using only real registered worker profiles.
- **Verified GPS Blackspot Reporting**: Capture or pick a waste photo, read real device GPS coordinates via `expo-location`, upload the photo to Firebase Storage (`blackspots/{key}.jpg`), and write to `/blackspots/{key}` while preserving backward compatibility with the Kotlin app.
- **Bilingual UI (English & ಕನ್ನಡ) + Light/Dark Theme**: Persisted language toggle and System/Light/Dark appearance preference, plus live device permission visibility on the Profile screen.

---

## 3. Technology Stack

- **Framework**: React Native `0.81.6`, Expo SDK `54`, Expo Router `6`, TypeScript `5.9`
- **Maps**: `@maplibre/maplibre-react-native` (`v11`) + OpenFreeMap Liberty vector style (`https://tiles.openfreemap.org/styles/liberty`)
- **Backend**: Firebase JS SDK `v11` (Authentication, Realtime Database, Cloud Storage)
- **State & Data**: Zustand (auth & persisted settings), TanStack Query, React Hook Form + Zod
- **Device APIs**: `expo-location` (foreground only), `expo-image-picker`, `@react-native-async-storage/async-storage`
- **Quality & Testing**: TypeScript strict mode, ESLint v9 flat config, Jest + `ts-jest`

---

## 4. Folder Structure

```text
grama-waste-tracker-react-native/
├── app.config.ts                # Expo Android & iOS native config + permissions
├── eas.json                     # EAS Build profiles (Android APK/AAB + cloud iOS)
├── database.rules.json          # Hardened Firebase Realtime Database RBAC rules
├── storage.rules                # Hardened Firebase Storage rules (<= 5MB images)
├── .env.example                 # Required EXPO_PUBLIC_* environment variables
├── scripts/
│   └── verify-schema.ts         # Non-destructive legacy Kotlin schema validator
└── src/
    ├── app/                     # Expo Router screens ((auth), (tabs), collection/[id], guide)
    ├── components/              # Shared theme-aware UI primitives
    ├── constants/               # Theme tokens, EN/KN i18n dictionary, map constants
    ├── features/maps/           # MapLibre React Native + OpenFreeMap canvas
    ├── hooks/                   # Theme, device GPS, and Firebase live subscription hooks
    ├── services/                # Firebase initialization, authService, wasteService
    ├── store/                   # Zustand auth and AsyncStorage-persisted settings stores
    ├── types/                   # Shared TypeScript domain interfaces
    └── utils/                   # Zod validation, RBAC transitions, RTDB mappers + Jest tests
```

---

## 5. Prerequisites (Windows Development Machine)

1. **Node.js 20+ or 22 LTS** and `npm`
2. **Android Studio** (Android SDK, Android Emulator or USB-debugging Android phone) for local Android builds
3. **Expo Account + EAS CLI** (`npm install -g eas-cli`) for building **iOS** apps in the cloud from Windows (macOS + Xcode is not required when using EAS Build)
4. **Firebase Project** (you can reuse your existing Grama Waste Tracker Firebase project)

---

## 6. Installation (Windows PowerShell)

```powershell
cd grama-waste-tracker-react-native
npm install
Copy-Item .env.example .env
```

Edit `.env` and fill in your Firebase Web App config from **Firebase Console -> Project Settings -> Your apps -> Web app**:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://<your-project-id>-default-rtdb.firebaseio.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...

# Optional: defaults to OpenFreeMap Liberty vector tiles
EXPO_PUBLIC_MAP_STYLE_URL=https://tiles.openfreemap.org/styles/liberty
```

> Never commit `.env` or place Firebase Admin / service account private keys inside the mobile application.

---

## 7. Firebase Setup & Schema Compatibility

1. In Firebase Console, enable **Authentication -> Sign-in method -> Email/Password**.
2. Keep your existing **Realtime Database** (`/tractor` and `/blackspots` are preserved intact; `/users` and `/collections` are additive).
3. Deploy the hardened security rules included in this folder:
   - Copy `database.rules.json` into **Realtime Database -> Rules** (or deploy with `firebase deploy --only database`).
   - Copy `storage.rules` into **Storage -> Rules** (or deploy with `firebase deploy --only storage`).
4. **Assigning Worker & Admin Roles (Trusted Administrative Process)**:
   - Public registration in the app only creates `citizen` accounts (enforced by both the UI and `database.rules.json`).
   - To promote a user to `worker` or `admin`, update `/users/{uid}/role` to `"worker"` or `"admin"` in Firebase Console (or via a server-side Firebase Admin SDK script) and set matching Firebase Auth custom claims (`{ "role": "worker" }` or `{ "role": "admin" }`) for direct Storage SDK read access.
5. Verify legacy data compatibility without mutating any records:

```powershell
npm run verify-schema
# Or test against an exported Realtime Database JSON file:
npm run verify-schema -- .\rtdb-export.json
```

---

## 8. Map Provider Configuration & Attribution

- **SDK**: `@maplibre/maplibre-react-native` (native OpenGL/Metal map renderer; **requires an Expo Development Build**, not Expo Go).
- **Tile Provider**: **OpenFreeMap** (`https://tiles.openfreemap.org/styles/liberty`) serving OpenStreetMap vector tiles with no API key required.
- **Usage Policy & Attribution**:
  - OpenFreeMap is a free community-hosted service; for high-traffic municipal deployments, self-host OpenFreeMap tiles or point `EXPO_PUBLIC_MAP_STYLE_URL` to a dedicated MapLibre-compatible vector tile provider (such as Protomaps, MapTiler, or Stadia Maps).
  - Visible attribution (`Map data © OpenStreetMap contributors · Tiles by OpenFreeMap`) is rendered on the map screen in compliance with OpenStreetMap ODbL and OpenFreeMap guidelines.

---

## 9. Android vs. iOS Location Permission Differences

This application requests **foreground-only** location permission (`expo-location`) when the user centers the map or captures GPS coordinates for a blackspot report. Background location tracking is **not** requested or declared.

| Aspect | Android | iOS |
|---|---|---|
| **Declared Permissions** | `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` (no `ACCESS_BACKGROUND_LOCATION`) | `NSLocationWhenInUseUsageDescription` (no `NSLocationAlwaysAndWhenInUseUsageDescription`) |
| **User Prompt Options** | Approximate vs. Precise, "While using the app", "Only this time", or "Don't allow" | "Allow While Using App", "Allow Once", or "Don't Allow" |
| **Denied State Recovery** | Prompt re-check or link to App Info via `Linking.openSettings()` | Once denied, iOS does not re-prompt; user must enable it via `Linking.openSettings()` |

---

## 10. Running & Building (Android + Cloud iOS from Windows)

Because `@maplibre/maplibre-react-native` includes native Android/iOS code, use an **Expo Development Build** (`expo-dev-client`) instead of Expo Go.

### Run Locally on Android (Windows PowerShell)

```powershell
npx expo run:android
```

### Build Cloud Android APK & iOS Builds via EAS (Windows PowerShell)

```powershell
npm install -g eas-cli
eas login
eas build:configure

# Development builds with MapLibre native bindings
eas build --profile development --platform android
eas build --profile development --platform ios

# Production builds
eas build --profile production --platform android
eas build --profile production --platform ios
```

After installing the development build on your Android or iOS device, start the Metro bundler:

```powershell
npm start
```

---

## 11. Verification & Known Limitations

Run the automated checks locally:

```powershell
npm run typecheck
npm run lint
npm test
npm run verify-schema
```

### Known Limitations & Manual Device Checks Required

- **Live Firebase runtime testing** (sign-in, registration, Realtime Database live listeners, Storage photo uploads) requires your `.env` Firebase Web credentials and deployed rules.
- **On-device native map & GPS verification** (`@maplibre/maplibre-react-native`, `expo-location`, `expo-image-picker`) must be tested inside an Android Emulator / physical Android device (`npx expo run:android`) or iOS Simulator / physical iOS device via EAS Build.
- **iOS production signing** requires an Apple Developer account when building for physical iOS devices or TestFlight via EAS.
