# Shawish mobile app

Complete frontend for Shawish Group — an education agency that places international students in universities across Türkiye and Northern Cyprus. One Expo Router application with three role experiences: student, staff (counsellor) and administrator.

## Run

```bash
pnpm install
npx expo run:ios          # development build (keyboard-controller + MMKV are native)
npx expo run:android
```

The app needs a development build, not Expo Go: `react-native-keyboard-controller` and `react-native-mmkv` ship native code.

Changing `assets/images/icon.png` (or anything in `app.json`) does **not** reach an existing native build: `expo run:ios` skips prebuild when `ios/` exists. Run `npx expo prebuild --platform ios --clean` (or copy into `ios/Shawish/Images.xcassets/AppIcon.appiconset/`) before rebuilding, and uninstall the app from the simulator so SpringBoard drops its icon cache.

### Build speed

`ios/Podfile.properties.json` sets `apple.ccacheEnabled`, so clang compiles run through ccache (`ccache -s` shows the hit rate) and a clean rebuild of the native graph takes minutes instead of the initial ~45. Keep `ios/` and the Xcode DerivedData — `expo run:ios` is then incremental. Only use `expo prebuild --clean` when native config changes; it regenerates the project and forces a full pod compile.

Static checks:

```bash
npx tsc --noEmit
npx expo export --platform ios   # verifies the JS bundle graph
```

## Stack

| Concern | Choice |
| --- | --- |
| Runtime | Expo SDK 58 (React Native 0.88, New Architecture), pnpm |
| Routing | Expo Router 58, typed routes, role-scoped route trees |
| Server state | TanStack Query over a typed repository (`src/data/repository.ts`) |
| Client state | Zustand + MMKV persistence (`src/data/store.ts`) |
| Forms | React Hook Form + Zod |
| Keyboard | `react-native-keyboard-controller` (`KeyboardAwareScrollView`, `KeyboardStickyView`) |
| Lists | FlashList v2 |
| i18n | i18next + react-i18next, English + Arabic with runtime direction switching |
| Type | Cairo (bundled via `@expo-google-fonts/cairo`) |
| Images | `expo-image` / RN Image, brand assets extracted from shawish.ltd |

## Architecture

```
src/
  app/                 routes only (file-based, typed)
  components/ui/       design system primitives (text, button, form, sheet, charts…)
  components/domain/   application, student, document, task, pipeline surfaces
  data/                types → repository → queries/mutations → zustand stores
  domain/types.ts      typed domain model
  i18n/                en + ar dictionaries, locale hook
  theme/               colour, spacing, radius, type scale tokens
```

Data flow: screens call hooks in `src/data/queries.ts`; hooks call `repository`; the repository reads and writes the Zustand database store. Every mutation writes through `src/data/store.ts`, then invalidates the affected query families, so a status change made by staff is visible in the student and admin views immediately. Swapping `repository` for an HTTP client later keeps the same contracts.

There is no backend. Authentication is simulated: `/sign-in` accepts any seeded account email with an 8+ character password, `/sign-up` creates a student record in local storage, and `/demo` enters as one of three seeded identities. Role checks in the UI are interface-level only — they are not authorisation.

## Design

Dark-only. Warm gold `#E79833` from the Shawish wordmark on near-black `#0A0D13`, layered navy-grey surfaces, hairline borders, one Cairo type scale, status colour reserved for application and document state. Tokens live in `src/theme/tokens.ts`; nothing is hardcoded in screens beyond layout composition.

## Content provenance

Universities, published starting tuition, program counts and the service list come from shawish.ltd (catalog page, about page, application form). Anything the agency does not publish — per-program fees, admission guarantees, scholarship rules, visa outcomes — is either omitted or presented as "confirmed by your advisor". Workflow statuses are seeded examples and are editable by an administrator in Manage → Application statuses.

## What is real vs seeded

- Real: navigation, filters, search, forms and validation, document picking (Files / Photos / Camera), upload state, status transitions, notes, tasks, message sending, appointment requests, role permissions that actually gate screens, agency configuration, audit log, i18n and RTL.
- Seeded: the dataset itself (`src/data/seed.ts`), including students, applications, documents, messages and staff.
- Not present: server calls, push notifications, payments.

`Settings → Reset demo data` restores the seed.

## Screens

Student: home, university discovery (`/student/universities`), saved (`/saved`), comparison (`/compare`), applications, application wizard (`/application/new`), application detail, documents, document detail, messages, chat, tasks, calendar, notifications, help, settings, onboarding.

Staff: dashboard, students directory, pipeline, tasks, messages, student profile (overview / applications / documents / notes / tasks), document review, application detail, chat, calendar.

Admin: overview, agency pipeline, people (staff + students), reports, manage hub, university catalog, programs, document requirements, application statuses, roles and permissions, agency settings, audit log.
