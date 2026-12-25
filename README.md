# ChronoDiscipline

ChronoDiscipline is a habit execution and learning tracker built for disciplined daily routines. It combines scheduled habits, a strict 15-minute completion window, learning check-ins, optional spaced repetition, holiday planning, streaks, and penalty tracking.

The project includes:

- a React + Vite web application,
- an Express API with JSON-file persistence,
- an offline browser/local-storage mode,
- and an Android application produced with Capacitor.

## Table of Contents

- [Key Features](#key-features)
- [Revision Policy](#revision-policy)
- [How the App Works](#how-the-app-works)
- [Project Structure](#project-structure)
- [Technology Stack](#technology-stack)
- [Requirements](#requirements)
- [Run the Web Application](#run-the-web-application)
- [Build the Web Application](#build-the-web-application)
- [Build the Android APK](#build-the-android-apk)
- [Installation Guides](#installation-guides)
- [Storage and Data](#storage-and-data)
- [Backend API](#backend-api)
- [Scheduling Rules](#scheduling-rules)
- [Development Notes](#development-notes)

## Key Features

### Time-locked habits

Each habit has a start time and end time. A check-in remains available only for the 15-minute window after the habit's end time. Before the window starts, the habit is locked or in progress. After the window expires without a check-in, it is marked **Not Complete** and can receive a penalty.

If a habit is created after its end time has passed, it is scheduled to start the next day instead of being counted as missed today.

Habit times are protected after the habit has been marked **Not Complete**; editing can change its name and revision setting, but not its time window.

### Optional spaced revision

Revision is optional for every habit. When creating or editing a habit, enable **Spaced revisions** to schedule review sessions after a completed check-in:

- Day +1
- Day +4
- Day +7

The checkbox is unchecked by default. Habits without revision enabled do not create revision tasks.

A revision can be completed only on its due date. Overdue pending revisions become missed and receive a penalty.

### Learning check-ins

A completed habit check-in records:

- the habit,
- the date and completion time,
- a short key concept,
- a serial-numbered list of session details,
- and optional scheduled revisions when revisions are enabled.

The Learn Log presents today's learning activity. The Revision Hub separates today's revisions, upcoming revisions, completed revisions, and missed revisions.

### Consistency calendar

The calendar shows date-specific completion percentages and the habits scheduled for a selected date. Dates use `DD-MM-YYYY` in the interface.

Selecting a day shows:

- completion percentage,
- completed habits,
- upcoming habits,
- missed habits,
- and whether the day is a holiday.

### Progress analytics

Progress includes:

- daily completion averages,
- weekly completion comparisons,
- monthly completion comparisons,
- expandable learning details grouped by habit,
- discipline streaks,
- and punishment/penalty totals.

### Holidays

Holidays must be scheduled at least 24 hours in advance and can be applied to the calendar. The first four holidays in a calendar month do not exceed quota. A later holiday is accepted but adds a penalty for exceeding the monthly quota.

### Penalties and streaks

The audit engine records one penalty per unique missed habit, overdue revision, or excess-holiday event. Deleting a habit removes its check-ins, revisions, and related missed-habit and missed-revision penalties.

The discipline streak counts consecutive fully completed eligible days. The punishment count summarizes active missed-habit and penalty records.

### Responsive web and Android experience

The interface includes desktop and mobile layouts, swipe navigation on supported mobile screens, animated transitions, and bottom-sheet-style dialogs.

The Android build is a standalone Capacitor application that uses local device storage and does not require the Express backend.

## Revision Policy

The `requiresRevision` property controls whether a habit participates in spaced repetition.

| Value | Behavior |
| --- | --- |
| `false` or omitted | No revisions are generated after check-in |
| `true` | Day +1, Day +4, and Day +7 revision records are generated after check-in |

The property is stored on the habit record. It defaults to `false` for all newly created habits and is also assigned to existing habit records loaded from older app data.

Changing this setting on an existing habit affects future check-ins. Existing revision records are not rewritten retroactively.

## How the App Works

1. Create a habit with a name, start time, end time, and optional revision setting.
2. The overview sorts habits by execution priority.
3. During the 15-minute post-end window, open the habit check-in dialog.
4. Enter the key concept and at least one accomplishment/detail point.
5. Save the check-in.
6. If revisions are enabled, review tasks are scheduled for Day +1, Day +4, and Day +7.
7. Review each due task in the Revision Hub on its exact due date.
8. Use the calendar, Learn Log, Progress, and Holidays views to inspect performance.

Date and scheduling calculations use the local date and time of the backend or the browser/device that owns the app state.

## Project Structure

```text
ChronoDiscipline/
├── backend/
│   ├── server.js       Express routes and request validation
│   ├── engine.js       Scheduling, auditing, and date rules
│   ├── store.js        JSON persistence and state migration
│   └── data/
│       └── db_v2.json  Backend state (private/local data)
├── frontend/
│   ├── src/
│   │   ├── App.jsx             Application state and tab coordination
│   │   ├── components/         UI tabs and dialogs
│   │   ├── services/api.js     Backend/local-storage operations
│   │   └── utils/chronoEngine.js
│   │                           Browser/Android scheduling engine
│   ├── android/                Capacitor Android project
│   ├── capacitor.config.json
│   └── vite.config.js
├── apkinstall.md
├── apk.md
└── README.md
```

## Technology Stack

| Area | Technology |
| --- | --- |
| Web UI | React 18 |
| Build tooling | Vite 6 |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion |
| Backend | Node.js, Express 4 |
| Backend storage | Local JSON file |
| Android wrapper | Capacitor 8 |
| Android storage | Browser local storage inside the WebView |

## Requirements

For web development:

- Node.js 20 LTS or newer
- npm

For Android builds:

- JDK 21
- Android SDK Platform 36
- Android SDK Platform Tools

Set `ANDROID_HOME` and `ANDROID_SDK_ROOT` to the Android SDK directory.

## Run the Web Application

The Express backend and Vite frontend run in separate terminals.

### 1. Start the backend

```powershell
Set-Location 'D:\ChronoDiscipline\backend'
npm install
npm run dev
```

The API listens on `http://localhost:5000` by default. Set a different port with:

```powershell
$env:PORT = '5000'
npm start
```

### 2. Start the frontend

```powershell
Set-Location 'D:\ChronoDiscipline\frontend'
npm install
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:8000`. The Vite configuration proxies `/api` requests to `http://localhost:5000`.

### Offline fallback

If the backend is unavailable, the web app falls back to browser local storage. Backend and browser data are separate, and local fallback data is stored under:

```text
chronodiscipline_os_v2
```

## Build the Web Application

```powershell
Set-Location 'D:\ChronoDiscipline\frontend'
npm run build
npm run preview
```

The optimized static bundle is written to `frontend/dist/`. Preview prints the local production URL.

## Build the Android APK

From the frontend directory:

```powershell
Set-Location 'D:\ChronoDiscipline\frontend'
npm run build
npx cap sync android

$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME

Set-Location '.\android'
.\gradlew.bat assembleDebug
```

The debug APK is generated at:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

If the Android platform is missing:

```powershell
npx cap add android
npx cap sync android
```

Backend-only changes are not included in the standalone APK. The APK uses on-device local storage instead of the Express API.

## Installation Guides

- [APK installation and rebuild instructions](./apkinstall.md)
- [Additional APK documentation](./apk.md)

## Storage and Data

### Backend JSON state

The backend creates its data file at:

```text
backend/data/db_v2.json
```

This file contains personal habit and learning data and is excluded from Git by `.gitignore`. Back it up privately before resetting or replacing the workspace.

Resetting the backend is destructive:

```text
POST /api/reset
```

### Browser and Android state

Browser and Android local state use the local-storage key:

```text
chronodiscipline_os_v2
```

Browser, backend, and Android state are independent. The Android app does not import or synchronize web/Express data.

## Backend API

The API base path is `/api`, and the complete local URL is `http://localhost:5000/api`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/state` | Read the audited application state |
| `POST` | `/api/habits` | Create a habit |
| `PUT` | `/api/habits/:id` | Edit a habit |
| `DELETE` | `/api/habits/:id` | Delete a habit and related records |
| `POST` | `/api/checkins` | Submit a timed check-in |
| `POST` | `/api/revisions/:id/complete` | Complete today's revision |
| `POST` | `/api/holidays` | Schedule a holiday |
| `POST` | `/api/audit` | Run an immediate missed-item audit |
| `POST` | `/api/reset` | Replace state with an empty state |

Create and edit habit payloads accept:

```json
{
  "name": "DSA",
  "startTime": "09:00",
  "endTime": "10:00",
  "requiresRevision": true
}
```

The backend has no authentication. Do not expose it directly to the public internet without adding authentication and appropriate security controls.

## Scheduling Rules

- Habit names are required.
- End time must be later than start time.
- Completion is valid only in the inclusive-start, exclusive-end 15-minute grace window after the habit ends.
- New habits created after their end time are scheduled from the next day.
- Check-ins require a key concept and at least one detail.
- Revisions are generated only for habits with `requiresRevision: true`.
- Revision completion is valid only when `dueDateStr` equals the local current date.
- Pending revisions become missed after their due date.
- Missed-habit, missed-revision, and monthly-holiday penalties are de-duplicated by key.
- Deleting a habit removes dependent check-ins, revisions, and revision penalties.

## Development Notes

- Keep backend and frontend scheduling rules consistent when changing date or window behavior.
- The frontend normalizes old habits to `requiresRevision: false` when loading local data.
- The backend normalizes old habits to `requiresRevision: false` when reading JSON data.
- Changing a habit's revision setting does not retroactively remove or create revision records.
- Run `npm run build` from `frontend/` after UI or local-state changes.
