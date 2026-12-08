# Build and install the ChronoDiscipline Android APK

The Android app packages the React/Vite website with Capacitor. The Android project is in `frontend/android`, and the web assets are copied from `frontend/dist`.

## Requirements

- Node.js and npm
- JDK 21
- Android SDK with **Android SDK Platform 36** and **Android SDK Platform-Tools**

Install the Android SDK using Android Studio's SDK Manager if it is not already installed. If the SDK is installed in the standard Windows location, set the SDK variables in PowerShell before building:

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path += ";$env:ANDROID_HOME\platform-tools"
```

## Build a debug APK

From PowerShell:

```powershell
cd D:\habit\frontend
npm run build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

The installable debug APK is written to:

```text
D:\habit\frontend\android\app\build\outputs\apk\debug\app-debug.apk
```

The first Gradle build may take longer while it downloads Gradle and Android dependencies.

## Install on a connected Android phone

Enable **Developer options** and **USB debugging** on the phone, connect it to the computer, approve the USB debugging prompt, then run:

```powershell
adb devices
adb install -r D:\habit\frontend\android\app\build\outputs\apk\debug\app-debug.apk
```

Alternatively, copy `app-debug.apk` to the phone, open it there, and allow installation from that file source if Android prompts you.

## App data and backend

The app uses the frontend's local-storage fallback when it cannot reach the `/api` backend, so it can be used on one phone without deploying the backend. Data saved in the website browser is separate and is not automatically transferred into the installed app. To share data across devices, deploy and configure a reachable backend.

This debug APK is intended for personal testing and sideloading. A Play Store release requires a signed release build.
