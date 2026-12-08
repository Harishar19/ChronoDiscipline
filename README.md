# ChronoDiscipline

ChronoDiscipline is a habit-tracking and spaced-repetition app. The web version uses a React/Vite frontend and an Express backend. The Android app packages the frontend with Capacitor and stores its data locally on the device.

## Features

- **Time-locked habits:** Complete a habit during the 15-minute window after its scheduled end. If a new habit is created after its end time has passed, it starts the next day and is not counted as missed today.
- **Habit history:** Completing a habit records a concept and session details. Deleting a habit also removes its related check-ins, revisions, and penalties.
- **Revision Hub:** Completing a check-in schedules revisions for Day +1, Day +4, and Day +7. A revision can be completed only on its due date.
- **Consistency Calendar:** Shows date-specific completion rates and the habits scheduled for the selected date. Dates are displayed as `DD-MM-YYYY`.
- **Learn Log:** Shows check-ins and learning details for the current day.
- **Progress:** Compares daily, weekly, and monthly completion and provides expandable weekly and monthly learning details grouped by habit.
- **Holidays:** Supports holidays scheduled at least 24 hours ahead. The first four holidays in a month are within quota; additional holidays incur a penalty.
- **Offline Android app:** The APK uses local storage on the phone and does not require the Express backend.

Date and habit scheduling calculations use the local date and time of the backend or device performing them.

## Technology

- React 18, Vite 6, Tailwind CSS, and Framer Motion
- Node.js and Express 4 backend
- Capacitor 8 Android wrapper
- JSON file persistence for the backend; browser/device local storage for fallback and Android use

## Requirements

For the website:

- Node.js (Node 20 LTS recommended) and npm

For Android builds, also install:

- JDK 21
- Android SDK Platform 36 and Android SDK Platform-Tools

## Run the website locally

Start the backend in one PowerShell terminal:

```powershell
Set-Location 'D:\habit\backend'
npm install
npm run dev
```

The backend listens on `http://localhost:5000` by default. `npm start` can be used instead of `npm run dev`; the development command restarts the server when backend files change. The port can be changed with the `PORT` environment variable.

Start the frontend in a second terminal:

```powershell
Set-Location 'D:\habit\frontend'
npm install
npm run dev
```

Open `http://localhost:8000`. Vite proxies `/api` requests to `http://localhost:5000`.

If the backend is unavailable, the website falls back to browser local storage. Browser-local data and backend data are separate.

## Backend data

When the backend first runs, it creates and stores data in:

```text
backend/data/db_v2.json
```

This file may contain personal habit and learning data. It is intentionally excluded from Git by the root `.gitignore`. Keep a private backup if you need to preserve backend data.

The browser and Android local-storage state uses the key `chronodiscipline_os_v2`. The Android app starts with its own local state; it does not import the website's data or sync with the backend.

## Build the web frontend

```powershell
Set-Location 'D:\habit\frontend'
npm run build
npm run preview
```

Vite prints the preview URL when the server starts.

## Build the Android debug APK

Build and synchronize the web assets, then assemble the Android project:

```powershell
Set-Location 'D:\habit\frontend'
npm run build
npx cap sync android
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
Set-Location '.\android'
.\gradlew.bat assembleDebug
```

The APK is created at:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

If the Android platform has not been added to the project, run `npx cap add android` once before `npx cap sync android`. See [apkinstall.md](./apkinstall.md) for phone installation steps and rebuilding instructions.

The standalone APK intentionally uses on-device storage instead of the Express API. Backend-only changes are not included in the APK.

## API

The local API base URL is `http://localhost:5000/api`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health and version |
| `GET` | `/api/state` | Read persisted app state and run the audit |
| `POST` | `/api/habits` | Create a habit |
| `PUT` | `/api/habits/:id` | Edit a habit and update its name in related records |
| `DELETE` | `/api/habits/:id` | Delete a habit and its related records and penalties |
| `POST` | `/api/checkins` | Save a check-in and create +1/+4/+7 revisions |
| `POST` | `/api/revisions/:id/complete` | Complete a revision due today |
| `POST` | `/api/holidays` | Schedule a holiday |
| `POST` | `/api/audit` | Audit expired habits and overdue revisions |
| `POST` | `/api/reset` | Reset backend state to an empty state (**deletes stored data**) |

The backend has no authentication and enables CORS for development. Do not expose it directly to the public internet without adding appropriate authentication and security controls.

## GitHub

The workspace includes a `.gitignore` that excludes generated builds, dependencies, logs, local Android SDK settings, and the backend data file. Follow [github.md](./github.md) for instructions to publish the project to the `Harishar19/ChronoDiscipline` GitHub repository.
