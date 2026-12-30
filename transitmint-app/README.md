# TransitMint (React Native + Expo + TypeScript — Android)

## Setup

```powershell
cd transitmint-app
npm.cmd install
```

> Use `npm.cmd` / `npx.cmd` in Windows PowerShell if script execution policy blocks `npm.ps1`.

## Run on Android

1. Start an Android Emulator in Android Studio **or** connect an Android device with USB debugging enabled (`adb devices`).
2. Start Expo and launch Android:

```powershell
npm.cmd run android
```

Or start the dev server and press `a`:

```powershell
npm.cmd start
```

## Type Check

```powershell
npx.cmd tsc --noEmit
```

## Tech Stack
- **React Native** `0.88.2`
- **Expo SDK** `~58.1.5`
- **React** `19.3.0`
- **TypeScript** `~6.0.3` (strict mode)
- **Android package:** `com.transitmint.app`
