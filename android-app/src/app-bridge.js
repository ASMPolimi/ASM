/* ==========================================================================
   ASM Polimi — Capacitor Android App Bridge (app-only)
   Safely no-ops when opened in a regular browser.
   Features:
   - App-only bottom navigation bar (Home, Halal, Events, Jumu'ah, More)
   - Android StatusBar, SplashScreen, hardware back button & external links
   - Milan Prayer Time & Jumu'ah local notifications (7-day rolling schedule)
   - Study Mode keep-screen-awake + background timer completion notification
   - Native ML Kit barcode scanner integration with html5-qrcode fallback
   - Camera permission preflight for visual ingredient photo scanning
   ========================================================================== */
(function () {
    'use strict';

    const Cap = window.Capacitor;
    const isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
    if (!isNative) return;

    const Plugins = Cap.Plugins || {};
    const AppPlugin = Plugins.App;
    const BrowserPlugin = Plugins.Browser;
    const StatusBarPlugin = Plugins.StatusBar;
    const SplashScreenPlugin = Plugins.SplashScreen;
    const LocalNotifications = Plugins.LocalNotifications;
    const KeepAwake = Plugins.KeepAwake;
    const BarcodeScanner = Plugins.BarcodeScanner;
    const CameraPlugin = Plugins.Camera;

    const APP_HOST = 'app.asmpolimi.it';
    const LIVE_API_ORIGIN = 'https://admin.asmpolimi.it';
    const PRAYER_SETTINGS_KEY = 'asm_android_prayer_notif_v1';
    const PRAYER_CAL_CACHE_KEY = 'asm_android_prayer_cal_v1';
    const STUDY_NOTIF_IDS = [91001, 91002];
    const PRAYER_ID_BASE = 70000;
    const TEST_NOTIF_ID = 79999;

    document.documentElement.classList.add('asm-native-app');

    // ------------------------------------------------------------------
    // Proxy local /api/* calls (except static .json snapshots) to live backend
    // Fixes pages like support.html (/api/questions) & register.html inside APK
    // ------------------------------------------------------------------
    (function installApiFetchProxy() {
        if (typeof window.fetch !== 'function') return;
        const origFetch = window.fetch.bind(window);
        window.fetch = function (input, init) {
            try {
                const rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
                if (rawUrl) {
                    const parsed = new URL(rawUrl, window.location.href);
                    if (
                        parsed.hostname === APP_HOST &&
                        parsed.pathname.startsWith('/api/') &&
                        !parsed.pathname.endsWith('.json')
                    ) {
                        const rewritten = `${LIVE_API_ORIGIN}${parsed.pathname}${parsed.search}`;
                        if (typeof input === 'string') {
                            return origFetch(rewritten, init);
                        }
                        return origFetch(new Request(rewritten, input), init);
                    }
                }
            } catch (e) { }
            return origFetch(input, init);
        };
    })();

    // ------------------------------------------------------------------
    // Localization helper (mirrors website's site_lang: 'en' | 'it')
    // ------------------------------------------------------------------
    function getLang() {
        try {
            return (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it' ? 'it' : 'en';
        } catch (e) {
            return 'en';
        }
    }

    const I18N = {
        en: {
            tab_home: 'Home',
            tab_halal: 'Halal',
            tab_events: 'Events',
            tab_jumuah: "Jumu'ah",
            tab_more: 'More',
            more_title: 'Explore ASM Polimi',
            more_alerts: 'Prayer & Jumu\'ah Alerts',
            more_adhkar: 'Adhkar',
            more_imam: 'Ask an Imam',
            more_gallery: 'Gallery',
            more_join: 'Join Us',
            more_quran: 'Quran Irtaqi',
            more_privacy: 'Privacy',
            more_terms: 'Terms',
            more_halal_terms: 'Halal Disclaimer',
            notif_title: "Prayer & Jumu'ah Alerts",
            notif_master: 'Enable Prayer Notifications',
            notif_master_sub: 'Milan prayer schedule (works offline)',
            notif_timing: 'Alert timing',
            notif_at_time: 'On time',
            notif_prayers: 'Daily prayers',
            notif_jumuah: "Friday Jumu'ah Reminder",
            notif_jumuah_sub: 'Fridays at 12:30 (Bovisa & Leonardo)',
            notif_save: 'Save & Sync',
            notif_test: 'Test Alert',
            notif_denied: 'Notification permission is denied. Enable it in Android Settings → Apps → ASM Polimi → Notifications.',
            notif_disabled: 'Prayer alerts are turned off.',
            notif_scheduled: (n) => `Scheduled ${n} Milan alerts for the next 7 days.`,
            notif_test_title: 'ASM Polimi — Test Alert',
            notif_test_body: 'Your prayer notifications are working properly!',
            notif_test_sent: 'Test notification sent (arrives in ~2s).',
            notif_btn_label: 'Alerts',
            exit_hint: 'Press back again to exit',
            cam_denied: 'Camera permission is required to scan products. Enable it in Android Settings.',
            study_running_title: 'Study Mode Active',
            study_running_body: (mode, time) => `${mode} session running until ${time}`,
            study_done_title: (isBreak) => (isBreak ? 'Break Finished' : 'Focus Session Complete!'),
            study_done_body: (isBreak) =>
                isBreak ? 'Ready for your next focus session?' : 'Great work! Time for a well-earned break.',
            study_mode_focus: 'Focus',
            study_mode_break: 'Break',
            prayer_alert_title: (name, offset) =>
                offset > 0 ? `${name} in ${offset} minutes` : `Time for ${name}`,
            prayer_alert_body: (time) => `Milan prayer time: ${time}`,
            jumuah_alert_title: "Jumu'ah Mubarak — Friday Prayer",
            jumuah_alert_body: "Check Bovisa & Leonardo timings and locations in the ASM Polimi app."
        },
        it: {
            tab_home: 'Home',
            tab_halal: 'Halal',
            tab_events: 'Eventi',
            tab_jumuah: "Jumu'ah",
            tab_more: 'Altro',
            more_title: 'Esplora ASM Polimi',
            more_alerts: "Avvisi Preghiere e Jumu'ah",
            more_adhkar: 'Adhkar',
            more_imam: "Chiedi all'Imam",
            more_gallery: 'Galleria',
            more_join: 'Unisciti',
            more_quran: 'Quran Irtaqi',
            more_privacy: 'Privacy',
            more_terms: 'Termini',
            more_halal_terms: 'Note Halal',
            notif_title: "Avvisi Preghiere e Jumu'ah",
            notif_master: 'Attiva Notifiche Preghiere',
            notif_master_sub: 'Orari di Milano (funziona anche offline)',
            notif_timing: 'Anticipo avviso',
            notif_at_time: 'All\'ora',
            notif_prayers: 'Preghiere giornaliere',
            notif_jumuah: "Promemoria Jumu'ah (Venerdì)",
            notif_jumuah_sub: 'Venerdì alle 12:30 (Bovisa e Leonardo)',
            notif_save: 'Salva e Sincronizza',
            notif_test: 'Prova Avviso',
            notif_denied: 'Permesso notifiche negato. Attivalo in Impostazioni Android → App → ASM Polimi → Notifiche.',
            notif_disabled: 'Gli avvisi di preghiera sono disattivati.',
            notif_scheduled: (n) => `${n} avvisi di Milano programmati per i prossimi 7 giorni.`,
            notif_test_title: 'ASM Polimi — Avviso di Prova',
            notif_test_body: 'Le notifiche di preghiera funzionano correttamente!',
            notif_test_sent: 'Notifica di prova inviata (tra ~2s).',
            notif_btn_label: 'Avvisi',
            exit_hint: 'Premi ancora indietro per uscire',
            cam_denied: 'Serve il permesso alla fotocamera per scansionare i prodotti. Attivalo nelle Impostazioni Android.',
            study_running_title: 'Modalità Studio Attiva',
            study_running_body: (mode, time) => `Sessione di ${mode} attiva fino alle ${time}`,
            study_done_title: (isBreak) => (isBreak ? 'Pausa Terminata' : 'Sessione di Studio Completata!'),
            study_done_body: (isBreak) =>
                isBreak ? 'Pronto per la prossima sessione?' : 'Ottimo lavoro! È il momento della pausa.',
            study_mode_focus: 'Studio',
            study_mode_break: 'Pausa',
            prayer_alert_title: (name, offset) =>
                offset > 0 ? `${name} tra ${offset} minuti` : `È ora di ${name}`,
            prayer_alert_body: (time) => `Orario di Milano: ${time}`,
            jumuah_alert_title: "Jumu'ah Mubarak — Preghiera del Venerdì",
            jumuah_alert_body: "Controlla orari e sedi di Bovisa e Leonardo nell'app ASM Polimi."
        }
    };

    function t(key) {
        const lang = getLang();
        return (I18N[lang] && I18N[lang][key]) || I18N.en[key];
    }

    // ------------------------------------------------------------------
    // Toast helper
    // ------------------------------------------------------------------
    let toastTimer = null;
    function showToast(msg, durationMs) {
        let el = document.getElementById('asm-app-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'asm-app-toast';
            el.setAttribute('role', 'status');
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add('is-visible');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            el.classList.remove('is-visible');
        }, durationMs || 2600);
    }

    // ------------------------------------------------------------------
    // Prayer notification preferences
    // ------------------------------------------------------------------
    const DEFAULT_PRAYER_SETTINGS = {
        enabled: false,
        offsetMin: 0,
        prayers: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
        jumuahEnabled: true,
        jumuahTime: '12:30'
    };

    function loadPrayerSettings() {
        try {
            const raw = localStorage.getItem(PRAYER_SETTINGS_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULT_PRAYER_SETTINGS));
            const parsed = JSON.parse(raw);
            return {
                enabled: !!parsed.enabled,
                offsetMin: [0, 5, 10, 15].includes(Number(parsed.offsetMin)) ? Number(parsed.offsetMin) : 0,
                prayers: { ...DEFAULT_PRAYER_SETTINGS.prayers, ...(parsed.prayers || {}) },
                jumuahEnabled: parsed.jumuahEnabled !== false,
                jumuahTime: parsed.jumuahTime || '12:30'
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULT_PRAYER_SETTINGS));
        }
    }

    function savePrayerSettings(settings) {
        try {
            localStorage.setItem(PRAYER_SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) { }
    }

    // ------------------------------------------------------------------
    // Notification Channels & Permissions
    // ------------------------------------------------------------------
    async function ensureNotificationChannels() {
        if (!LocalNotifications) return;
        try {
            await LocalNotifications.createChannel({
                id: 'asm_prayers',
                name: 'Prayer & Jumu\'ah Alerts',
                description: 'Scheduled Milan daily prayer and Friday Jumu\'ah reminders',
                importance: 4,
                visibility: 1,
                vibration: true
            });
            await LocalNotifications.createChannel({
                id: 'asm_study',
                name: 'Study Mode Timer',
                description: 'Background study focus and break timer alerts',
                importance: 4,
                visibility: 1,
                vibration: true
            });
        } catch (e) { }
    }

    async function ensureNotificationPermission(requestIfNeeded) {
        if (!LocalNotifications) return false;
        try {
            let status = await LocalNotifications.checkPermissions();
            if (status && status.display === 'granted') return true;
            if (!requestIfNeeded) return false;
            status = await LocalNotifications.requestPermissions();
            return !!(status && status.display === 'granted');
        } catch (e) {
            return false;
        }
    }

    // ------------------------------------------------------------------
    // Milan Monthly Prayer Calendar Fetch & Cache
    // ------------------------------------------------------------------
    function monthKey(year, month1) {
        return `${year}-${String(month1).padStart(2, '0')}`;
    }

    function loadCalendarCache() {
        try {
            return JSON.parse(localStorage.getItem(PRAYER_CAL_CACHE_KEY) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    function saveCalendarCache(cache) {
        try {
            // Keep only the latest 3 months
            const keys = Object.keys(cache).sort().slice(-3);
            const trimmed = {};
            keys.forEach((k) => { trimmed[k] = cache[k]; });
            localStorage.setItem(PRAYER_CAL_CACHE_KEY, JSON.stringify(trimmed));
        } catch (e) { }
    }

    async function fetchMonthCalendar(year, month1) {
        const key = monthKey(year, month1);
        const cache = loadCalendarCache();
        if (cache[key] && Array.isArray(cache[key]) && cache[key].length >= 28) {
            return cache[key];
        }
        try {
            const url = `https://api.aladhan.com/v1/calendarByCity/${year}/${month1}?city=Milan&country=Italy&method=2`;
            const res = await fetch(url);
            if (!res.ok) return cache[key] || [];
            const json = await res.json();
            if (json && Array.isArray(json.data)) {
                const days = json.data.map((entry) => {
                    const timings = entry.timings || {};
                    const g = (entry.date && entry.date.gregorian) || {};
                    return {
                        date: g.date || '', // DD-MM-YYYY
                        Fajr: String(timings.Fajr || '').slice(0, 5),
                        Dhuhr: String(timings.Dhuhr || '').slice(0, 5),
                        Asr: String(timings.Asr || '').slice(0, 5),
                        Maghrib: String(timings.Maghrib || '').slice(0, 5),
                        Isha: String(timings.Isha || '').slice(0, 5)
                    };
                });
                cache[key] = days;
                saveCalendarCache(cache);
                return days;
            }
        } catch (e) { }
        return cache[key] || [];
    }

    function parseDayMonthYear(ddMmYyyy) {
        const parts = String(ddMmYyyy || '').split('-');
        if (parts.length !== 3) return null;
        return {
            day: parseInt(parts[0], 10),
            month: parseInt(parts[1], 10),
            year: parseInt(parts[2], 10)
        };
    }

    async function cancelPrayerNotifications() {
        if (!LocalNotifications) return;
        try {
            const pending = await LocalNotifications.getPending();
            const toCancel = (pending.notifications || [])
                .filter((n) => n.id >= PRAYER_ID_BASE && n.id < PRAYER_ID_BASE + 5000)
                .map((n) => ({ id: n.id }));
            if (toCancel.length > 0) {
                await LocalNotifications.cancel({ notifications: toCancel });
            }
        } catch (e) { }
    }

    async function syncPrayerNotifications(options) {
        const opts = options || {};
        const settings = loadPrayerSettings();
        if (!LocalNotifications) return { ok: false, count: 0, reason: 'unavailable' };

        await ensureNotificationChannels();

        if (!settings.enabled) {
            await cancelPrayerNotifications();
            return { ok: true, count: 0, reason: 'disabled' };
        }

        const granted = await ensureNotificationPermission(!!opts.requestPermission);
        if (!granted) {
            return { ok: false, count: 0, reason: 'denied' };
        }

        const now = new Date();
        const year = now.getFullYear();
        const month1 = now.getMonth() + 1;
        const days = await fetchMonthCalendar(year, month1);

        // Fetch next month when within the last 10 days of the current month
        let allDays = [...days];
        if (now.getDate() >= 20) {
            const nextMonthDate = new Date(year, month1, 1);
            const nextDays = await fetchMonthCalendar(nextMonthDate.getFullYear(), nextMonthDate.getMonth() + 1);
            allDays = allDays.concat(nextDays);
        }

        await cancelPrayerNotifications();

        const cutoff = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        const scheduled = [];
        let idCursor = PRAYER_ID_BASE;

        for (const dayEntry of allDays) {
            const dmy = parseDayMonthYear(dayEntry.date);
            if (!dmy) continue;

            for (const pName of prayerNames) {
                if (!settings.prayers[pName]) continue;
                const hhmm = dayEntry[pName];
                if (!hhmm || !hhmm.includes(':')) continue;
                const [hh, mm] = hhmm.split(':').map((n) => parseInt(n, 10));
                if (Number.isNaN(hh) || Number.isNaN(mm)) continue;

                const fireAt = new Date(dmy.year, dmy.month - 1, dmy.day, hh, mm, 0);
                if (settings.offsetMin > 0) {
                    fireAt.setMinutes(fireAt.getMinutes() - settings.offsetMin);
                }

                if (fireAt <= now || fireAt > cutoff) continue;

                scheduled.push({
                    id: idCursor++,
                    title: t('prayer_alert_title')(pName, settings.offsetMin),
                    body: t('prayer_alert_body')(hhmm),
                    channelId: 'asm_prayers',
                    smallIcon: 'ic_stat_asm',
                    iconColor: '#124a61',
                    schedule: { at: fireAt, allowWhileIdle: true },
                    extra: { route: '/index.html#prayer-times' }
                });
            }

            // Friday Jumu'ah reminder
            if (settings.jumuahEnabled) {
                const probe = new Date(dmy.year, dmy.month - 1, dmy.day, 12, 0, 0);
                if (probe.getDay() === 5) {
                    const [jh, jm] = String(settings.jumuahTime || '12:30').split(':').map((n) => parseInt(n, 10));
                    const jumuahAt = new Date(dmy.year, dmy.month - 1, dmy.day, jh || 12, jm || 30, 0);
                    if (jumuahAt > now && jumuahAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: t('jumuah_alert_title'),
                            body: t('jumuah_alert_body'),
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: jumuahAt, allowWhileIdle: true },
                            extra: { route: '/jumuah.html' }
                        });
                    }
                }
            }
        }

        if (scheduled.length > 0) {
            try {
                await LocalNotifications.schedule({ notifications: scheduled });
            } catch (e) {
                return { ok: false, count: 0, reason: 'error' };
            }
        }

        return { ok: true, count: scheduled.length, reason: 'ok' };
    }

    // ------------------------------------------------------------------
    // Study Mode: KeepAwake + Background Timer Completion Notification
    // ------------------------------------------------------------------
    let lastStudySignature = '';

    async function cancelStudyNotifications() {
        if (!LocalNotifications) return;
        try {
            await LocalNotifications.cancel({
                notifications: STUDY_NOTIF_IDS.map((id) => ({ id }))
            });
        } catch (e) { }
    }

    function formatClockTime(ts) {
        const d = new Date(ts);
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    async function syncStudyNativeState() {
        let active = false;
        let state = null;
        try {
            active = localStorage.getItem('asm_study_mode') === '1';
            const raw = localStorage.getItem('asm_pomo_state');
            if (raw) state = JSON.parse(raw);
        } catch (e) { }

        const running = !!(active && state && state.running && state.endAt > Date.now());
        const sig = `${active ? 1 : 0}|${running ? 1 : 0}|${running ? Math.round(state.endAt / 1000) : 0}|${state ? state.type : ''}`;
        if (sig === lastStudySignature) return;
        lastStudySignature = sig;

        // 1. Keep Screen Awake
        if (KeepAwake) {
            try {
                if (running) {
                    await KeepAwake.keepAwake();
                } else {
                    await KeepAwake.allowSleep();
                }
            } catch (e) { }
        }

        // 2. Background Timer Notification
        if (!LocalNotifications) return;
        await cancelStudyNotifications();
        if (!running) return;

        const granted = await ensureNotificationPermission(false);
        if (!granted) return;

        await ensureNotificationChannels();
        const isBreak = state.type === 'break';
        const modeLabel = isBreak ? t('study_mode_break') : t('study_mode_focus');
        const endDate = new Date(state.endAt);

        try {
            await LocalNotifications.schedule({
                notifications: [
                    {
                        id: STUDY_NOTIF_IDS[0],
                        title: t('study_running_title'),
                        body: t('study_running_body')(modeLabel, formatClockTime(state.endAt)),
                        channelId: 'asm_study',
                        smallIcon: 'ic_stat_asm',
                        iconColor: '#124a61',
                        ongoing: true,
                        schedule: { at: new Date(Date.now() + 250) },
                        extra: { route: '/index.html#prayer-times' }
                    },
                    {
                        id: STUDY_NOTIF_IDS[1],
                        title: t('study_done_title')(isBreak),
                        body: t('study_done_body')(isBreak),
                        channelId: 'asm_study',
                        smallIcon: 'ic_stat_asm',
                        iconColor: '#124a61',
                        schedule: { at: endDate, allowWhileIdle: true },
                        extra: { route: '/index.html#prayer-times' }
                    }
                ]
            });
        } catch (e) { }
    }

    function hookStudyStorageChanges() {
        try {
            const origSetItem = Storage.prototype.setItem;
            Storage.prototype.setItem = function (key, value) {
                origSetItem.apply(this, arguments);
                if (key === 'asm_pomo_state' || key === 'asm_study_mode') {
                    setTimeout(syncStudyNativeState, 60);
                } else if (key === 'site_lang') {
                    setTimeout(() => {
                        renderBottomNav();
                        updateInlinePrayerAlertButton();
                        syncPrayerNotifications({ requestPermission: false });
                    }, 80);
                }
            };
        } catch (e) { }

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                syncStudyNativeState();
            }
        });
    }

    // ------------------------------------------------------------------
    // Halal Native Barcode Scanner (ML Kit with html5-qrcode fallback)
    // ------------------------------------------------------------------
    function initHalalNativeScanner() {
        const path = window.location.pathname.toLowerCase();
        if (!path.includes('halal') || path.includes('halal-terms')) return;

        const startBtn = document.getElementById('start-camera-btn');
        if (startBtn && BarcodeScanner && !startBtn.dataset.nativeHooked) {
            startBtn.dataset.nativeHooked = '1';
            let bypassNativeOnce = false;

            startBtn.addEventListener(
                'click',
                async function (e) {
                    if (bypassNativeOnce) {
                        bypassNativeOnce = false;
                        return;
                    }
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const errorEl = document.getElementById('scanner-error');
                    if (errorEl) errorEl.classList.add('hidden');

                    try {
                        // Ensure camera permission
                        const perm = await BarcodeScanner.requestPermissions();
                        if (!perm || (perm.camera !== 'granted' && perm.camera !== 'limited')) {
                            if (errorEl) {
                                errorEl.textContent = t('cam_denied');
                                errorEl.classList.remove('hidden');
                            }
                            return;
                        }

                        // Check Google Barcode Scanner module availability (Android)
                        if (typeof BarcodeScanner.isGoogleBarcodeScannerModuleAvailable === 'function') {
                            const mod = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
                            if (!mod || !mod.available) {
                                if (typeof BarcodeScanner.installGoogleBarcodeScannerModule === 'function') {
                                    await BarcodeScanner.installGoogleBarcodeScannerModule();
                                } else {
                                    throw new Error('ML Kit module unavailable');
                                }
                            }
                        }

                        const result = await BarcodeScanner.scan();

                        const barcode =
                            result &&
                            Array.isArray(result.barcodes) &&
                            result.barcodes[0] &&
                            result.barcodes[0].rawValue;

                        if (barcode) {
                            const input = document.getElementById('barcode-input');
                            if (input) input.value = barcode;
                            if (typeof window.fetchProductByBarcode === 'function') {
                                window.fetchProductByBarcode(barcode);
                            } else if (typeof window.handleBarcodeSubmit === 'function') {
                                window.handleBarcodeSubmit({ preventDefault() {} });
                            }
                        }
                    } catch (err) {
                        const msg = String((err && (err.message || err)) || '').toLowerCase();
                        // User simply dismissed the scanner UI — do nothing
                        if (msg.includes('cancel') || msg.includes('dismiss')) {
                            return;
                        }
                        // Otherwise gracefully fall back to the built-in html5-qrcode scanner
                        bypassNativeOnce = true;
                        startBtn.click();
                    }
                },
                true
            );
        }

        // Preflight camera permission for Visual Ingredient Scanning photo button
        const snapBtn = document.getElementById('btn-snap-photo');
        if (snapBtn && CameraPlugin && !snapBtn.dataset.nativePermHooked) {
            snapBtn.dataset.nativePermHooked = '1';
            snapBtn.addEventListener(
                'click',
                async function () {
                    try {
                        const perm = await CameraPlugin.checkPermissions();
                        if (perm && perm.camera !== 'granted') {
                            await CameraPlugin.requestPermissions({ permissions: ['camera'] });
                        }
                    } catch (e) { }
                },
                true
            );
        }
    }

    // ------------------------------------------------------------------
    // Sheets / Modals (More menu & Prayer Notification Settings)
    // ------------------------------------------------------------------
    function closeAllSheets() {
        let closedAny = false;
        document.querySelectorAll('.asm-app-sheet-backdrop.is-open').forEach((el) => {
            el.classList.remove('is-open');
            closedAny = true;
        });
        return closedAny;
    }

    function openExternalUrl(url) {
        if (BrowserPlugin && typeof BrowserPlugin.open === 'function') {
            BrowserPlugin.open({ url }).catch(() => { window.open(url, '_system'); });
        } else {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }

    function buildBackdrop(id) {
        let el = document.getElementById(id);
        if (el) el.remove();
        el = document.createElement('div');
        el.id = id;
        el.className = 'asm-app-sheet-backdrop';
        el.addEventListener('click', (e) => {
            if (e.target === el) el.classList.remove('is-open');
        });
        document.body.appendChild(el);
        return el;
    }

    function openMoreSheet() {
        closeAllSheets();
        const backdrop = buildBackdrop('asm-more-sheet');
        backdrop.innerHTML = `
            <div class="asm-app-sheet" role="dialog" aria-modal="true" aria-label="${t('more_title')}">
                <div class="asm-sheet-handle"></div>
                <div class="asm-sheet-header">
                    <h3>${t('more_title')}</h3>
                    <button type="button" class="asm-sheet-close" aria-label="Close">&times;</button>
                </div>
                <div class="asm-more-grid">
                    <button type="button" class="asm-more-tile asm-more-tile--accent" data-action="open-alerts">
                        <span class="asm-more-tile-icon">🔔</span>
                        <span>${t('more_alerts')}</span>
                    </button>
                    <a href="/adhkar.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">📿</span>
                        <span>${t('more_adhkar')}</span>
                    </a>
                    <a href="/support.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">💬</span>
                        <span>${t('more_imam')}</span>
                    </a>
                    <a href="/gallery.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">📸</span>
                        <span>${t('more_gallery')}</span>
                    </a>
                    <a href="/register.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">🤝</span>
                        <span>${t('more_join')}</span>
                    </a>
                    <button type="button" class="asm-more-tile" data-action="open-quran" style="grid-column: span 2;">
                        <span class="asm-more-tile-icon">📖</span>
                        <span>${t('more_quran')} ↗</span>
                    </button>
                </div>
                <div class="asm-more-links">
                    <a href="/privacy.html">${t('more_privacy')}</a>
                    <span>•</span>
                    <a href="/terms.html">${t('more_terms')}</a>
                    <span>•</span>
                    <a href="/halal-terms.html">${t('more_halal_terms')}</a>
                    <span>•</span>
                    <span>v1.0.0</span>
                </div>
            </div>
        `;
        backdrop.querySelector('.asm-sheet-close').addEventListener('click', () => backdrop.classList.remove('is-open'));
        backdrop.querySelector('[data-action="open-alerts"]').addEventListener('click', () => {
            openPrayerAlertsSheet();
        });
        backdrop.querySelector('[data-action="open-quran"]').addEventListener('click', () => {
            backdrop.classList.remove('is-open');
            openExternalUrl('https://quran.asmpolimi.it');
        });
        requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }

    function openPrayerAlertsSheet() {
        closeAllSheets();
        const settings = loadPrayerSettings();
        const backdrop = buildBackdrop('asm-prayer-sheet');
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        const offsets = [0, 5, 10, 15];

        backdrop.innerHTML = `
            <div class="asm-app-sheet" role="dialog" aria-modal="true" aria-label="${t('notif_title')}">
                <div class="asm-sheet-handle"></div>
                <div class="asm-sheet-header">
                    <h3>🔔 ${t('notif_title')}</h3>
                    <button type="button" class="asm-sheet-close" aria-label="Close">&times;</button>
                </div>

                <div class="asm-notif-row">
                    <div class="asm-notif-label">
                        <strong>${t('notif_master')}</strong>
                        <small>${t('notif_master_sub')}</small>
                    </div>
                    <label class="asm-switch">
                        <input type="checkbox" id="asm-notif-master" ${settings.enabled ? 'checked' : ''}>
                        <span class="asm-switch-slider"></span>
                    </label>
                </div>

                <div style="margin-top: 12px;">
                    <strong style="font-size: 0.85rem; color: #334155;">${t('notif_timing')}</strong>
                    <div class="asm-offset-pills">
                        ${offsets
                            .map(
                                (m) => `
                            <button type="button" class="asm-offset-pill ${settings.offsetMin === m ? 'is-active' : ''}" data-offset="${m}">
                                ${m === 0 ? t('notif_at_time') : `-${m} min`}
                            </button>`
                            )
                            .join('')}
                    </div>
                </div>

                <div>
                    <strong style="font-size: 0.85rem; color: #334155;">${t('notif_prayers')}</strong>
                    <div class="asm-prayer-grid">
                        ${prayerNames
                            .map(
                                (p) => `
                            <button type="button" class="asm-prayer-chip ${settings.prayers[p] ? 'is-enabled' : ''}" data-prayer="${p}">
                                <span>${p}</span>
                                <span>${settings.prayers[p] ? '✓' : '—'}</span>
                            </button>`
                            )
                            .join('')}
                    </div>
                </div>

                <div class="asm-notif-row">
                    <div class="asm-notif-label">
                        <strong>${t('notif_jumuah')}</strong>
                        <small>${t('notif_jumuah_sub')}</small>
                    </div>
                    <label class="asm-switch">
                        <input type="checkbox" id="asm-notif-jumuah" ${settings.jumuahEnabled ? 'checked' : ''}>
                        <span class="asm-switch-slider"></span>
                    </label>
                </div>

                <div id="asm-notif-status" class="asm-notif-status" style="display:none;"></div>

                <div class="asm-notif-actions">
                    <button type="button" id="asm-notif-test-btn" class="asm-app-btn asm-app-btn-secondary">${t('notif_test')}</button>
                    <button type="button" id="asm-notif-save-btn" class="asm-app-btn asm-app-btn-primary">${t('notif_save')}</button>
                </div>
            </div>
        `;

        const draft = JSON.parse(JSON.stringify(settings));
        const statusEl = backdrop.querySelector('#asm-notif-status');

        const setStatus = (msg, isWarn) => {
            statusEl.textContent = msg;
            statusEl.className = 'asm-notif-status' + (isWarn ? ' is-warn' : '');
            statusEl.style.display = 'block';
        };

        backdrop.querySelector('.asm-sheet-close').addEventListener('click', () => backdrop.classList.remove('is-open'));

        backdrop.querySelector('#asm-notif-master').addEventListener('change', (e) => {
            draft.enabled = !!e.target.checked;
        });

        backdrop.querySelector('#asm-notif-jumuah').addEventListener('change', (e) => {
            draft.jumuahEnabled = !!e.target.checked;
        });

        backdrop.querySelectorAll('.asm-offset-pill').forEach((btn) => {
            btn.addEventListener('click', () => {
                draft.offsetMin = parseInt(btn.getAttribute('data-offset'), 10) || 0;
                backdrop.querySelectorAll('.asm-offset-pill').forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
            });
        });

        backdrop.querySelectorAll('.asm-prayer-chip').forEach((btn) => {
            btn.addEventListener('click', () => {
                const name = btn.getAttribute('data-prayer');
                draft.prayers[name] = !draft.prayers[name];
                btn.classList.toggle('is-enabled', draft.prayers[name]);
                btn.lastElementChild.textContent = draft.prayers[name] ? '✓' : '—';
            });
        });

        backdrop.querySelector('#asm-notif-test-btn').addEventListener('click', async () => {
            if (!LocalNotifications) return;
            await ensureNotificationChannels();
            const ok = await ensureNotificationPermission(true);
            if (!ok) {
                setStatus(t('notif_denied'), true);
                return;
            }
            try {
                await LocalNotifications.schedule({
                    notifications: [
                        {
                            id: TEST_NOTIF_ID,
                            title: t('notif_test_title'),
                            body: t('notif_test_body'),
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: new Date(Date.now() + 2000) }
                        }
                    ]
                });
                setStatus(t('notif_test_sent'), false);
            } catch (e) {
                setStatus(String(e), true);
            }
        });

        backdrop.querySelector('#asm-notif-save-btn').addEventListener('click', async () => {
            savePrayerSettings(draft);
            const result = await syncPrayerNotifications({ requestPermission: draft.enabled });
            if (result.reason === 'denied') {
                setStatus(t('notif_denied'), true);
            } else if (result.reason === 'disabled') {
                setStatus(t('notif_disabled'), false);
            } else if (result.ok) {
                setStatus(t('notif_scheduled')(result.count), false);
            } else {
                setStatus('Could not schedule alerts right now. Please try again online.', true);
            }
        });

        requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }

    // ------------------------------------------------------------------
    // Inline "Alerts" shortcut button inside Prayer Times / Jumu'ah pages
    // ------------------------------------------------------------------
    function updateInlinePrayerAlertButton() {
        const existing = document.getElementById('asm-inline-prayer-alert-btn');
        if (existing) {
            existing.textContent = `🔔 ${t('notif_btn_label')}`;
            return;
        }
        const host =
            document.querySelector('#prayer-times .section-header h2') ||
            document.querySelector('.prayer-header h2') ||
            document.querySelector('.jumuah-hero h1');
        if (!host) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'asm-inline-prayer-alert-btn';
        btn.className = 'asm-prayer-alert-trigger';
        btn.textContent = `🔔 ${t('notif_btn_label')}`;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openPrayerAlertsSheet();
        });
        host.appendChild(btn);
    }

    // ------------------------------------------------------------------
    // App-only Bottom Navigation Bar
    // ------------------------------------------------------------------
    function activeTabKey() {
        const p = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
        if (p === '/' || p === '/index.html') return 'home';
        if (p === '/halal' || p === '/halal.html' || p.startsWith('/halal/')) return 'halal';
        if (p.startsWith('/event') || p.startsWith('/islamic-events') || p.startsWith('/ticket')) return 'events';
        if (p === '/jumuah' || p === '/jumuah.html' || p.startsWith('/jumuah/')) return 'jumuah';
        return 'more';
    }

    function renderBottomNav() {
        let nav = document.getElementById('asm-app-bottom-nav');
        if (!nav) {
            nav = document.createElement('nav');
            nav.id = 'asm-app-bottom-nav';
            nav.setAttribute('aria-label', 'App navigation');
            document.body.appendChild(nav);
        }
        const active = activeTabKey();
        nav.innerHTML = `
            <a href="/index.html" class="asm-nav-tab ${active === 'home' ? 'is-active' : ''}">
                <svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>
                <span>${t('tab_home')}</span>
            </a>
            <a href="/halal.html" class="asm-nav-tab ${active === 'halal' ? 'is-active' : ''}">
                <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>
                <span>${t('tab_halal')}</span>
            </a>
            <a href="/events.html" class="asm-nav-tab ${active === 'events' ? 'is-active' : ''}">
                <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                <span>${t('tab_events')}</span>
            </a>
            <a href="/jumuah.html" class="asm-nav-tab ${active === 'jumuah' ? 'is-active' : ''}">
                <svg viewBox="0 0 24 24"><path d="M12 2c-1 2.2-5 4-5 8v10h10V10c0-4-4-5.8-5-8Z"/><path d="M4 20h16"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/></svg>
                <span>${t('tab_jumuah')}</span>
            </a>
            <button type="button" class="asm-nav-tab ${active === 'more' ? 'is-active' : ''}" id="asm-tab-more-btn">
                <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                <span>${t('tab_more')}</span>
            </button>
        `;
        const moreBtn = nav.querySelector('#asm-tab-more-btn');
        if (moreBtn) {
            moreBtn.addEventListener('click', openMoreSheet);
        }
    }

    // ------------------------------------------------------------------
    // Resolve extensionless routes for Capacitor's WebViewLocalServer
    // (Capacitor falls back to index.html for paths without a file extension)
    // ------------------------------------------------------------------
    const KNOWN_HTML_ROUTES = new Set([
        'events',
        'event',
        'event-register',
        'event-feedback',
        'ticket',
        'halal',
        'jumuah',
        'adhkar',
        'gallery',
        'support',
        'register',
        'privacy',
        'terms',
        'cookies',
        'halal-terms'
    ]);

    function resolveInternalAppUrl(rawUrl) {
        if (!rawUrl) return null;
        try {
            const url = new URL(rawUrl, window.location.href);
            if (url.hostname !== APP_HOST || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
                return null;
            }
            let pathname = url.pathname || '/';
            const cleanNoTrail = pathname.replace(/\/+$/, '') || '/';
            if (cleanNoTrail === '/') return null;

            const single = cleanNoTrail.slice(1);
            // Already points to a concrete file (e.g. .html, .png, .pdf)
            const lastSeg = single.split('/').pop() || '';
            if (lastSeg.includes('.')) return null;

            let targetPath = null;
            if (KNOWN_HTML_ROUTES.has(single)) {
                targetPath = `/${single}.html`;
            } else if (/^(event|islamic-events)\/[^/]+$/i.test(single)) {
                targetPath = `/${single}/index.html`;
            }

            if (!targetPath || targetPath === pathname) return null;
            return `${targetPath}${url.search}${url.hash}`;
        } catch (err) {
            return null;
        }
    }

    // ------------------------------------------------------------------
    // Open external links via Browser plugin & rewrite internal routes
    // ------------------------------------------------------------------
    function bindExternalLinks() {
        document.addEventListener(
            'click',
            (e) => {
                const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
                if (!link) return;
                const href = link.getAttribute('href') || '';
                if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
                    return;
                }
                const resolved = resolveInternalAppUrl(href);
                if (resolved) {
                    e.preventDefault();
                    window.location.href = resolved;
                    return;
                }
                if (href.startsWith('/')) return;
                try {
                    const url = new URL(href, window.location.href);
                    if (url.hostname && url.hostname !== APP_HOST && (url.protocol === 'https:' || url.protocol === 'http:')) {
                        e.preventDefault();
                        openExternalUrl(url.href);
                    }
                } catch (err) { }
            },
            true
        );
    }

    // ------------------------------------------------------------------
    // Native Android lifecycle: StatusBar, SplashScreen, Back Button
    // ------------------------------------------------------------------
    let lastBackPressTs = 0;

    function initNativeLifecycle() {
        if (StatusBarPlugin) {
            StatusBarPlugin.setStyle({ style: 'DARK' }).catch(() => {});
            StatusBarPlugin.setBackgroundColor({ color: '#124a61' }).catch(() => {});
        }
        if (SplashScreenPlugin) {
            setTimeout(() => SplashScreenPlugin.hide().catch(() => {}), 250);
        }

        if (AppPlugin && typeof AppPlugin.addListener === 'function') {
            AppPlugin.addListener('backButton', ({ canGoBack }) => {
                // 1. Close app bottom sheets first
                if (closeAllSheets()) return;
                // 2. Close mobile overlay menu or Qibla modal if open
                const mobileNav = document.querySelector('.mobile-nav-overlay.active');
                if (mobileNav) {
                    const menuBtn = document.querySelector('.mobile-menu-btn');
                    if (menuBtn) menuBtn.click();
                    else mobileNav.classList.remove('active');
                    return;
                }
                const qibla = document.getElementById('qibla-modal');
                if (qibla && qibla.classList.contains('active')) {
                    const closeBtn = qibla.querySelector('.close-qibla-modal-btn');
                    if (closeBtn) closeBtn.click();
                    else qibla.classList.remove('active');
                    return;
                }
                // 3. Navigate back inside WebView history
                const isHome = activeTabKey() === 'home' && !window.location.hash;
                if (!isHome && canGoBack && window.history.length > 1) {
                    window.history.back();
                    return;
                }
                // 4. Double-press to exit on Home
                const now = Date.now();
                if (now - lastBackPressTs < 2000) {
                    AppPlugin.exitApp();
                } else {
                    lastBackPressTs = now;
                    showToast(t('exit_hint'), 1800);
                }
            });

            AppPlugin.addListener('appStateChange', ({ isActive }) => {
                if (isActive) {
                    syncPrayerNotifications({ requestPermission: false });
                    syncStudyNativeState();
                }
            });
        }

        if (LocalNotifications && typeof LocalNotifications.addListener === 'function') {
            LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
                const route =
                    event &&
                    event.notification &&
                    event.notification.extra &&
                    event.notification.extra.route;
                if (route && typeof route === 'string') {
                    window.location.href = resolveInternalAppUrl(route) || route;
                }
            });
        }
    }

    // ------------------------------------------------------------------
    // Boot
    // ------------------------------------------------------------------
    function boot() {
        renderBottomNav();
        updateInlinePrayerAlertButton();
        initHalalNativeScanner();
        bindExternalLinks();
        hookStudyStorageChanges();
        initNativeLifecycle();
        syncStudyNativeState();
        syncPrayerNotifications({ requestPermission: false });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    // Expose small API for debugging or future extensions
    window.ASMNativeApp = {
        openPrayerAlertsSheet,
        openMoreSheet,
        syncPrayerNotifications,
        syncStudyNativeState
    };
})();
