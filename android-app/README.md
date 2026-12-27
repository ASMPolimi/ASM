# ASM Polimi — Android App (Capacitor)

Hybrid Android application wrapping the public ASM Polimi website (`asmpolimi.it`) with native Android capabilities:

- **Offline-bundled public site** synced from the repo root via `scripts/sync_web.py` (admin panels excluded).
- **App-only bottom navigation bar** (`Home`, `Halal`, `Events`, `Jumu'ah`, `More`) supporting `EN`/`IT`.
- **Native Halal Barcode Scanner** via ML Kit (`@capacitor-mlkit/barcode-scanning`) with automatic fallback to `html5-qrcode`, plus camera/photo picker for visual ingredient scanning.
- **Prayer Time & Jumu'ah Local Notifications** for Milan (Aladhan method 2) with customizable per-prayer toggles, 0/5/10/15 min pre-prayer offset, and Friday Jumu'ah reminder.
- **Study Mode Native Support**: Keep screen awake while a focus/break session is running, plus local background notification when the timer completes.
- **Cloudflare Turnstile**: Served on `https://app.asmpolimi.it` inside Capacitor WebView.

---

## One-time Manual Setup

1. **Cloudflare Turnstile Allowlist**
   - Open your Cloudflare Dashboard → Turnstile → select your ASM Polimi widget.
   - Add **`app.asmpolimi.it`** to **Hostname Management / Allowed Domains** so Event Registration, Membership Registration, and Ask an Imam forms verify cleanly inside the Android app.
2. **Play Store / Signed Release Secrets (Optional for initial testing)**
   - Generate an upload keystore:
     ```bash
     keytool -genkey -v -keystore asm-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias asm-upload
     ```
   - Base64-encode the `.jks` file and add these GitHub repository secrets:
     - `ANDROID_KEYSTORE_BASE64`
     - `ANDROID_KEYSTORE_PASSWORD`
     - `ANDROID_KEY_ALIAS`
     - `ANDROID_KEY_PASSWORD`
   - Without these secrets, the GitHub Actions workflow still builds a **debug `.apk`** (ready to install & test on any Android phone) and an **unsigned release `.aab`**.

---

## Build Options

### Option A: Cloud Build with GitHub Actions (recommended, zero local setup)
1. Push to `main` (or trigger **Build Android App** manually under the GitHub **Actions** tab).
2. Download the built artifacts (`asm-polimi-debug-apk` and `asm-polimi-release-aab`) from the workflow run.

### Option B: Local Build (requires Node.js 20+, JDK 21, Android Studio)
```bash
cd android-app
npm install
python scripts/sync_web.py
npx cap add android        # first time only
npx cap sync android
python scripts/configure_android.py
npx cap open android
```

---

## Refreshing Web Assets After Website Changes

Whenever you update templates or run `python build_static.py` in the repo root:
```bash
cd android-app
npm run build:prepare
```
(Or simply push changes — the GitHub Actions workflow runs this automatically.)
