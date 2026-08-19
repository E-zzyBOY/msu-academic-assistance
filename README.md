# Web-Based... → Mobile Academic Assistance & Tutor Reservation App

A mobile (Expo/React Native) rebuild of the MSU Academic Assistance and Tutor Reservation System, with GIS point mapping for booking locations.

```
/mobile-app   Expo + TypeScript + React Navigation
/server       Express + TypeScript + Sequelize (SQLite for local dev, PostgreSQL for real use)
```

## Prerequisites

- Node.js (already installed, v24+)
- Expo Go app on your phone, or an Android/iOS emulator, for running `/mobile-app`
- Nothing else — local dev runs on SQLite (a plain file, zero setup). PostgreSQL 18 is also installed and running (`postgresql-x64-18` service, `psql` at `C:\Program Files\PostgreSQL\18\bin`) for when you want a real, persistent, multi-user database.

## 1. Database setup

**Default: SQLite, zero setup.** `server/.env.example` already has `DB_DIALECT=sqlite`. Just:

```sh
cd server
cp .env.example .env      # only need to set JWT_SECRET
npm install
npm run migrate           # creates server/data/dev.sqlite with all tables
npm run seed               # creates an admin user (admin@msu.edu.ph / ChangeMe123!) + starter subjects
npm run dev                 # starts the API on http://localhost:4000
```

**Switching to PostgreSQL later:** in `server/.env`, set `DB_DIALECT=postgres` and fill in `DB_HOST`/`DB_NAME`/`DB_USER`/`DB_PASSWORD`, then create the database once:
```sh
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE msu_academic_assistance;"
```
and re-run `npm run migrate` / `npm run seed`. The SQLite file is gitignored and disposable — delete `server/data/dev.sqlite` any time to start fresh (then re-run migrate/seed).

Change the seeded admin password after first login — there's no "change password" endpoint yet, so update it directly in the DB or add one before using this outside local dev.

## 2. Run the backend

```sh
cd server
npm run dev
```

Visit `http://localhost:4000/health` to confirm it's up.

## 3. Run the mobile app

```sh
cd mobile-app
npm install
npx expo start
```

The app's API base URL is set in `mobile-app/app.json` under `expo.extra.apiUrl`:
- **Android emulator**: `http://10.0.2.2:4000/api` (default — 10.0.2.2 is the emulator's alias for your machine's localhost)
- **iOS simulator**: `http://localhost:4000/api`
- **Physical device (Expo Go)**: your machine's LAN IP, e.g. `http://192.168.1.23:4000/api` — the phone and computer must be on the same Wi-Fi

## 4. Push notifications (Firebase Cloud Messaging)

Push is scaffolded but disabled until you supply real Firebase credentials:

1. Create a Firebase project at https://console.firebase.google.com
2. Add an Android app (and iOS app if needed) to the project
3. **Server side**: Project Settings → Service Accounts → Generate new private key → save as `server/src/config/service-account.json` (gitignored). Point `FIREBASE_SERVICE_ACCOUNT_PATH` in `server/.env` at it.
4. **Mobile side**: create an EAS project (`npx eas init`) so `expo-notifications` can mint push tokens, and add the resulting `projectId` under `expo.extra.eas.projectId` in `mobile-app/app.json`.

Until these are configured, bookings still log an in-app `Notification` row (visible on the Profile tab) — only the push delivery is skipped.

## 5. Test accounts

After seeding: `admin@msu.edu.ph` / `ChangeMe123!` (role: admin). Register your own student/tutor accounts from the app — tutors start in `pending` status and need an admin to approve them (Admin → Users → "Approve tutor") before students can book them.

The current `server/data/dev.sqlite` already has a full flow run through it end-to-end (via the API, not the app) so there's real data to look at immediately: `tutor2@msu.edu.ph` / `password123` (approved tutor, Mathematics, Monday 09:00–10:00 availability) and `student1@msu.edu.ph` / `password123` (has one approved booking with that tutor, with a location pin set).

## 6. Preview the UI with no backend at all

The Login screen has a dev-only row of buttons ("Student UI" / "Tutor UI" / "Admin UI", only visible when running via `expo start`, not in production builds) that logs you straight into that role's tabs with a fake in-memory user — no server, no database, no network call needed to authenticate. Screens that fetch lists (bookings, tutors, etc.) will just show their empty states if nothing is running, which is fine for checking layout/navigation/styling.

## Notes on scope

- The GIS map is point-visualization only (manually entered coordinates per booking request) — no routing, distance calculation, or live location tracking, matching the project's documented scope.
- SMS gateway integration was intentionally left out of this build.
