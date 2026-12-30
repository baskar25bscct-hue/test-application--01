# Building & Testing the TransitMint Android APK

## Prerequisites
- Node.js `v20+` (detected: `v26.15.1`)
- Java JDK `17` (detected: `17.0.21.1`)
- Android Platform Tools / `adb` (detected: `1.0.41`)
- For local Gradle builds: Android SDK (`ANDROID_HOME`)
- For cloud APK builds (no local Android SDK required): Expo account + `eas-cli`

## Option 1: Cloud APK Build with EAS (Recommended)

```powershell
cd transitmint-app
npm.cmd install
npm.cmd install -g eas-cli
eas login
eas build --platform android --profile preview
```

Download the generated `.apk` from the build link in the terminal.

## Option 2: Local Android APK Build (Gradle)

Requires `ANDROID_HOME` set to your Android SDK folder.

```powershell
cd transitmint-app
npm.cmd install
npx.cmd expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

Output APK: `transitmint-app\android\app\build\outputs\apk\release\app-release.apk`

## Install & Test on Device or Emulator

```powershell
adb devices
adb install -r path\to\app-release.apk
adb shell am start -n com.transitmint.app/.MainActivity
```

### Smoke-Test Checklist
- [ ] Splash screen animates and advances to Onboarding
- [ ] Onboarding slides swipe cleanly and reach Login
- [ ] Admin demo login (`aarav@transitmint.app` / `Mint@2026`) shows `+ Add Unit`, Simulator, and Audit Log
- [ ] Regular user login (`priya@transitmint.app` / `User@2026`) enforces read-only unit & rule controls
- [ ] Add / Edit / Delete refrigerator updates KPIs immediately
- [ ] Unsafe temperature log shows live warning banner & Critical confirmation
- [ ] History filters, Trend Chart, PDF export, and Excel export work cleanly
