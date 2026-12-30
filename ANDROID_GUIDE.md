# FieldTest Companion — Android Deployment & Installation Guide

**Problem Statement ID:** 26231  
**Title:** Digital Companion for Field Drug Testing  
**Organization:** Narcotics Control Bureau (NCB) | Ministry of Home Affairs, Govt. of India  
**Android Package ID:** `in.gov.ncb.fieldtest`

---

## Two Ways to Run on Android

You have two ready-to-use distribution options:

| Method | Setup Time | Requirement | Best For |
|---|---|---|---|
| **Method 1: Instant PWA Install** | ~10 seconds | Any Android phone on the same Wi-Fi | Instant field evaluation, live phone testing, demos |
| **Method 2: Native Android APK** | ~2 minutes | Android Studio on PC | Compiling a standalone `.apk` / `.aab` |

---

## Method 1: Instant Install on Any Android Phone (PWA)

Because **FieldTest Companion** includes a Web App Manifest (`public/manifest.webmanifest`) and high-resolution launcher icons, you can install it directly onto an Android smartphone without USB debugging.

### Steps
1. **Start both servers on your PC:**
   ```bash
   # Terminal 1 — Central SQLite Database API (port 3001)
   node server/index.cjs

   # Terminal 2 — Frontend dev server accessible on LAN (port 5173)
   npm run dev -- --host --port 5173
   ```
2. **Connect your Android phone** to the same Wi-Fi network as the PC.
3. Open **Google Chrome** (or Edge/Brave) on your Android phone.
4. Enter your PC's local IP address (check with `ipconfig` on Windows or `ifconfig`/`ip addr` on macOS/Linux):
   ```text
   http://<YOUR-PC-IP>:5173/
   ```
5. **Install as App:**
   - Chrome will display an **"Add FieldTest Companion to Home screen"** prompt, or tap the menu (**⋮**) → **"Install app"** / **"Add to Home Screen"**.
6. **Open the App:**
   - It launches in **standalone fullscreen mode** with the NCB Shield launcher icon.
   - Tap **Allow** when prompted for **Camera** and **Location (GPS)** permissions.

---

## Method 2: Build Native Android APK via Android Studio

The native Android project is generated in the [`android/`](./android) directory using Capacitor 8.

### Project Details
- **Package Name:** `in.gov.ncb.fieldtest`
- **Application Label:** `FieldTest Companion`
- **Pre-configured Permissions in `android/app/src/main/AndroidManifest.xml`:**
  - `android.permission.CAMERA` (for reagent test card capture)
  - `android.permission.ACCESS_FINE_LOCATION` (for high-precision GPS tagging)
  - `android.permission.ACCESS_COARSE_LOCATION`
  - `android.permission.INTERNET` (for central database sync)
  - `android:usesCleartextTraffic="true"` (for local development server API communication)

### Steps to Build the APK
1. Install dependencies and sync the web bundle into the native Android project:
   ```bash
   npm install --legacy-peer-deps
   npm run cap:build
   ```
2. Open **Android Studio**.
3. Click **Open** and select the `android/` folder inside this repository.
4. Wait for the initial Gradle sync to finish.
   - If you hit a `SocketTimeoutException` while downloading Gradle, `android/gradle/wrapper/gradle-wrapper.properties` is already configured with `gradle-8.14.3-bin.zip` and `networkTimeout=120000`.
5. Build the APK via **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
6. Find the compiled APK at:
   ```text
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
7. Transfer `app-debug.apk` to your Android phone (or click **Run ▶** with USB Debugging enabled).

---

## Useful CLI Commands

```bash
# Rebuild TypeScript + Vite bundle and sync into android/
npm run cap:build

# Sync built web assets into android/ without rebuilding
npm run cap:sync

# Open the native Android project in Android Studio
npm run cap:open
```

---

## Connecting the Phone to Your Local Database Server

When running on an Android phone over the same Wi-Fi network as your PC:

- **Frontend URL:** `http://<YOUR-PC-IP>:5173/`
- **Backend API URL:** `http://<YOUR-PC-IP>:3001/api`
- **Default Demo Accounts (prototype only):**
  - **Administrator:** `admin@ncb.gov.in` / `admin123`
  - **Officer Rajesh Verma:** `r.verma@ncb.gov.in` / `officer123`
  - **Officer Ananya Nair:** `a.nair@ncb.gov.in` / `officer123`
  - **Officer Subhash Sengupta:** `s.sengupta@ncb.gov.in` / `officer123`

> **Note:** Remember to replace the default demo credentials and enable HTTPS / proper authentication before any real-world deployment.
