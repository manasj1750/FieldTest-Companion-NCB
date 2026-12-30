# FieldTest Companion
### Digital Evidence Support for Presumptive Field Drug Testing
**Organization:** Ministry of Home Affairs, Government of India  
**Department:** Narcotics Control Bureau (NCB)  
**Problem Statement ID:** 26231  
**Category:** Software | **Theme:** MedTech / BioTech / HealthTech  
**Android Package ID:** `in.gov.ncb.fieldtest`

---

## Overview

**FieldTest Companion** is a mobile-first web/PWA and Capacitor Android prototype designed to work alongside colorimetric field drug-testing kits. It provides:

1. **Camera Image Capture & In-Frame Guidance** — Dual HUD reticle ensuring both the test reaction well and a reference calibration card are captured in the same frame, with demo presets when camera access is unavailable.
2. **Digital Image Colorimetry (DIC) Calibration** — Von Kries white-patch chromatic adaptation (D65 target), sRGB → HSV conversion (Smith's Hexcone model), ITU-R BT.709 luminance bounds, and a discrete 2D Laplacian focus quality gate.
3. **Presumptive Classification** — Configurable bounded hue-interval classifier outputting `POSITIVE`, `NEGATIVE`, or `INCONCLUSIVE` with prototype confidence scores.
4. **Tamper-Evident Cryptography** — Browser Web Crypto SHA-256 binary image hashing, canonical JSON record hashing, and local ECDSA (NIST P-256) digital signatures with interactive tamper detection.
5. **Central SQLite 3 Database & Officer Auth** — Express REST API backed by a relational SQLite 3 database (`node:sqlite`, WAL mode, foreign keys) storing officer accounts, field test records, and an immutable audit ledger.
6. **Central Admin Panel** — Interactive GPS incident map, master evidence ledger with photo zoom, officer operations monitor, CFSL lab dispatch workflow, CSV export, and a live **SQL Database Explorer**.
7. **Android & PWA Support** — Ready to install as a standalone Android PWA or compile into a native `.apk` via Capacitor 8 and Android Studio.
8. **Statutory Presumptive Notice** — Clearly marks every output as a presumptive field-test result requiring mandatory laboratory confirmatory testing (GC-MS / HPLC).

---

## Quick Start

### Prerequisites
- Node.js (v22.5+ / v24 recommended for built-in `node:sqlite`)
- Modern web browser (Chrome, Edge, Safari, Firefox)
- *(Optional)* Android Studio to build the native `.apk`

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Start the Central SQLite Database Server
```bash
node server/index.cjs
```
> *Runs on `http://localhost:3001` backed by `data/fieldtest.db` (auto-migrated/seeded from `data/fieldtest_db.json`).*

### 3. Start the Frontend Application
```bash
npm run dev -- --host --port 5173
```
> *Open **`http://localhost:5173/`** in your browser.*

### 4. Run or Build for Android
See [`ANDROID_GUIDE.md`](./ANDROID_GUIDE.md) for full details:
- **Instant Phone Install (PWA):** Open `http://<YOUR-PC-IP>:5173/` in Chrome on an Android phone and tap **"Install app"**.
- **Native Android APK:** Run `npm run cap:build`, open the `android/` folder in **Android Studio**, and select **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## Default Demo Accounts (Prototype Only)

| Role | Officer Name | Official Email | Password | Assigned Unit / Station |
|---|---|---|---|---|
| **Headquarters Administrator** | Supt. S. K. Mehta | `admin@ncb.gov.in` | `admin123` | NCB HQ, Lodhi Road, New Delhi |
| **Field Officer (Delhi)** | Insp. Rajesh Verma | `r.verma@ncb.gov.in` | `officer123` | Delhi Zonal Unit (Field Interdiction) |
| **Field Officer (Mumbai)** | Sub-Insp. Ananya Nair | `a.nair@ncb.gov.in` | `officer123` | Mumbai Zonal Unit (Maritime Cargo) |
| **Field Officer (Kolkata)** | Officer Subhash Sengupta | `s.sengupta@ncb.gov.in` | `officer123` | Kolkata Zonal Unit (Port Surveillance) |

*You can also click **"Register New Officer"** inside the app to create a new demo account.*

---

## Project Structure

```text
FieldTest-Companion-NCB/
├── android/                        # Capacitor 8 native Android Studio project (in.gov.ncb.fieldtest)
│   └── app/src/main/               # AndroidManifest.xml (Camera, GPS, Internet permissions), icons, Java entry
├── server/
│   ├── index.cjs                   # Express REST API server (port 3001)
│   ├── sqliteDb.cjs                # SQLite 3 relational DB layer (users, test_records, audit_ledger)
│   ├── db.cjs                      # Legacy JSON database helper
│   └── seedData.cjs                # Sample calibrated records & officer profiles
├── data/
│   ├── fieldtest.db                # SQLite 3 database file (WAL mode, FK constraints)
│   └── fieldtest_db.json           # Seed/backup JSON dataset for auto-migration
├── public/
│   ├── test-cards/                 # 5 calibrated PNG test cards for web demo mode
│   ├── manifest.webmanifest        # PWA manifest for standalone Android installation
│   ├── icon-192.png                # Launcher icon (192x192)
│   └── icon-512.png                # Launcher icon (512x512)
├── test-cards/                     # Standalone calibrated PNG test cards
├── scripts/
│   ├── generate_sample_cards.cjs   # Pure Node PNG test card generator
│   └── generate_app_icons.cjs      # Pure Node app icon generator
├── src/
│   ├── types/                      # TypeScript schemas (TestRecord, Auth, Admin)
│   ├── services/
│   │   ├── crypto/                 # Web Crypto SHA-256 and ECDSA P-256 signer/verifier
│   │   ├── image-processing/       # ROI sampling, D65 Von Kries calibration, Laplacian sharpness
│   │   ├── classification/         # Hue-band threshold engine & statutory disclaimers
│   │   ├── camera/                 # WebRTC camera manager & demo presets
│   │   ├── gps/                    # Geolocation API with accuracy & fallback
│   │   ├── api/                    # REST API client & configurable remote endpoint
│   │   └── export/                 # JSON download & A4 report print trigger
│   ├── components/
│   │   ├── common/                 # Header, Navigation, StatusBadge, HashDisplay, Disclaimer
│   │   ├── auth/                   # Officer Login/Register modal & OfficerBadge
│   │   ├── dashboard/              # KPI cards, chart, system integrity panel
│   │   ├── new-test/               # 5-step wizard (Info → Capture → Calibration → Result → Seal)
│   │   ├── test-log/               # Searchable table & forensic detail modal
│   │   ├── verification/           # Hash recalculation & interactive tamper simulation
│   │   ├── report/                 # Printable A4 government record layout
│   │   ├── admin/                  # Admin Panel (Ledger, GPS Map, Officers, CFSL Dispatch, SQL Explorer)
│   │   └── settings/               # Operator profile, thresholds, production roadmap
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── ANDROID_GUIDE.md                # PWA & Android Studio APK build guide
├── capacitor.config.ts             # Capacitor 8 configuration
├── package.json
├── tailwind.config.js
├── vite.config.ts                  # Vite bundler & /api reverse proxy to port 3001
└── tsconfig.json
```

---

## Included Calibrated Test Cards

Located in `test-cards/` and `public/test-cards/`:
1. `1_Positive_Substance_A_CobaltBlue.png` — Presumptive Positive for Substance A (Cobalt Blue, Hue ~214°).
2. `2_Positive_Substance_B_MarquisViolet.png` — Presumptive Positive for Substance B (Deep Violet, Hue ~288°).
3. `3_Negative_Control_SolventBaseline.png` — Presumptive Negative Control (Clear solvent baseline, Sat ~11%).
4. `4_Inconclusive_Murky_Precipitate.png` — Inconclusive sample (Turbid precipitate, Hue ~32°).
5. `5_Poor_Lighting_Underexposed.png` — Low-light sample (triggers `Calibration Quality: POOR` warning).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS, Lucide Icons, Recharts
- **Mobile:** Capacitor 8 (Native Android), Progressive Web App (PWA)
- **Backend & Database:** Node.js, Express 5, SQLite 3 (`node:sqlite`, WAL mode)
- **Computer Vision:** HTML5 Canvas API, Von Kries D65 Normalization, sRGB → HSV, Laplacian Focus Measure
- **Cryptography:** Web Crypto API (SHA-256 hashing, ECDSA NIST P-256 signatures)

---

## Statutory Legal & Scientific Disclaimer

> **IMPORTANT FORENSIC NOTICE:** This software prototype provides presumptive field-test screening indications and supporting tamper-evident digital records. It does **NOT** constitute definitive chemical identification and does **NOT** replace mandatory laboratory confirmatory testing (GC-MS / HPLC) at accredited forensic science laboratories. All demo accounts, local signatures, and sample records are strictly for prototype demonstration.
