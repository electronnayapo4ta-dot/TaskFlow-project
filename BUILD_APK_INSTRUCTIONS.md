# Build APK for Android

This guide explains how to build an Android APK from the TaskFlow Expo project.

---

## Prerequisites

1. **Node.js** (v18 or later) installed on your local machine
2. **Expo CLI** installed globally:
   ```bash
   npm install -g expo-cli
   ```
3. **EAS CLI** installed globally:
   ```bash
   npm install -g eas-cli
   ```
4. **Expo account** — sign up at https://expo.dev if you don't have one
5. **Java JDK 17** (only needed if building locally)
6. **Android SDK** (only needed if building locally)

---

## Option 1: Build APK Using EAS (Recommended — No Local Android SDK Needed)

EAS Build runs in the cloud, so you don't need Android Studio or the Android SDK on your machine.

### Step 1: Log in to Expo

```bash
eas login
```

### Step 2: Configure EAS Build

Run the following in the project root:

```bash
eas build:configure
```

This creates an `eas.json` file. Update it to produce an APK (instead of the default AAB):

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      },
      "distribution": "internal"
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### Step 3: Start the Build

For a preview/testing APK:

```bash
eas build --platform android --profile preview
```

For a production APK:

```bash
eas build --platform android --profile production
```

### Step 4: Download the APK

Once the build completes, EAS provides a download link in the terminal and on your Expo dashboard at https://expo.dev. Download the `.apk` file and transfer it to your Android device.

---

## Option 2: Build APK Locally (Requires Android SDK)

### Step 1: Install Dependencies

Make sure you have:
- Android SDK (via Android Studio or standalone)
- Java JDK 17
- `ANDROID_HOME` environment variable set

### Step 2: Prebuild the Native Project

```bash
npx expo prebuild --platform android
```

This generates the `android/` directory with native project files.

### Step 3: Build the APK

Navigate into the android folder and run:

```bash
cd android
./gradlew assembleRelease
```

The APK will be generated at:

```
android/app/build/outputs/apk/release/app-release.apk
```

### Step 4: Install on Device

Transfer the APK to your phone and install it, or use:

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## Option 3: Quick Development Build with Expo Dev Client

If you just want to test on a physical device without a full release build:

```bash
eas build --platform android --profile development
```

This produces an APK with the Expo dev client built in, allowing hot reload during development.

---

## Signing the APK

- **EAS Build** handles signing automatically. It generates a keystore for you on the first build. You can manage keystores at https://expo.dev under your project's credentials.
- **Local builds** require you to configure signing in `android/app/build.gradle`. See the official guide: https://developer.android.com/studio/publish/app-signing

---

## Important Notes

- The `app.json` already has `"package": "com.myapp"` configured under `android`. Change this to your own unique package name (e.g., `"com.yourname.taskflow"`) before building.
- EAS Build requires a paid Expo account for priority builds, but free accounts can queue builds (they just take longer).
- AAB (Android App Bundle) is required for Google Play Store uploads. Change `"buildType": "apk"` to `"buildType": "app-bundle"` in `eas.json` if submitting to the Play Store.
- Always test the APK on a real device before distributing.

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `eas: command not found` | Run `npm install -g eas-cli` |
| Build fails with Java errors | Ensure JDK 17 is installed and `JAVA_HOME` is set |
| APK crashes on launch | Check `adb logcat` for errors; ensure all native dependencies are compatible |
| Keystore issues | Run `eas credentials` to manage or reset your Android keystore |
| Large APK size | Add ProGuard rules in `android/app/proguard-rules.pro` to shrink the build |
