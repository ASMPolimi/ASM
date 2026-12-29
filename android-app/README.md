# ASM Polimi — Android App (Capacitor 7)

Hybrid Android application wrapping the public ASM Polimi website (`asmpolimi.it`) inside a persistent 4-tab native shell (`ASMShell`) with offline API caching, native notifications, ML Kit barcode scanning, and 8 customizable Home Screen widgets.

---

## Project Structure

```text
android-app/
├── config/
│   ├── routes.json              # Single source of truth for pages, tabs, titles (EN/IT), & App Link prefixes
│   └── widgets.json             # Single source of truth for the 8 Home Screen widgets
├── src/
│   ├── shell/                   # Persistent 4-tab iframe shell (app-shell.html, shell.css, shell.js)
│   ├── pages/widgets/           # In-app Widget Gallery & pin UI (widgets.html, widgets.css, widgets.js)
│   ├── js/
│   │   ├── core/                # Env, insets/haptics, I18N, SVG icons, route resolver, toast/offline pill
│   │   ├── services/            # API cache, prayer store, notifications, Study Mode, FCM push, share/save
│   │   ├── features/            # ML Kit Halal scanner, Dashboard Home, skeletons, pull-to-refresh
│   │   ├── ui/                  # Theme controls, top bar, bottom nav, bottom sheets, inline alerts
│   │   └── app/                 # Links, lifecycle/back/deep links, boot entrypoint
│   └── css/                     # Ordered bridge stylesheets bundled into www/css/app-bridge.css
├── native-android/
│   ├── java/it/asmpolimi/app/
│   │   ├── MainActivity.java    # Edge-to-edge BridgeActivity + Insets/Widget JS bridge
│   │   ├── *Widget.java (8)     # AppWidgetProvider receivers (kept in root pkg for seamless APK upgrades)
│   │   ├── data/                # PrayerTimesStore, WidgetStyleStore
│   │   ├── ui/                  # WidgetConfigActivity, WidgetPreviewRenderer
│   │   └── util/                # PrayerTimeMath (shared parsing, formatting, & ring rendering)
│   └── res/                     # Drawables, Amiri Quran & Aref Ruqaa fonts, layouts, widget XML info
├── scripts/
│   ├── sync_web.py              # Copies public site + bundles modular JS/CSS/shell/widgets into www/
│   ├── verify_bundle.py         # Validates www/, CSS braces, JS syntax, routes, widgets, & no Imsak
│   ├── configure_android.py     # Thin CLI entrypoint calling scripts/configure/
│   └── configure/               # manifest.py, resources.py, icons.py, gradle.py
├── capacitor.config.json
└── package.json
```

---

## Key Features

- **Persistent 4-Tab Shell (`ASMShell`)**: Instant tab switching across `Home`, `Halal`, `Events`, and `Jumu'ah`, plus a slide-in subpage overlay supporting internal `window.ASMHandleBack()` navigation (e.g. Adhkar chapter/tab back).
- **App-First Dashboard Home**: Compact Milan next-prayer card, Study Mode trigger, quick action grid, and collapsible About/Contact section.
- **Offline-Bundled Site & API Cache**: Live `/api/*` requests proxy to `admin.asmpolimi.it` with LRU offline caching (events, announcements, Halal barcodes, featured products, prayer timings, tickets).
- **Native Halal Scanner**: ML Kit barcode scanning (`@capacitor-mlkit/barcode-scanning`) with `html5-qrcode` fallback and Recent Scans history.
- **Prayer, Jumu'ah & Ramadan Alerts**: 7-day rolling local notification schedule for Milan (Aladhan method 2) with per-prayer toggles, 0/5/10/15 min offset, Friday Jumu'ah reminder, and Ramadan Suhoor/Iftar alerts (no Imsak).
- **Study Mode Native Support**: Keep-screen-awake + background Pomodoro completion notifications.
- **8 Customizable Home Screen Widgets**: Prayer Times, Next Prayer, Prayer Circle (ring), Arabic Day, Arabic Month, Daily Ayah (`Amiri Quran`), Quick Actions, and Glass Prayer Bar — customizable via `WidgetConfigActivity`.

---

## Build & Verify

### Local Verification (no Android SDK needed)
```bash
cd android-app
python scripts/sync_web.py
python scripts/verify_bundle.py
node --test ../tests/android-app.test.cjs
```

### Build Options
- **GitHub Actions (recommended):** Push to `main` or manually run **Build Android App** to download `asm-polimi-debug-apk` (and signed release APK/AAB if keystore secrets are configured).
- **Local Android Studio (Node.js 20+, JDK 21):**
  ```bash
  cd android-app
  npm install
  npm run build:prepare
  npx cap open android
  ```

### One-Time Manual Setup
- Add **`app.asmpolimi.it`** to your Cloudflare Turnstile allowed domains so registration and Ask an Imam forms verify cleanly inside the WebView.
- Optional GitHub Secrets for signed releases: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, and `FIREBASE_GOOGLE_SERVICES_JSON` (enables FCM push).
