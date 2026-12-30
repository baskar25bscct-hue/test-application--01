# Downloading the TransitMint Android APK

No pre-built `TransitMint.apk` is committed to Git (large `.apk` files are ignored via `.gitignore` to keep pushes fast).

## Generate & Download the APK (Expo EAS Cloud Build)

```powershell
cd transitmint-app
npm.cmd install
npm.cmd install -g eas-cli
eas login
npm.cmd run build:android:apk
```

When the build finishes, Expo prints a direct **download URL** for the `.apk` file (also available under your Expo dashboard → Builds).

## Attach to GitHub Release (`v1.0.0`)
1. Open `https://github.com/baskar25bscct-hue/test-application--01/releases/new`
2. Select tag **`v1.0.0`**
3. Paste the contents of [RELEASE_NOTES.md](../RELEASE_NOTES.md)
4. Drag and drop the downloaded `.apk` into **Attach binaries** and click **Publish release**

> **Note:** An older local template file `apk/SkillFlow.apk` (46.95 MB) exists on disk only and is **not** the TransitMint React Native APK.
