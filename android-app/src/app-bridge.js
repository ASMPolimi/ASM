/* ==========================================================================
   ASM Polimi — Capacitor Android App Bridge (app-only)
   Safely no-ops when opened in a regular browser.
   Features:
   - App-only bottom navigation bar & sleek mobile top-bar quick actions
   - Smart offline API sync & caching (events, announcements, Halal barcodes,
     featured products, prayer timings, tickets, and LRU scanned products)
   - Native haptic feedback, pull-to-refresh, and offline/reconnected banner
   - Quick Qibla Compass, Dark Mode, and EN/IT controls from any page
   - Android StatusBar, SplashScreen, hardware back button & external links
   - Milan Prayer Time & Jumu'ah local notifications (7-day rolling schedule)
   - Study Mode keep-screen-awake + background timer completion notification
   - Native ML Kit barcode scanner integration with html5-qrcode fallback
   ========================================================================== */
(function () {
    'use strict';

    // Inherit Capacitor & native inset bridge when running inside the persistent 4-tab shell iframe
    const isShellRoot = document.documentElement.classList.contains('asm-shell-root');
    const isInShell = !!(
        !isShellRoot &&
        window.self !== window.top &&
        window.parent &&
        window.parent.ASMShell
    );
    if (isInShell) {
        try {
            if (!window.Capacitor && window.parent.Capacitor) {
                window.Capacitor = window.parent.Capacitor;
            }
            if (!window.ASMAndroidInsets && window.parent.ASMAndroidInsets) {
                window.ASMAndroidInsets = window.parent.ASMAndroidInsets;
            }
        } catch (e) { }
    }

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
    const HapticsPlugin = Plugins.Haptics;
    const SharePlugin = Plugins.Share;
    const FilesystemPlugin = Plugins.Filesystem;
    const PushNotifications = Plugins.PushNotifications;

    const APP_HOST = 'app.asmpolimi.it';
    const LIVE_API_ORIGIN = 'https://admin.asmpolimi.it';
    let appDisplayVersion = '__ASM_APP_VERSION__';
    if (appDisplayVersion.indexOf('__ASM_') === 0) appDisplayVersion = '2.0.0';
    const PRAYER_SETTINGS_KEY = 'asm_android_prayer_notif_v1';
    const PRAYER_CAL_CACHE_KEY = 'asm_android_prayer_cal_v1';
    const FCM_TOKEN_KEY = 'asm_fcm_token_v1';
    const PUSH_OPT_IN_KEY = 'asm_push_opt_in_v1';
    const RECENT_HALAL_KEY = 'asm_recent_halal_scans_v1';
    const API_CACHE_PREFIX = 'asm_api_cache_v1:';
    const OFF_LRU_CACHE_KEY = 'asm_off_products_lru_v1';
    const LAST_SYNC_TS_KEY = 'asm_offline_last_sync_ts';
    const STUDY_NOTIF_IDS = [91001, 91002];
    const PRAYER_ID_BASE = 70000;
    const TEST_NOTIF_ID = 79999;

    document.documentElement.classList.add('asm-native-app');
    if (isInShell) {
        document.documentElement.classList.add('asm-in-shell');
    }

    // ------------------------------------------------------------------
    // Apply real Android status bar / notch / gesture-bar insets before first paint
    // (Android WebView often reports env(safe-area-inset-top) as 0px in edge-to-edge)
    // ------------------------------------------------------------------
    function applyNativeSafeAreaInsets() {
        try {
            const root = document.documentElement.style;
            if (window.ASMAndroidInsets && typeof window.ASMAndroidInsets.getInsets === 'function') {
                const raw = window.ASMAndroidInsets.getInsets();
                const parsed = JSON.parse(raw || '{}');
                const top = Number(parsed.top) || 0;
                const bottom = Number(parsed.bottom) || 0;
                const left = Number(parsed.left) || 0;
                const right = Number(parsed.right) || 0;
                root.setProperty('--asm-safe-top', `${top > 0 ? top : 28}px`);
                root.setProperty('--asm-safe-bottom', `${bottom}px`);
                root.setProperty('--asm-safe-left', `${left}px`);
                root.setProperty('--asm-safe-right', `${right}px`);
                return;
            }
            // Fallback if running on an older build without MainActivity inset bridge
            root.setProperty('--asm-safe-top', 'max(env(safe-area-inset-top, 0px), 28px)');
        } catch (e) { }
    }
    applyNativeSafeAreaInsets();

    // ------------------------------------------------------------------
    // Haptic Feedback Helper
    // ------------------------------------------------------------------
    function triggerHaptic(kind) {
        try {
            if (HapticsPlugin) {
                if (kind === 'success' && typeof HapticsPlugin.notification === 'function') {
                    HapticsPlugin.notification({ type: 'SUCCESS' }).catch(() => {});
                    return;
                }
                if (kind === 'medium' && typeof HapticsPlugin.impact === 'function') {
                    HapticsPlugin.impact({ style: 'MEDIUM' }).catch(() => {});
                    return;
                }
                if (typeof HapticsPlugin.impact === 'function') {
                    HapticsPlugin.impact({ style: 'LIGHT' }).catch(() => {});
                    return;
                }
            }
            if (navigator.vibrate) {
                navigator.vibrate(kind === 'medium' ? 18 : 8);
            }
        } catch (e) { }
    }

    // ------------------------------------------------------------------
    // Smart Offline API Sync & Caching + /api/* Live Proxy
    // ------------------------------------------------------------------
    function shouldCacheGetUrl(parsed) {
        const host = parsed.hostname;
        const p = parsed.pathname;
        if (host === 'admin.asmpolimi.it' || host === 'asmpolimi.onrender.com') {
            return (
                p === '/api/content' ||
                p === '/api/featured_products' ||
                p === '/api/custom_barcodes' ||
                p === '/api/settings/halal-maintenance' ||
                p === '/api/membership/fee' ||
                p === '/api/prayer_times' ||
                p.startsWith('/api/events/') ||
                (p.startsWith('/api/tickets/') && !p.endsWith('/qr.png'))
            );
        }
        if (host === 'api.aladhan.com') {
            return p.includes('/timingsByCity') || p.includes('/calendarByCity');
        }
        if (host.endsWith('openfoodfacts.org')) {
            return p.startsWith('/api/v2/product/') && p.endsWith('.json');
        }
        return false;
    }

    function isOffProductUrl(parsed) {
        return parsed.hostname.endsWith('openfoodfacts.org') && parsed.pathname.startsWith('/api/v2/product/');
    }

    function cacheKeyForUrl(parsed) {
        if (parsed.hostname === 'admin.asmpolimi.it' || parsed.hostname === 'asmpolimi.onrender.com') {
            return `${API_CACHE_PREFIX}backend:${parsed.pathname}${parsed.search}`;
        }
        return `${API_CACHE_PREFIX}${parsed.hostname}:${parsed.pathname}${parsed.search}`;
    }

    function readCachedJsonBody(parsed) {
        try {
            if (isOffProductUrl(parsed)) {
                const map = JSON.parse(localStorage.getItem(OFF_LRU_CACHE_KEY) || '{}') || {};
                const hit = map[parsed.pathname + parsed.search];
                return hit && hit.body ? hit.body : null;
            }
            const raw = localStorage.getItem(cacheKeyForUrl(parsed));
            if (!raw) return null;
            const entry = JSON.parse(raw);
            return entry && typeof entry.body === 'string' ? entry.body : null;
        } catch (e) {
            return null;
        }
    }

    function pruneOldestApiCaches() {
        try {
            const entries = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith(API_CACHE_PREFIX)) {
                    let ts = 0;
                    try {
                        ts = JSON.parse(localStorage.getItem(k) || '{}').ts || 0;
                    } catch (e) { }
                    entries.push({ k, ts });
                }
            }
            entries.sort((a, b) => a.ts - b.ts);
            entries.slice(0, Math.max(4, Math.ceil(entries.length / 3))).forEach((item) => {
                localStorage.removeItem(item.k);
            });
        } catch (e) { }
    }

    function writeCachedJsonBody(parsed, bodyText) {
        if (!bodyText || bodyText.length > 900000) return;
        try {
            if (isOffProductUrl(parsed)) {
                const map = JSON.parse(localStorage.getItem(OFF_LRU_CACHE_KEY) || '{}') || {};
                const subKey = parsed.pathname + parsed.search;
                map[subKey] = { ts: Date.now(), body: bodyText };
                const sortedKeys = Object.keys(map).sort((a, b) => (map[b].ts || 0) - (map[a].ts || 0));
                const trimmed = {};
                sortedKeys.slice(0, 28).forEach((k) => { trimmed[k] = map[k]; });
                localStorage.setItem(OFF_LRU_CACHE_KEY, JSON.stringify(trimmed));
                return;
            }
            const payload = JSON.stringify({ ts: Date.now(), body: bodyText });
            try {
                localStorage.setItem(cacheKeyForUrl(parsed), payload);
            } catch (quotaErr) {
                pruneOldestApiCaches();
                localStorage.setItem(cacheKeyForUrl(parsed), payload);
            }
            if (parsed.pathname === '/api/content' || parsed.pathname === '/api/custom_barcodes') {
                localStorage.setItem(LAST_SYNC_TS_KEY, String(Date.now()));
            }
        } catch (e) { }
    }

    function makeCachedJsonResponse(bodyText) {
        return new Response(bodyText, {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'X-ASM-Offline-Cache': '1'
            }
        });
    }

    (function installApiFetchProxyAndCache() {
        if (typeof window.fetch !== 'function') return;
        const origFetch = window.fetch.bind(window);

        window.fetch = async function (input, init) {
            let method = (init && init.method) || (input && typeof input === 'object' && input.method) || 'GET';
            method = String(method).toUpperCase();

            let rawUrl = '';
            try {
                rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
            } catch (e) { }

            let targetInput = input;
            let parsed = null;

            if (rawUrl) {
                try {
                    parsed = new URL(rawUrl, window.location.href);
                    // Rewrite same-origin /api/* (except bundled .json files) to live admin backend
                    if (
                        parsed.hostname === APP_HOST &&
                        parsed.pathname.startsWith('/api/') &&
                        !parsed.pathname.endsWith('.json')
                    ) {
                        const rewritten = `${LIVE_API_ORIGIN}${parsed.pathname}${parsed.search}`;
                        parsed = new URL(rewritten);
                        targetInput = (typeof Request !== 'undefined' && input instanceof Request)
                            ? new Request(rewritten, input)
                            : rewritten;
                    }
                } catch (e) {
                    parsed = null;
                }
            }

            const cacheable = method === 'GET' && parsed && shouldCacheGetUrl(parsed);
            if (!cacheable) {
                return origFetch(targetInput, init);
            }

            // Fast offline short-circuit when device has no connectivity
            if (navigator.onLine === false) {
                const cachedOffline = readCachedJsonBody(parsed);
                if (cachedOffline) {
                    return makeCachedJsonResponse(cachedOffline);
                }
            }

            try {
                const res = await origFetch(targetInput, init);
                if (res && res.ok) {
                    const ct = (res.headers && res.headers.get('content-type')) || '';
                    if (ct.includes('json')) {
                        res.clone()
                            .text()
                            .then((txt) => {
                                const trimmed = typeof txt === 'string' ? txt.trim() : '';
                                if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
                                    writeCachedJsonBody(parsed, txt);
                                }
                            })
                            .catch(() => {});
                    }
                    return res;
                }
                if (res && res.status >= 500) {
                    const cached5xx = readCachedJsonBody(parsed);
                    if (cached5xx) return makeCachedJsonResponse(cached5xx);
                }
                return res;
            } catch (networkErr) {
                const cachedFallback = readCachedJsonBody(parsed);
                if (cachedFallback) {
                    return makeCachedJsonResponse(cachedFallback);
                }
                throw networkErr;
            }
        };
    })();

    let warmInFlight = false;
    async function warmOfflineCaches(options) {
        const opts = options || {};
        if (warmInFlight || navigator.onLine === false) return false;
        const lastSync = Number(localStorage.getItem(LAST_SYNC_TS_KEY) || '0');
        if (!opts.force && Date.now() - lastSync < 10 * 60 * 1000) {
            return true;
        }
        warmInFlight = true;
        try {
            const urls = [
                `${LIVE_API_ORIGIN}/api/content`,
                `${LIVE_API_ORIGIN}/api/featured_products`,
                `${LIVE_API_ORIGIN}/api/custom_barcodes`,
                'https://api.aladhan.com/v1/timingsByCity?city=Milan&country=Italy&method=2'
            ];
            await Promise.allSettled(urls.map((u) => window.fetch(u, { cache: 'no-cache' })));
            localStorage.setItem(LAST_SYNC_TS_KEY, String(Date.now()));
            return true;
        } catch (e) {
            return false;
        } finally {
            warmInFlight = false;
        }
    }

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
            more_alerts: "Prayer & Jumu'ah Alerts",
            more_widgets: 'Widgets',
            more_adhkar: 'Adhkar',
            more_imam: 'Ask an Imam',
            more_gallery: 'Gallery',
            more_join: 'Join Us',
            more_quran: 'Quran Irtaqi',
            more_privacy: 'Privacy',
            more_terms: 'Terms',
            more_halal_terms: 'Halal Disclaimer',
            pref_qibla: 'Qibla',
            pref_dark: 'Dark Mode',
            pref_light: 'Light Mode',
            pref_lang: 'Italiano',
            sync_ready: (mins) => (mins === null ? 'Offline data bundled' : mins < 1 ? 'Synced just now' : `Synced ${mins}m ago`),
            sync_offline: 'Offline — using saved data',
            sync_btn: '↻ Sync',
            sync_done: 'Offline data updated!',
            offline_banner: '⚡ Offline Mode — showing saved data',
            online_banner: '✓ Back online — synced',
            ptr_refreshed: 'Updated!',
            share_app: 'Share App',
            share_app_text: 'Check out the ASM Polimi app for Milan prayer times, Jumu\'ah, Halal Scanner & events!',
            ticket_saved_native: 'Ticket saved! Use the share menu to save to Photos or send.',
            ticket_save_fail: 'Could not save ticket image. Please try again online.',
            push_label: 'Event & Announcement Alerts',
            push_sub: 'Instant updates from ASM Polimi (FCM)',
            push_on_toast: 'Push notifications enabled!',
            push_unavail_toast: 'Push setup requires Firebase config in the app build.',
            recent_scans_title: 'Recent Scans',
            recent_scans_clear: 'Clear',
            title_halal: 'Halal Scanner',
            title_events: 'Events',
            title_event_detail: 'Event Details',
            title_event_reg: 'Event Registration',
            title_event_fb: 'Event Feedback',
            title_ticket: 'My Ticket',
            title_jumuah: "Jumu'ah Prayers",
            title_adhkar: 'Adhkar',
            title_support: 'Ask an Imam',
            title_gallery: 'Gallery',
            title_register: 'Join Us',
            title_privacy: 'Privacy Policy',
            title_terms: 'Terms & Conditions',
            title_cookies: 'Cookie Policy',
            title_halal_terms: 'Halal Disclaimer',
            notif_title: "Prayer & Jumu'ah Alerts",
            notif_master: 'Enable Prayer Notifications',
            notif_master_sub: 'Milan prayer schedule (works offline)',
            notif_timing: 'Alert timing',
            notif_at_time: 'On time',
            notif_prayers: 'Daily prayers',
            notif_jumuah: "Friday Jumu'ah Reminder",
            notif_jumuah_sub: 'Fridays at 12:30 (Bovisa & Leonardo)',
            notif_ramadan_suhoor: 'Ramadan Suhoor Alert (-30 min)',
            notif_ramadan_suhoor_sub: '30 min before Fajr during Ramadan',
            notif_ramadan_iftar: 'Ramadan Iftar Alert (-10 min)',
            notif_ramadan_iftar_sub: '10 min before Maghrib during Ramadan',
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
            jumuah_alert_body: 'Check Bovisa & Leonardo timings and locations in the ASM Polimi app.'
        },
        it: {
            tab_home: 'Home',
            tab_halal: 'Halal',
            tab_events: 'Eventi',
            tab_jumuah: "Jumu'ah",
            tab_more: 'Altro',
            more_title: 'Esplora ASM Polimi',
            more_alerts: "Avvisi Preghiere e Jumu'ah",
            more_widgets: 'Widget',
            more_adhkar: 'Adhkar',
            more_imam: "Chiedi all'Imam",
            more_gallery: 'Galleria',
            more_join: 'Unisciti',
            more_quran: 'Quran Irtaqi',
            more_privacy: 'Privacy',
            more_terms: 'Termini',
            more_halal_terms: 'Note Halal',
            pref_qibla: 'Qibla',
            pref_dark: 'Tema Scuro',
            pref_light: 'Tema Chiaro',
            pref_lang: 'English',
            sync_ready: (mins) => (mins === null ? 'Dati offline pronti' : mins < 1 ? 'Sincronizzato ora' : `Sincronizzato ${mins}m fa`),
            sync_offline: 'Offline — uso dati salvati',
            sync_btn: '↻ Aggiorna',
            sync_done: 'Dati offline aggiornati!',
            offline_banner: '⚡ Modalità Offline — dati salvati',
            online_banner: '✓ Di nuovo online — sincronizzato',
            ptr_refreshed: 'Aggiornato!',
            share_app: 'Condividi App',
            share_app_text: "Scopri l'app ASM Polimi: orari preghiere di Milano, Jumu'ah, Scanner Halal ed eventi!",
            ticket_saved_native: 'Biglietto salvato! Usa Condividi per salvarlo nella Galleria.',
            ticket_save_fail: 'Impossibile salvare il biglietto. Riprova online.',
            push_label: 'Avvisi Eventi e Annunci',
            push_sub: 'Aggiornamenti istantanei da ASM Polimi (FCM)',
            push_on_toast: 'Notifiche push attivate!',
            push_unavail_toast: 'Le notifiche push richiedono Firebase nella build dell\'app.',
            recent_scans_title: 'Scansioni Recenti',
            recent_scans_clear: 'Cancella',
            title_halal: 'Scanner Halal',
            title_events: 'Eventi',
            title_event_detail: 'Dettagli Evento',
            title_event_reg: 'Registrazione Evento',
            title_event_fb: 'Feedback Evento',
            title_ticket: 'Il Mio Biglietto',
            title_jumuah: "Preghiera Jumu'ah",
            title_adhkar: 'Adhkar',
            title_support: "Chiedi all'Imam",
            title_gallery: 'Galleria',
            title_register: 'Unisciti a Noi',
            title_privacy: 'Privacy Policy',
            title_terms: 'Termini e Condizioni',
            title_cookies: 'Cookie Policy',
            title_halal_terms: 'Note Halal',
            notif_title: "Avvisi Preghiere e Jumu'ah",
            notif_master: 'Attiva Notifiche Preghiere',
            notif_master_sub: 'Orari di Milano (funziona anche offline)',
            notif_timing: 'Anticipo avviso',
            notif_at_time: "All'ora",
            notif_prayers: 'Preghiere giornaliere',
            notif_jumuah: "Promemoria Jumu'ah (Venerdì)",
            notif_jumuah_sub: 'Venerdì alle 12:30 (Bovisa e Leonardo)',
            notif_ramadan_suhoor: 'Avviso Suhoor Ramadan (-30 min)',
            notif_ramadan_suhoor_sub: '30 min prima di Fajr durante il Ramadan',
            notif_ramadan_iftar: 'Avviso Iftar Ramadan (-10 min)',
            notif_ramadan_iftar_sub: '10 min prima di Maghrib durante il Ramadan',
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
    // Toast & Offline Status Pill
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

    let onlineHideTimer = null;
    function updateOfflinePill(justReconnected) {
        let pill = document.getElementById('asm-offline-pill');
        if (!pill) {
            pill = document.createElement('div');
            pill.id = 'asm-offline-pill';
            pill.setAttribute('role', 'status');
            document.body.appendChild(pill);
        }
        if (onlineHideTimer) {
            clearTimeout(onlineHideTimer);
            onlineHideTimer = null;
        }
        if (navigator.onLine === false) {
            pill.textContent = t('offline_banner');
            pill.classList.remove('is-online');
            pill.classList.add('is-visible');
        } else if (justReconnected) {
            pill.textContent = t('online_banner');
            pill.classList.add('is-online', 'is-visible');
            onlineHideTimer = setTimeout(() => {
                pill.classList.remove('is-visible', 'is-online');
            }, 2400);
        } else {
            pill.classList.remove('is-visible', 'is-online');
        }
    }

    function initConnectivityWatcher() {
        updateOfflinePill(false);
        window.addEventListener('offline', () => updateOfflinePill(false));
        window.addEventListener('online', async () => {
            await warmOfflineCaches({ force: true });
            updateOfflinePill(true);
        });
    }

    // ------------------------------------------------------------------
    // Theme, Language, & Qibla Helpers (delegating to website controls)
    // ------------------------------------------------------------------
    function isDarkActive() {
        return document.body.classList.contains('dark-mode');
    }

    function toggleAppDarkMode() {
        triggerHaptic('light');
        const siteBtn = document.querySelector('.nav-links .theme-toggle-btn') || document.querySelector('.theme-toggle-btn');
        if (siteBtn) {
            siteBtn.click();
        } else {
            document.body.classList.toggle('dark-mode');
            try {
                localStorage.setItem('darkMode', String(document.body.classList.contains('dark-mode')));
            } catch (e) { }
        }
        syncTopBarActionsUI();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.broadcastAllFrames();
        }
    }

    function toggleAppLanguage() {
        triggerHaptic('light');
        const nextLang = getLang() === 'it' ? 'en' : 'it';
        const siteLangBtn = document.querySelector(`[data-lang-choice="${nextLang}"]`);
        if (siteLangBtn) {
            siteLangBtn.click();
        } else {
            try {
                localStorage.setItem('site_lang', nextLang);
                window.currentLang = nextLang;
                if (!isShellRoot) {
                    window.location.reload();
                    return;
                }
            } catch (e) { }
        }
        renderBottomNav();
        syncTopBarActionsUI();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.broadcastAllFrames();
        }
    }

    function openAppQiblaModal() {
        triggerHaptic('light');
        closeAllSheets();
        if (isShellRoot && window.ASMShell) {
            window.ASMShell.openQiblaInActiveFrame();
            return;
        }
        const trigger = document.getElementById('asm-top-qibla-btn') || document.querySelector('.open-qibla-modal-btn');
        if (trigger) {
            trigger.click();
            return;
        }
        const modal = document.getElementById('qibla-modal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // ------------------------------------------------------------------
    // Sleek Mobile Top-Bar & Sheet SVG Icons (matching bottom nav style)
    // ------------------------------------------------------------------
    const SVG_QIBLA = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><polygon points="15.8 8.2 13.8 13.8 8.2 15.8 10.2 10.2 15.8 8.2"/></svg>';
    const SVG_MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    const SVG_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    const SVG_GLOBE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19z"/></svg>';
    const SVG_BELL = '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
    const SVG_ADHKAR = '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/></svg>';
    const SVG_IMAM = '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
    const SVG_GALLERY = '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>';
    const SVG_JOIN = '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>';
    const SVG_QURAN = '<svg viewBox="0 0 24 24"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22.5v-17Z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2.5v-17Z"/></svg>';
    const SVG_SHARE = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>';
    const SVG_CLOUD = '<svg viewBox="0 0 24 24"><path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.2 8.2 4 4 0 0 1 17.5 19Z"/></svg>';

    function syncNativeStatusBarTheme() {
        if (!StatusBarPlugin) return;
        const dark = isDarkActive();
        if (typeof StatusBarPlugin.setOverlaysWebView === 'function') {
            StatusBarPlugin.setOverlaysWebView({ overlay: true }).catch(() => {});
        }
        StatusBarPlugin.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(() => {});
        StatusBarPlugin.setBackgroundColor({ color: '#00000000' }).catch(() => {});
    }

    function initTopBarScrollElevation() {
        let elevated = false;
        const update = () => {
            const next = window.scrollY > 12;
            if (next !== elevated) {
                elevated = next;
                document.documentElement.classList.toggle('asm-scrolled', elevated);
            }
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    function renderTopBarActions() {
        const navContainer = document.querySelector('.navbar .nav-container');
        if (!navContainer) return;

        updateContextualTopBarTitle(navContainer);

        if (document.getElementById('asm-app-top-actions')) return;

        const strip = document.createElement('div');
        strip.id = 'asm-app-top-actions';

        const qiblaBtn = document.createElement('button');
        qiblaBtn.type = 'button';
        qiblaBtn.id = 'asm-top-qibla-btn';
        // Include open-qibla-modal-btn so main.js wires 3D compass sensor automatically
        qiblaBtn.className = 'asm-top-action-btn asm-top-action-btn--qibla open-qibla-modal-btn';
        qiblaBtn.setAttribute('aria-label', 'Qibla Compass');
        qiblaBtn.innerHTML = SVG_QIBLA;
        qiblaBtn.addEventListener('click', () => triggerHaptic('light'));

        const langBtn = document.createElement('button');
        langBtn.type = 'button';
        langBtn.id = 'asm-top-lang-btn';
        langBtn.className = 'asm-top-action-btn asm-top-action-btn--lang';
        langBtn.setAttribute('aria-label', 'Switch language');
        langBtn.addEventListener('click', toggleAppLanguage);

        const themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'asm-top-theme-btn';
        themeBtn.className = 'asm-top-action-btn';
        themeBtn.setAttribute('aria-label', 'Toggle dark mode');
        themeBtn.addEventListener('click', toggleAppDarkMode);

        strip.appendChild(qiblaBtn);
        strip.appendChild(langBtn);
        strip.appendChild(themeBtn);
        navContainer.appendChild(strip);
        syncTopBarActionsUI();
    }

    function getPageHeaderMeta() {
        const p = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
        if (p === '/' || p === '/index.html') {
            return { isHome: true, isSubpage: false, title: 'ASM POLIMI', fallbackUrl: '/index.html' };
        }
        if (p === '/halal' || p === '/halal.html') {
            return { isHome: false, isSubpage: false, title: t('title_halal'), fallbackUrl: '/index.html' };
        }
        if (p === '/events' || p === '/events.html') {
            return { isHome: false, isSubpage: false, title: t('title_events'), fallbackUrl: '/index.html' };
        }
        if (p === '/jumuah' || p === '/jumuah.html') {
            return { isHome: false, isSubpage: false, title: t('title_jumuah'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/event-register')) {
            return { isHome: false, isSubpage: true, title: t('title_event_reg'), fallbackUrl: '/events.html' };
        }
        if (p.startsWith('/event-feedback')) {
            return { isHome: false, isSubpage: true, title: t('title_event_fb'), fallbackUrl: '/events.html' };
        }
        if (p.startsWith('/ticket')) {
            return { isHome: false, isSubpage: true, title: t('title_ticket'), fallbackUrl: '/events.html' };
        }
        if (p.startsWith('/event') || p.startsWith('/islamic-events')) {
            return { isHome: false, isSubpage: true, title: t('title_event_detail'), fallbackUrl: '/events.html' };
        }
        if (p.startsWith('/adhkar')) {
            return { isHome: false, isSubpage: true, title: t('title_adhkar'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/support')) {
            return { isHome: false, isSubpage: true, title: t('title_support'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/gallery')) {
            return { isHome: false, isSubpage: true, title: t('title_gallery'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/register')) {
            return { isHome: false, isSubpage: true, title: t('title_register'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/halal-terms')) {
            return { isHome: false, isSubpage: true, title: t('title_halal_terms'), fallbackUrl: '/halal.html' };
        }
        if (p.startsWith('/privacy')) {
            return { isHome: false, isSubpage: true, title: t('title_privacy'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/terms')) {
            return { isHome: false, isSubpage: true, title: t('title_terms'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/cookies')) {
            return { isHome: false, isSubpage: true, title: t('title_cookies'), fallbackUrl: '/index.html' };
        }
        if (p.startsWith('/widgets')) {
            return { isHome: false, isSubpage: true, title: t('more_widgets'), fallbackUrl: '/index.html' };
        }
        return { isHome: false, isSubpage: true, title: 'ASM Polimi', fallbackUrl: '/index.html' };
    }

    function updateContextualTopBarTitle(navContainerOverride) {
        const meta = getPageHeaderMeta();
        if (document.body) {
            document.body.classList.toggle('asm-page-home', meta.isHome);
        }
        const navContainer = navContainerOverride || document.querySelector('.navbar .nav-container');
        if (!navContainer) return;
        const logo = navContainer.querySelector('.logo');
        if (!logo) return;

        const span = logo.querySelector('span');
        if (span) span.textContent = meta.title;
        logo.classList.toggle('is-subpage', meta.isSubpage);

        let backBtn = document.getElementById('asm-topbar-back-btn');
        if (meta.isSubpage) {
            if (!backBtn) {
                backBtn = document.createElement('button');
                backBtn.type = 'button';
                backBtn.id = 'asm-topbar-back-btn';
                backBtn.className = 'asm-topbar-back-btn';
                backBtn.setAttribute('aria-label', 'Back');
                backBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
                backBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerHaptic('light');
                    if (window.history.length > 1) {
                        window.history.back();
                    } else {
                        window.location.href = meta.fallbackUrl;
                    }
                });
                navContainer.insertBefore(backBtn, logo);
            }
        } else if (backBtn) {
            backBtn.remove();
        }
    }

    function initKeyboardBottomBarAutoHide() {
        const isTextInput = (el) => {
            if (!el || !el.tagName) return false;
            const tag = el.tagName.toLowerCase();
            if (tag === 'textarea') return true;
            if (el.isContentEditable) return true;
            if (tag === 'input') {
                const type = (el.getAttribute('type') || 'text').toLowerCase();
                return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file', 'hidden'].includes(type);
            }
            return false;
        };

        const setKb = (open) => {
            document.documentElement.classList.toggle('asm-keyboard-open', open);
            if (isInShell && window.parent && window.parent.ASMShell) {
                window.parent.ASMShell.setKeyboardOpen(open);
            }
        };

        document.addEventListener('focusin', (e) => {
            if (isTextInput(e.target)) {
                setKb(true);
            }
        });

        document.addEventListener('focusout', () => {
            setTimeout(() => {
                if (!isTextInput(document.activeElement)) {
                    setKb(false);
                }
            }, 120);
        });

        if (window.visualViewport) {
            const baseHeight = window.innerHeight;
            window.visualViewport.addEventListener('resize', () => {
                const shrunk = baseHeight - window.visualViewport.height > 140;
                if (shrunk) {
                    setKb(true);
                } else if (!isTextInput(document.activeElement)) {
                    setKb(false);
                }
            });
        }
    }

    function syncTopBarActionsUI() {
        updateContextualTopBarTitle();
        const langBtn = document.getElementById('asm-top-lang-btn');
        if (langBtn) {
            langBtn.textContent = getLang().toUpperCase();
        }
        const themeBtn = document.getElementById('asm-top-theme-btn');
        if (themeBtn) {
            themeBtn.innerHTML = isDarkActive() ? SVG_SUN : SVG_MOON;
        }
        syncNativeStatusBarTheme();
    }

    // ------------------------------------------------------------------
    // Passive Pull-to-Refresh (100% passive listeners — never blocks scroll)
    // ------------------------------------------------------------------
    function initPullToRefresh() {
        let indicator = document.getElementById('asm-ptr-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'asm-ptr-indicator';
            indicator.setAttribute('aria-hidden', 'true');
            indicator.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
            document.body.appendChild(indicator);
        }

        let startY = 0;
        let startX = 0;
        let tracking = false;
        let armed = false;
        let refreshing = false;
        const THRESHOLD = 92;

        function canStartPull(target) {
            if (refreshing || window.scrollY > 0) return false;
            if (document.querySelector('.asm-app-sheet-backdrop.is-open')) return false;
            if (document.querySelector('#qibla-modal.active')) return false;
            if (document.querySelector('#gallery-lightbox.show')) return false;
            if (document.querySelector('#privacy-notice-modal.active, .privacy-modal-overlay.active')) return false;
            if (document.querySelector('#study-mode-panel.study-fullscreen')) return false;
            if (target && target.closest) {
                if (
                    target.closest('.leaflet-container') ||
                    target.closest('#scanner-reader') ||
                    target.closest('input, textarea, select, [contenteditable="true"]')
                ) {
                    return false;
                }
            }
            return true;
        }

        window.addEventListener(
            'touchstart',
            (e) => {
                if (e.touches.length !== 1 || !canStartPull(e.target)) {
                    tracking = false;
                    return;
                }
                startY = e.touches[0].clientY;
                startX = e.touches[0].clientX;
                tracking = true;
                armed = false;
            },
            { passive: true }
        );

        window.addEventListener(
            'touchmove',
            (e) => {
                if (!tracking || refreshing || e.touches.length !== 1) return;
                if (window.scrollY > 0) {
                    tracking = false;
                    indicator.style.opacity = '0';
                    indicator.style.transform = 'translateY(-48px) scale(0.85)';
                    return;
                }
                const dy = e.touches[0].clientY - startY;
                const dx = e.touches[0].clientX - startX;
                if (dy <= 16 || Math.abs(dx) * 1.5 > dy) {
                    indicator.style.opacity = '0';
                    return;
                }
                const progress = Math.min(1, (dy - 16) / THRESHOLD);
                const translate = -44 + progress * 56;
                const rot = Math.round(progress * 240);
                indicator.style.opacity = String(Math.min(1, progress * 1.15));
                indicator.style.transform = `translateY(${translate.toFixed(1)}px) rotate(${rot}deg)`;

                if (progress >= 1 && !armed) {
                    armed = true;
                    triggerHaptic('medium');
                } else if (progress < 1 && armed) {
                    armed = false;
                }
            },
            { passive: true }
        );

        const finishPull = async () => {
            if (!tracking) return;
            tracking = false;
            if (!armed || refreshing) {
                indicator.style.opacity = '0';
                indicator.style.transform = 'translateY(-48px) scale(0.85)';
                armed = false;
                return;
            }
            armed = false;
            refreshing = true;
            indicator.classList.add('is-refreshing');
            indicator.style.opacity = '1';
            indicator.style.transform = 'translateY(12px)';

            await warmOfflineCaches({ force: true });
            triggerHaptic('success');

            setTimeout(() => {
                window.location.reload();
            }, 220);
        };

        window.addEventListener('touchend', finishPull, { passive: true });
        window.addEventListener('touchcancel', finishPull, { passive: true });
    }

    // ------------------------------------------------------------------
    // Prayer notification preferences
    // ------------------------------------------------------------------
    const DEFAULT_PRAYER_SETTINGS = {
        enabled: false,
        offsetMin: 0,
        prayers: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
        jumuahEnabled: true,
        jumuahTime: '12:30',
        ramadanSuhoorEnabled: true,
        ramadanIftarEnabled: true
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
                jumuahTime: parsed.jumuahTime || '12:30',
                ramadanSuhoorEnabled: parsed.ramadanSuhoorEnabled !== false,
                ramadanIftarEnabled: parsed.ramadanIftarEnabled !== false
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
                name: "Prayer & Jumu'ah Alerts",
                description: "Scheduled Milan daily prayer and Friday Jumu'ah reminders",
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
                    const h = (entry.date && entry.date.hijri) || {};
                    return {
                        date: g.date || '',
                        hijriMonth: h.month && h.month.number ? Number(h.month.number) : 0,
                        hijriDay: h.day ? parseInt(h.day, 10) : 0,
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

            if (dayEntry.hijriMonth === 9) {
                const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                if (settings.ramadanSuhoorEnabled && dayEntry.Fajr && dayEntry.Fajr.includes(':')) {
                    const [fh, fm] = dayEntry.Fajr.split(':').map((n) => parseInt(n, 10));
                    const suhoorAt = new Date(dmy.year, dmy.month - 1, dmy.day, fh, fm, 0);
                    suhoorAt.setMinutes(suhoorAt.getMinutes() - 30);
                    if (suhoorAt > now && suhoorAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: isIt ? '🌙 Suhoor finisce tra 30 minuti' : '🌙 Suhoor ends in 30 minutes',
                            body: isIt
                                ? `Fajr a Milano alle ${dayEntry.Fajr} · Giorno ${dayEntry.hijriDay || ''} di Ramadan`
                                : `Fajr in Milan at ${dayEntry.Fajr} · Ramadan Day ${dayEntry.hijriDay || ''}`,
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: suhoorAt, allowWhileIdle: true },
                            extra: { route: '/islamic-events/ramadan/index.html#ramadan-calendar' }
                        });
                    }
                }
                if (settings.ramadanIftarEnabled && dayEntry.Maghrib && dayEntry.Maghrib.includes(':')) {
                    const [mh, mm] = dayEntry.Maghrib.split(':').map((n) => parseInt(n, 10));
                    const iftarAt = new Date(dmy.year, dmy.month - 1, dmy.day, mh, mm, 0);
                    iftarAt.setMinutes(iftarAt.getMinutes() - 10);
                    if (iftarAt > now && iftarAt <= cutoff) {
                        scheduled.push({
                            id: idCursor++,
                            title: isIt ? '🌇 Iftar tra 10 minuti' : '🌇 Iftar in 10 minutes',
                            body: isIt
                                ? `Maghrib a Milano alle ${dayEntry.Maghrib} · Prepara il tuo dua`
                                : `Maghrib in Milan at ${dayEntry.Maghrib} · Time for Dua before breaking fast`,
                            channelId: 'asm_prayers',
                            smallIcon: 'ic_stat_asm',
                            iconColor: '#124a61',
                            schedule: { at: iftarAt, allowWhileIdle: true },
                            extra: { route: '/adhkar.html?tab=ramadan' }
                        });
                    }
                }
            }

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

        if (KeepAwake) {
            try {
                if (running) {
                    await KeepAwake.keepAwake();
                } else {
                    await KeepAwake.allowSleep();
                }
            } catch (e) { }
        }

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
                        syncTopBarActionsUI();
                        updateInlinePrayerAlertButton();
        window.addEventListener('asmLanguageChanged', updateInlinePrayerAlertButton);
                        updateOfflinePill(false);
                        renderRecentHalalScansStrip();
                        syncPrayerNotifications({ requestPermission: false });
                    }, 80);
                } else if (key === 'darkMode') {
                    setTimeout(syncTopBarActionsUI, 40);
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
                    triggerHaptic('light');

                    const errorEl = document.getElementById('scanner-error');
                    if (errorEl) errorEl.classList.add('hidden');

                    try {
                        const perm = await BarcodeScanner.requestPermissions();
                        if (!perm || (perm.camera !== 'granted' && perm.camera !== 'limited')) {
                            if (errorEl) {
                                errorEl.textContent = t('cam_denied');
                                errorEl.classList.remove('hidden');
                            }
                            return;
                        }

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
                            triggerHaptic('success');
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
                        if (msg.includes('cancel') || msg.includes('dismiss')) {
                            return;
                        }
                        bypassNativeOnce = true;
                        startBtn.click();
                    }
                },
                true
            );
        }

        ['btn-snap-photo', 'btn-retake-photo'].forEach((btnId) => {
            const camBtn = document.getElementById(btnId);
            if (camBtn && CameraPlugin && !camBtn.dataset.nativePermHooked) {
                camBtn.dataset.nativePermHooked = '1';
                let permVerified = false;
                camBtn.addEventListener(
                    'click',
                    async function (e) {
                        if (permVerified) return;
                        try {
                            const perm = await CameraPlugin.checkPermissions();
                            if (perm && perm.camera === 'granted') {
                                permVerified = true;
                                return;
                            }
                            e.preventDefault();
                            e.stopImmediatePropagation();
                            const req = await CameraPlugin.requestPermissions({ permissions: ['camera'] });
                            if (req && req.camera === 'granted') {
                                permVerified = true;
                                camBtn.click();
                            }
                        } catch (err) { }
                    },
                    true
                );
            }
        });

        initRecentHalalScansUI();
    }

    // ------------------------------------------------------------------
    // Halal Recent Scans Strip (local history for 1-tap grocery re-checks)
    // ------------------------------------------------------------------
    function loadRecentHalalScans() {
        try {
            const arr = JSON.parse(localStorage.getItem(RECENT_HALAL_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (e) {
            return [];
        }
    }

    function saveRecentHalalScan(item) {
        if (!item || !item.code) return;
        try {
            const list = loadRecentHalalScans().filter((x) => x && x.code !== item.code);
            list.unshift(item);
            localStorage.setItem(RECENT_HALAL_KEY, JSON.stringify(list.slice(0, 14)));
        } catch (e) { }
    }

    function renderRecentHalalScansStrip() {
        const cameraTab = document.getElementById('camera-tab');
        if (!cameraTab) return;
        let wrap = document.getElementById('asm-recent-scans-wrap');
        const items = loadRecentHalalScans();
        if (items.length === 0) {
            if (wrap) wrap.remove();
            return;
        }
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'asm-recent-scans-wrap';
            wrap.className = 'asm-recent-scans-wrap';
            cameraTab.appendChild(wrap);
        }
        const escape = (s) =>
            String(s || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');

        wrap.innerHTML = `
            <div class="asm-recent-scans-head">
                <span>${t('recent_scans_title')}</span>
                <button type="button" class="asm-recent-clear-btn" id="asm-recent-clear-btn">${t('recent_scans_clear')}</button>
            </div>
            <div class="asm-recent-scans-list">
                ${items
                    .map((it) => {
                        const dotClass =
                            it.status === 'halal'
                                ? 'is-halal'
                                : it.status === 'mashbuh'
                                ? 'is-mashbuh'
                                : it.status === 'haram'
                                ? 'is-haram'
                                : '';
                        const label = escape((it.name || it.code).slice(0, 26));
                        return `<button type="button" class="asm-recent-chip" data-barcode="${escape(it.code)}">
                            <span class="asm-recent-dot ${dotClass}"></span>
                            <span>${label}</span>
                        </button>`;
                    })
                    .join('')}
            </div>
        `;

        const clearBtn = wrap.querySelector('#asm-recent-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                triggerHaptic('light');
                try {
                    localStorage.removeItem(RECENT_HALAL_KEY);
                } catch (e) { }
                wrap.remove();
            });
        }

        wrap.querySelectorAll('.asm-recent-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                const code = chip.getAttribute('data-barcode');
                if (!code) return;
                triggerHaptic('light');
                const input = document.getElementById('barcode-input');
                if (input) input.value = code;
                if (typeof window.fetchProductByBarcode === 'function') {
                    window.fetchProductByBarcode(code);
                } else if (typeof window.handleBarcodeSubmit === 'function') {
                    window.handleBarcodeSubmit({ preventDefault() {} });
                }
            });
        });
    }

    function initRecentHalalScansUI() {
        renderRecentHalalScansStrip();
        const resultsDiv = document.getElementById('scanner-results');
        if (!resultsDiv || resultsDiv.dataset.recentObserved) return;
        resultsDiv.dataset.recentObserved = '1';

        const observer = new MutationObserver(() => {
            if (resultsDiv.classList.contains('hidden')) return;
            const last = window._lastHalalResult && window._lastHalalResult.product;
            const code =
                (last && (last.code || last.barcode || last._id)) ||
                (document.getElementById('barcode-input') && document.getElementById('barcode-input').value.trim()) ||
                '';
            if (!code || !/^\d{4,32}$/.test(String(code))) return;
            const name = String((last && (last.product_name || last.product_name_it || last.product_name_en)) || code).trim();
            let status = 'unknown';
            if (resultsDiv.querySelector('.status-halal')) status = 'halal';
            else if (resultsDiv.querySelector('.status-mashbuh')) status = 'mashbuh';
            else if (resultsDiv.querySelector('.status-haram')) status = 'haram';

            saveRecentHalalScan({ code: String(code), name: name || String(code), status });
            renderRecentHalalScansStrip();
        });
        observer.observe(resultsDiv, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }

    // ------------------------------------------------------------------
    // Sheets / Modals (More menu & Prayer Notification Settings)
    // ------------------------------------------------------------------
    function setBottomNavSheetState(moreOpen) {
        const nav = document.getElementById('asm-app-bottom-nav');
        if (!nav) return;
        const pageKey = activeTabKey();
        nav.querySelectorAll('.asm-nav-tab').forEach((el) => {
            const key = el.getAttribute('data-tab');
            const shouldActive = moreOpen ? key === 'more' : key === pageKey;
            el.classList.toggle('is-active', shouldActive);
        });
    }

    function closeAllSheets() {
        let closedAny = false;
        document.querySelectorAll('.asm-app-sheet-backdrop.is-open').forEach((el) => {
            el.classList.remove('is-open');
            closedAny = true;
        });
        if (closedAny) setBottomNavSheetState(false);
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
            if (e.target === el) {
                el.classList.remove('is-open');
                setBottomNavSheetState(false);
            }
        });
        document.body.appendChild(el);
        attachSheetSwipeToDismiss(el);
        return el;
    }

    function attachSheetSwipeToDismiss(backdrop) {
        let startY = 0;
        let currentDy = 0;
        let dragging = false;

        backdrop.addEventListener(
            'touchstart',
            (e) => {
                const sheet = backdrop.querySelector('.asm-app-sheet');
                if (!sheet || e.touches.length !== 1 || sheet.scrollTop > 0) {
                    dragging = false;
                    return;
                }
                startY = e.touches[0].clientY;
                currentDy = 0;
                dragging = true;
                sheet.style.transition = 'none';
            },
            { passive: true }
        );

        backdrop.addEventListener(
            'touchmove',
            (e) => {
                if (!dragging || e.touches.length !== 1) return;
                const sheet = backdrop.querySelector('.asm-app-sheet');
                if (!sheet) return;
                const dy = e.touches[0].clientY - startY;
                if (dy <= 0) {
                    currentDy = 0;
                    sheet.style.transform = '';
                    return;
                }
                currentDy = dy;
                sheet.style.transform = `translateY(${dy.toFixed(1)}px)`;
            },
            { passive: true }
        );

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            const sheet = backdrop.querySelector('.asm-app-sheet');
            if (!sheet) return;
            sheet.style.transition = '';
            sheet.style.transform = '';
            if (currentDy >= 82) {
                triggerHaptic('light');
                backdrop.classList.remove('is-open');
                setBottomNavSheetState(false);
            }
            currentDy = 0;
        };

        backdrop.addEventListener('touchend', endDrag, { passive: true });
        backdrop.addEventListener('touchcancel', endDrag, { passive: true });
    }

    function formatSyncLabel() {
        if (navigator.onLine === false) return t('sync_offline');
        const ts = Number(localStorage.getItem(LAST_SYNC_TS_KEY) || '0');
        if (!ts) return t('sync_ready')(null);
        const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
        return t('sync_ready')(mins);
    }

    function openMoreSheet() {
        triggerHaptic('light');
        closeAllSheets();
        const dark = isDarkActive();
        const backdrop = buildBackdrop('asm-more-sheet');
        backdrop.innerHTML = `
            <div class="asm-app-sheet" role="dialog" aria-modal="true" aria-label="${t('more_title')}">
                <div class="asm-sheet-handle"></div>
                <div class="asm-sheet-header">
                    <h3>${t('more_title')}</h3>
                    <button type="button" class="asm-sheet-close" aria-label="Close">&times;</button>
                </div>

                <div class="asm-quick-prefs">
                    <button type="button" class="asm-quick-pref-btn" data-action="open-qibla">
                        <span class="asm-quick-pref-icon asm-quick-pref-icon--qibla">${SVG_QIBLA}</span>
                        <span>${t('pref_qibla')}</span>
                    </button>
                    <button type="button" class="asm-quick-pref-btn" data-action="toggle-theme">
                        <span class="asm-quick-pref-icon" id="asm-more-theme-icon">${dark ? SVG_SUN : SVG_MOON}</span>
                        <span id="asm-more-theme-label">${dark ? t('pref_light') : t('pref_dark')}</span>
                    </button>
                    <button type="button" class="asm-quick-pref-btn" data-action="toggle-lang">
                        <span class="asm-quick-pref-icon">${SVG_GLOBE}</span>
                        <span>${t('pref_lang')}</span>
                    </button>
                </div>

                <div class="asm-more-grid">
                    <button type="button" class="asm-more-tile asm-more-tile--accent" data-action="open-alerts">
                        <span class="asm-more-tile-icon">${SVG_BELL}</span>
                        <span>${t('more_alerts')}</span>
                    </button>
                    <a href="/widgets.html" class="asm-more-tile asm-more-tile--accent">
                        <span class="asm-more-tile-icon"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></svg></span>
                        <span>${t('more_widgets')}</span>
                    </a>
                    <a href="/adhkar.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">${SVG_ADHKAR}</span>
                        <span>${t('more_adhkar')}</span>
                    </a>
                    <a href="/support.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">${SVG_IMAM}</span>
                        <span>${t('more_imam')}</span>
                    </a>
                    <a href="/gallery.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">${SVG_GALLERY}</span>
                        <span>${t('more_gallery')}</span>
                    </a>
                    <a href="/register.html" class="asm-more-tile">
                        <span class="asm-more-tile-icon">${SVG_JOIN}</span>
                        <span>${t('more_join')}</span>
                    </a>
                    <button type="button" class="asm-more-tile" data-action="open-quran">
                        <span class="asm-more-tile-icon">${SVG_QURAN}</span>
                        <span>${t('more_quran')} ↗</span>
                    </button>
                    <button type="button" class="asm-more-tile" data-action="share-app">
                        <span class="asm-more-tile-icon">${SVG_SHARE}</span>
                        <span>${t('share_app')}</span>
                    </button>
                </div>

                <div class="asm-sync-card">
                    <span class="asm-sync-status-wrap" id="asm-sync-status-label">${SVG_CLOUD}<span>${formatSyncLabel()}</span></span>
                    <button type="button" class="asm-sync-btn" id="asm-sync-now-btn">${t('sync_btn')}</button>
                </div>

                <div class="asm-more-links">
                    <a href="/privacy.html">${t('more_privacy')}</a>
                    <span>•</span>
                    <a href="/terms.html">${t('more_terms')}</a>
                    <span>•</span>
                    <a href="/halal-terms.html">${t('more_halal_terms')}</a>
                    <span>•</span>
                    <span id="asm-more-version">v${appDisplayVersion}</span>
                </div>
            </div>
        `;

        backdrop.querySelector('.asm-sheet-close').addEventListener('click', () => {
            backdrop.classList.remove('is-open');
            setBottomNavSheetState(false);
        });
        backdrop.querySelector('[data-action="open-qibla"]').addEventListener('click', openAppQiblaModal);
        backdrop.querySelector('[data-action="toggle-theme"]').addEventListener('click', () => {
            toggleAppDarkMode();
            const nowDark = isDarkActive();
            const iconEl = backdrop.querySelector('#asm-more-theme-icon');
            const labelEl = backdrop.querySelector('#asm-more-theme-label');
            if (iconEl) iconEl.innerHTML = nowDark ? SVG_SUN : SVG_MOON;
            if (labelEl) labelEl.textContent = nowDark ? t('pref_light') : t('pref_dark');
        });
        backdrop.querySelector('[data-action="toggle-lang"]').addEventListener('click', () => {
            toggleAppLanguage();
            backdrop.classList.remove('is-open');
            setTimeout(openMoreSheet, 90);
        });
        backdrop.querySelector('[data-action="open-alerts"]').addEventListener('click', () => {
            triggerHaptic('light');
            openPrayerAlertsSheet();
        });
        backdrop.querySelector('[data-action="open-quran"]').addEventListener('click', () => {
            triggerHaptic('light');
            backdrop.classList.remove('is-open');
            openExternalUrl('https://quran.asmpolimi.it');
        });
        backdrop.querySelector('[data-action="share-app"]').addEventListener('click', () => {
            triggerHaptic('light');
            backdrop.classList.remove('is-open');
            nativeShare({
                title: 'ASM Polimi',
                text: t('share_app_text'),
                url: 'https://asmpolimi.it'
            });
        });

        const syncBtn = backdrop.querySelector('#asm-sync-now-btn');
        const syncLbl = backdrop.querySelector('#asm-sync-status-label');
        if (syncBtn) {
            syncBtn.addEventListener('click', async () => {
                triggerHaptic('light');
                syncBtn.disabled = true;
                const ok = await warmOfflineCaches({ force: true });
                syncBtn.disabled = false;
                if (syncLbl) syncLbl.innerHTML = `${SVG_CLOUD}<span>${formatSyncLabel()}</span>`;
                if (ok) {
                    triggerHaptic('success');
                    showToast(t('sync_done'), 2000);
                }
            });
        }

        requestAnimationFrame(() => {
            backdrop.classList.add('is-open');
            if (backdrop.id === 'asm-more-sheet') {
                setBottomNavSheetState(true);
            }
        });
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
                    <h3><span class="asm-sheet-title-icon">${SVG_BELL}</span><span>${t('notif_title')}</span></h3>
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
                    <span class="asm-sheet-section-label">${t('notif_timing')}</span>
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
                    <span class="asm-sheet-section-label">${t('notif_prayers')}</span>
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

                <div class="asm-notif-row">
                    <div class="asm-notif-label">
                        <strong>${t('notif_ramadan_suhoor')}</strong>
                        <small>${t('notif_ramadan_suhoor_sub')}</small>
                    </div>
                    <label class="asm-switch">
                        <input type="checkbox" id="asm-notif-rm-suhoor" ${settings.ramadanSuhoorEnabled ? 'checked' : ''}>
                        <span class="asm-switch-slider"></span>
                    </label>
                </div>

                <div class="asm-notif-row">
                    <div class="asm-notif-label">
                        <strong>${t('notif_ramadan_iftar')}</strong>
                        <small>${t('notif_ramadan_iftar_sub')}</small>
                    </div>
                    <label class="asm-switch">
                        <input type="checkbox" id="asm-notif-rm-iftar" ${settings.ramadanIftarEnabled ? 'checked' : ''}>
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

        backdrop.querySelector('.asm-sheet-close').addEventListener('click', () => {
            backdrop.classList.remove('is-open');
            setBottomNavSheetState(false);
        });

        backdrop.querySelector('#asm-notif-master').addEventListener('change', (e) => {
            triggerHaptic('light');
            draft.enabled = !!e.target.checked;
        });

        backdrop.querySelector('#asm-notif-jumuah').addEventListener('change', (e) => {
            triggerHaptic('light');
            draft.jumuahEnabled = !!e.target.checked;
        });

        backdrop.querySelector('#asm-notif-rm-suhoor').addEventListener('change', (e) => {
            triggerHaptic('light');
            draft.ramadanSuhoorEnabled = !!e.target.checked;
        });

        backdrop.querySelector('#asm-notif-rm-iftar').addEventListener('change', (e) => {
            triggerHaptic('light');
            draft.ramadanIftarEnabled = !!e.target.checked;
        });

        backdrop.querySelectorAll('.asm-offset-pill').forEach((btn) => {
            btn.addEventListener('click', () => {
                triggerHaptic('light');
                draft.offsetMin = parseInt(btn.getAttribute('data-offset'), 10) || 0;
                backdrop.querySelectorAll('.asm-offset-pill').forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
            });
        });

        backdrop.querySelectorAll('.asm-prayer-chip').forEach((btn) => {
            btn.addEventListener('click', () => {
                triggerHaptic('light');
                const name = btn.getAttribute('data-prayer');
                draft.prayers[name] = !draft.prayers[name];
                btn.classList.toggle('is-enabled', draft.prayers[name]);
                btn.lastElementChild.textContent = draft.prayers[name] ? '✓' : '—';
            });
        });

        backdrop.querySelector('#asm-notif-test-btn').addEventListener('click', async () => {
            triggerHaptic('light');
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
                triggerHaptic('light');
                setStatus(t('notif_disabled'), false);
            } else if (result.ok) {
                triggerHaptic('success');
                setStatus(t('notif_scheduled')(result.count), false);
            } else {
                setStatus('Could not schedule alerts right now. Please try again online.', true);
            }
        });

        requestAnimationFrame(() => {
            backdrop.classList.add('is-open');
            if (backdrop.id === 'asm-more-sheet') {
                setBottomNavSheetState(true);
            }
        });
    }

    // ------------------------------------------------------------------
    // Inline "Alerts" shortcut button inside Prayer Times / Jumu'ah pages
    // ------------------------------------------------------------------
    function updateInlinePrayerAlertButton() {
        const existing = document.getElementById('asm-inline-prayer-alert-btn');
        if (existing) {
            existing.innerHTML = `${SVG_BELL}<span>${t('notif_btn_label')}</span>`;
            return;
        }
        const sectionHeader =
            document.querySelector('#prayer-times .section-header') ||
            document.querySelector('#daily-prayers .section-header') ||
            document.querySelector('.jumuah-header');
        if (!sectionHeader) return;

        const wrap = document.createElement('div');
        wrap.style.cssText = 'margin-top: 0.65rem; display: flex; justify-content: center;';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'asm-inline-prayer-alert-btn';
        btn.className = 'asm-prayer-alert-trigger';
        btn.innerHTML = `${SVG_BELL}<span>${t('notif_btn_label')}</span>`;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerHaptic('light');
            openPrayerAlertsSheet();
        });
        wrap.appendChild(btn);
        sectionHeader.appendChild(wrap);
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
            <a href="/index.html" data-tab="home" class="asm-nav-tab ${active === 'home' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_home')}</span>
            </a>
            <a href="/halal.html" data-tab="halal" class="asm-nav-tab ${active === 'halal' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 8v8M12 8v8M16 8v8"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_halal')}</span>
            </a>
            <a href="/events.html" data-tab="events" class="asm-nav-tab ${active === 'events' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2.5v3.5M8 2.5v3.5M3 9.5h18"/><circle cx="8.5" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_events')}</span>
            </a>
            <a href="/jumuah.html" data-tab="jumuah" class="asm-nav-tab ${active === 'jumuah' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M12 3c-1.2 2.2-5 4-5 7.8V20h10v-9.2C17 7 13.2 5.2 12 3Z"/><path d="M3 20h18"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/><path d="M4.5 20v-7.5M19.5 20v-7.5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_jumuah')}</span>
            </a>
            <button type="button" data-tab="more" class="asm-nav-tab ${active === 'more' ? 'is-active' : ''}" id="asm-tab-more-btn">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><circle cx="17" cy="17" r="3.5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_more')}</span>
            </button>
        `;
        nav.querySelectorAll('a.asm-nav-tab').forEach((a) => {
            a.addEventListener('click', (e) => {
                triggerHaptic('light');
                const tabKey = a.getAttribute('data-tab');
                if (isShellRoot && window.ASMShell && tabKey) {
                    e.preventDefault();
                    closeAllSheets();
                    window.ASMShell.switchTab(tabKey);
                    return;
                }
                if (tabKey && tabKey === activeTabKey()) {
                    e.preventDefault();
                    closeAllSheets();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
        const moreBtn = nav.querySelector('#asm-tab-more-btn');
        if (moreBtn) {
            moreBtn.addEventListener('click', () => {
                const existing = document.getElementById('asm-more-sheet');
                if (existing && existing.classList.contains('is-open')) {
                    closeAllSheets();
                } else {
                    openMoreSheet();
                }
            });
        }
    }

    // ------------------------------------------------------------------
    // Resolve extensionless routes for Capacitor's WebViewLocalServer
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
        'halal-terms',
        'widgets'
    ]);

    function resolveInternalAppUrl(rawUrl) {
        if (!rawUrl) return null;
        try {
            const url = new URL(rawUrl, window.location.href);
            if (url.hostname !== APP_HOST || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
                return null;
            }
            const pathname = url.pathname || '/';
            const cleanNoTrail = pathname.replace(/\/+$/, '') || '/';
            if (cleanNoTrail === '/') return null;

            const single = cleanNoTrail.slice(1);
            const lastSeg = single.split('/').pop() || '';
            if (lastSeg.includes('.')) return null;

            let targetPath = null;
            let extraSearch = '';
            if (KNOWN_HTML_ROUTES.has(single)) {
                targetPath = `/${single}.html`;
            } else if (/^event\/([^/]+)$/i.test(single)) {
                const slugMatch = single.match(/^event\/([^/]+)$/i);
                const slugVal = slugMatch ? slugMatch[1] : '';
                targetPath = '/event.html';
                const sp = new URLSearchParams(url.search);
                if (slugVal && !sp.has('slug')) sp.set('slug', slugVal);
                const qs = sp.toString();
                extraSearch = qs ? `?${qs}` : '';
                return `${targetPath}${extraSearch}${url.hash}`;
            } else if (/^islamic-events\/[^/]+$/i.test(single)) {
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
                const shellApi = isShellRoot ? window.ASMShell : (isInShell && window.parent ? window.parent.ASMShell : null);
                if (resolved) {
                    e.preventDefault();
                    closeAllSheets();
                    if (shellApi) {
                        shellApi.routeUrl(resolved);
                    } else {
                        window.location.href = resolved;
                    }
                    return;
                }
                if (href.startsWith('/')) {
                    if (shellApi) {
                        e.preventDefault();
                        closeAllSheets();
                        shellApi.routeUrl(href);
                    }
                    return;
                }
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
    // Native Share Sheet & Reliable Ticket QR Saving
    // ------------------------------------------------------------------
    function toPublicShareUrl(rawUrl) {
        if (!rawUrl) return undefined;
        try {
            const u = new URL(rawUrl, window.location.href);
            if (u.hostname === APP_HOST) {
                u.protocol = 'https:';
                u.hostname = 'asmpolimi.it';
                u.port = '';
                let p = u.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
                if (p === '/index') p = '/';
                const sp = new URLSearchParams(u.search);
                if (p === '/event' && sp.has('slug')) {
                    const slug = sp.get('slug');
                    sp.delete('slug');
                    p = `/event/${encodeURIComponent(slug)}`;
                    const rem = sp.toString();
                    u.search = rem ? `?${rem}` : '';
                }
                u.pathname = p || '/';
            }
            return u.href;
        } catch (e) {
            return rawUrl;
        }
    }

    async function nativeShare(data) {
        try {
            if (SharePlugin && typeof SharePlugin.share === 'function') {
                await SharePlugin.share({
                    title: data.title || 'ASM Polimi',
                    text: data.text || '',
                    url: toPublicShareUrl(data.url),
                    files: data.files || undefined,
                    dialogTitle: data.title || 'Share'
                });
                return true;
            }
        } catch (e) {
            const msg = String((e && (e.message || e)) || '').toLowerCase();
            if (msg.includes('cancel')) return true;
        }
        return false;
    }

    function installNativeSharePolyfill() {
        if (!SharePlugin || typeof SharePlugin.share !== 'function') return;
        try {
            navigator.share = async function (data) {
                const payload = data || {};
                await SharePlugin.share({
                    title: payload.title || document.title || 'ASM Polimi',
                    text: payload.text || '',
                    url: toPublicShareUrl(payload.url || window.location.href),
                    dialogTitle: payload.title || 'Share'
                });
            };
        } catch (e) { }
    }

    async function blobToBase64Data(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const res = String(reader.result || '');
                const comma = res.indexOf(',');
                resolve(comma >= 0 ? res.slice(comma + 1) : res);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    async function renderTicketCardBase64(info) {
        const img = info && info.qrImgEl && info.qrImgEl.complete && info.qrImgEl.naturalWidth > 0
            ? info.qrImgEl
            : null;
        if (!img) return null;
        try {
            const canvas = document.createElement('canvas');
            canvas.width = 760;
            canvas.height = 980;
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;

            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, 760, 980);
            ctx.fillStyle = '#124a61';
            ctx.fillRect(40, 40, 680, 170);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText('ASM POLIMI • EVENT PASS', 76, 92);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 30px sans-serif';
            ctx.fillText(String(info.eventTitle || 'ASM Event').slice(0, 38), 76, 140);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '18px sans-serif';
            ctx.fillText(String(info.eventDetails || '').slice(0, 54), 76, 178);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(40, 210, 680, 720);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.strokeRect(40, 40, 680, 890);

            ctx.drawImage(img, 170, 260, 420, 420);

            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.font = 'bold 28px sans-serif';
            ctx.fillText(String(info.personLabel || info.attendeeName || '').slice(0, 40), 380, 740);
            if (info.codeLabel || info.token) {
                ctx.fillStyle = '#475569';
                ctx.font = 'bold 22px monospace';
                ctx.fillText(String(info.codeLabel || info.token), 380, 785);
            }
            ctx.fillStyle = '#64748b';
            ctx.font = '17px sans-serif';
            ctx.fillText('Present this QR code at ASM Polimi check-in', 380, 855);

            const dataUrl = canvas.toDataURL('image/png');
            const comma = dataUrl.indexOf(',');
            return comma >= 0 ? dataUrl.slice(comma + 1) : null;
        } catch (e) {
            return null;
        }
    }

    async function saveTicketImageNative(info) {
        if (!info || (!info.qrUrl && !info.qrImgEl)) return 'error';
        try {
            const safeToken = String(info.token || 'ticket').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'ticket';
            const filename = `ASM-Ticket-${safeToken}.png`;

            let base64 = await renderTicketCardBase64(info);
            if (!base64 && info.qrUrl) {
                const res = await fetch(info.qrUrl);
                if (!res.ok) throw new Error('QR fetch failed');
                const blob = await res.blob();
                base64 = await blobToBase64Data(blob);
            }
            if (!base64) throw new Error('Ticket render unavailable');

            if (FilesystemPlugin && typeof FilesystemPlugin.writeFile === 'function') {
                // Save permanent copy to Documents/
                try {
                    await FilesystemPlugin.writeFile({
                        path: filename,
                        data: base64,
                        directory: 'DOCUMENTS'
                    });
                } catch (e) { }

                // Write temp file in Cache/ and open native Share sheet so user can Save to Photos or share
                const cacheRes = await FilesystemPlugin.writeFile({
                    path: filename,
                    data: base64,
                    directory: 'CACHE'
                });
                triggerHaptic('success');
                showToast(t('ticket_saved_native'), 3200);
                if (SharePlugin && cacheRes && cacheRes.uri) {
                    await SharePlugin.share({
                        title: info.eventTitle || 'ASM Polimi Ticket',
                        text: [info.eventTitle, info.eventDetails, info.personLabel].filter(Boolean).join('\n'),
                        files: [cacheRes.uri],
                        dialogTitle: 'Save or Share Ticket'
                    }).catch(() => {});
                }
                return 'downloaded';
            }
        } catch (err) {
            showToast(t('ticket_save_fail'), 2800);
            return 'error';
        }
        return 'error';
    }

    function installNativeTicketSaver() {
        const path = (window.location.pathname || '').toLowerCase();
        if (!path.includes('ticket') && !path.includes('event-register')) return;
        const applyOverride = () => {
            if (window.saveEventTicketImage && window.saveEventTicketImage._asmNativeWrapped) return;
            const wrapped = async function (info) {
                return saveTicketImageNative(info);
            };
            wrapped._asmNativeWrapped = true;
            window.saveEventTicketImage = wrapped;
        };
        applyOverride();
        setTimeout(applyOverride, 300);
        setTimeout(applyOverride, 1200);
    }

    // ------------------------------------------------------------------
    // Push Notifications (Firebase / FCM — safely optional if unconfigured)
    // ------------------------------------------------------------------
    let pushListenersBound = false;

    async function initPushNotifications(requestIfNeeded) {
        if (!PushNotifications) return { ok: false, reason: 'unavailable' };
        try {
            if (!pushListenersBound && typeof PushNotifications.addListener === 'function') {
                pushListenersBound = true;
                PushNotifications.addListener('registration', (token) => {
                    if (token && token.value) {
                        try {
                            localStorage.setItem(FCM_TOKEN_KEY, token.value);
                        } catch (e) { }
                    }
                });
                PushNotifications.addListener('registrationError', () => {
                    // Safely ignore when google-services.json is not bundled yet
                });
                PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
                    const data =
                        (notification && notification.notification && notification.notification.data) || {};
                    const target = data.route || data.url;
                    if (target && typeof target === 'string') {
                        handleIncomingDeepLink(target);
                    }
                });
            }

            let perm = await PushNotifications.checkPermissions();
            if (perm.receive !== 'granted') {
                if (!requestIfNeeded) return { ok: false, reason: 'prompt' };
                perm = await PushNotifications.requestPermissions();
            }
            if (perm.receive !== 'granted') {
                return { ok: false, reason: 'denied' };
            }
            await PushNotifications.register();
            try {
                localStorage.setItem(PUSH_OPT_IN_KEY, '1');
            } catch (e) { }
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: 'error' };
        }
    }

    // ------------------------------------------------------------------
    // Android App Links / Deep Linking handler
    // ------------------------------------------------------------------
    function handleIncomingDeepLink(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return;
        try {
            const url = new URL(rawUrl, `https://${APP_HOST}`);
            const isAsmHost =
                url.hostname === APP_HOST ||
                url.hostname === 'asmpolimi.it' ||
                url.hostname === 'www.asmpolimi.it';
            if (!isAsmHost) {
                if (url.protocol === 'https:' || url.protocol === 'http:') {
                    openExternalUrl(url.href);
                }
                return;
            }
            const cleanPath = (url.pathname || '/').replace(/\/+$/, '') || '/';
            const resolved = cleanPath === '/'
                ? `/home.html${url.search}${url.hash}`
                : (resolveInternalAppUrl(`https://${APP_HOST}${url.pathname}${url.search}${url.hash}`) || `${url.pathname}${url.search}${url.hash}`);
            if (isShellRoot && window.ASMShell) {
                window.ASMShell.routeUrl(resolved);
            } else {
                window.location.href = resolved;
            }
        } catch (e) { }
    }

    // ------------------------------------------------------------------
    // Native Android lifecycle: StatusBar, SplashScreen, Back Button, Deep Links
    // ------------------------------------------------------------------
    let lastBackPressTs = 0;

    function initNativeLifecycle() {
        syncNativeStatusBarTheme();
        if (SplashScreenPlugin) {
            setTimeout(() => SplashScreenPlugin.hide().catch(() => {}), 220);
        }

        if (AppPlugin && typeof AppPlugin.getInfo === 'function') {
            AppPlugin.getInfo()
                .then((info) => {
                    if (info && info.version) {
                        appDisplayVersion = info.version;
                        const verEl = document.getElementById('asm-more-version');
                        if (verEl) verEl.textContent = `v${appDisplayVersion}`;
                    }
                })
                .catch(() => {});
        }

        if (AppPlugin && typeof AppPlugin.addListener === 'function') {
            AppPlugin.addListener('backButton', ({ canGoBack }) => {
                if (closeAllSheets()) return;
                if (isShellRoot && window.ASMShell && window.ASMShell.handleBackPress()) {
                    return;
                }
                const studyPanel = document.getElementById('study-mode-panel');
                if (studyPanel && studyPanel.classList.contains('study-fullscreen')) {
                    const fsBtn = document.getElementById('study-fullscreen-btn');
                    if (fsBtn) fsBtn.click();
                    else studyPanel.classList.remove('study-fullscreen');
                    return;
                }
                const lightbox = document.getElementById('gallery-lightbox');
                if (lightbox && lightbox.classList.contains('show')) {
                    const lbClose = lightbox.querySelector('.lightbox-close');
                    if (lbClose) lbClose.click();
                    else {
                        lightbox.classList.remove('show');
                        document.body.style.overflow = '';
                    }
                    return;
                }
                const privacyModal = document.getElementById('privacy-notice-modal');
                if (privacyModal && privacyModal.classList.contains('active')) {
                    const pmClose = privacyModal.querySelector('.close-privacy-modal-btn, .qibla-modal-close');
                    if (pmClose) pmClose.click();
                    else {
                        privacyModal.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                    return;
                }
                const qibla = document.getElementById('qibla-modal');
                if (qibla && qibla.classList.contains('active')) {
                    const closeBtn = qibla.querySelector('.close-qibla-modal-btn');
                    if (closeBtn) closeBtn.click();
                    else qibla.classList.remove('active');
                    return;
                }
                const isHome = activeTabKey() === 'home' && !window.location.hash;
                if (!isHome && canGoBack && window.history.length > 1) {
                    window.history.back();
                    return;
                }
                const now = Date.now();
                if (now - lastBackPressTs < 2000) {
                    AppPlugin.exitApp();
                } else {
                    lastBackPressTs = now;
                    showToast(t('exit_hint'), 1800);
                }
            });

            AppPlugin.addListener('appUrlOpen', ({ url }) => {
                if (url) handleIncomingDeepLink(url);
            });

            // Handle cold-start deep links (e.g. tapping a Quick Actions or Daily Ayah widget while app is closed)
            if (typeof AppPlugin.getLaunchUrl === 'function') {
                AppPlugin.getLaunchUrl()
                    .then((res) => {
                        const launchUrl = res && res.url;
                        if (!launchUrl) return;
                        try {
                            const lastKey = 'asm_last_launch_url_v1';
                            if (sessionStorage.getItem(lastKey) === launchUrl) return;
                            sessionStorage.setItem(lastKey, launchUrl);
                        } catch (e) { }
                        handleIncomingDeepLink(launchUrl);
                    })
                    .catch(() => {});
            }

            AppPlugin.addListener('appStateChange', ({ isActive }) => {
                if (isActive) {
                    syncPrayerNotifications({ requestPermission: false });
                    syncStudyNativeState();
                    warmOfflineCaches({ force: false });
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
                    const resolved = resolveInternalAppUrl(route) || route;
                    if (isShellRoot && window.ASMShell) {
                        window.ASMShell.routeUrl(resolved);
                    } else {
                        window.location.href = resolved;
                    }
                }
            });
        }
    }

    // ------------------------------------------------------------------
    // Shimmer Skeleton Loaders for Async Events & Prayer Times
    // ------------------------------------------------------------------
    function initSkeletonLoaders() {
        const eventsBox = document.getElementById('dynamic-events-container');
        if (eventsBox && eventsBox.children.length === 0) {
            eventsBox.innerHTML = `
                <div class="asm-skeleton-card" aria-hidden="true">
                    <div class="asm-skeleton-line asm-skeleton-pill"></div>
                    <div class="asm-skeleton-line asm-skeleton-title"></div>
                    <div class="asm-skeleton-line asm-skeleton-text"></div>
                    <div class="asm-skeleton-line asm-skeleton-text short"></div>
                </div>
                <div class="asm-skeleton-card" aria-hidden="true">
                    <div class="asm-skeleton-line asm-skeleton-pill"></div>
                    <div class="asm-skeleton-line asm-skeleton-title"></div>
                    <div class="asm-skeleton-line asm-skeleton-text"></div>
                    <div class="asm-skeleton-line asm-skeleton-text short"></div>
                </div>
            `;
        }

        const prayerEls = document.querySelectorAll('.prayer-time');
        prayerEls.forEach((el) => {
            if ((el.textContent || '').includes('--:--')) {
                el.classList.add('asm-time-skeleton');
                const obs = new MutationObserver(() => {
                    if (!(el.textContent || '').includes('--:--')) {
                        el.classList.remove('asm-time-skeleton');
                        obs.disconnect();
                    }
                });
                obs.observe(el, { childList: true, characterData: true, subtree: true });
                setTimeout(() => {
                    el.classList.remove('asm-time-skeleton');
                    obs.disconnect();
                }, 6000);
            }
        });
    }

    // ------------------------------------------------------------------
    // App-First Dashboard Home (replaces tall web hero with native dashboard)
    // ------------------------------------------------------------------
    function initAppDashboardHome() {
        const p = (window.location.pathname || '/').toLowerCase();
        if (!p.endsWith('/home.html') && p !== '/' && !p.endsWith('/index.html')) return;
        if (isShellRoot) return;
        const hero = document.getElementById('home');
        const prayerSec = document.getElementById('prayer-times');
        if (!hero || !prayerSec || document.getElementById('asm-dash-header')) return;

        document.body.classList.add('asm-dashboard-home');
        const isIt = getLang() === 'it';

        const dash = document.createElement('section');
        dash.id = 'asm-dash-header';
        dash.className = 'asm-dash-wrap';
        dash.innerHTML = `
            <div class="asm-dash-card">
                <div class="asm-dash-top">
                    <div>
                        <div class="asm-dash-greeting" id="asm-dash-greeting">${isIt ? 'Assalamu Alaikum' : 'Assalamu Alaikum'}</div>
                        <div class="asm-dash-sub" id="asm-dash-hijri">Milan · Politecnico di Milano</div>
                    </div>
                    <button type="button" class="asm-dash-study-btn" id="asm-dash-study-btn">
                        🍅 <span>${isIt ? 'Studio' : 'Study Mode'}</span>
                    </button>
                </div>
                <div class="asm-dash-next-row">
                    <div class="asm-dash-next-left">
                        <span class="asm-dash-dot"></span>
                        <span class="asm-dash-next-lbl">${isIt ? 'Prossima:' : 'Next Prayer:'}</span>
                        <strong id="asm-dash-prayer-name">--</strong>
                    </div>
                    <span class="asm-dash-countdown" id="asm-dash-prayer-cd">--:--</span>
                </div>
            </div>

            <div class="asm-dash-quick-grid">
                <a href="/halal.html" class="asm-dash-quick-tile asm-dash-quick-tile--accent">
                    <span class="asm-dash-q-ic">🥗</span>
                    <span>${isIt ? 'Scanner Halal' : 'Halal Scanner'}</span>
                </a>
                <a href="/jumuah.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">🕌</span>
                    <span>Jumu'ah</span>
                </a>
                <a href="/adhkar.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">📿</span>
                    <span>Adhkar</span>
                </a>
                <a href="/events.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">📅</span>
                    <span>${isIt ? 'Eventi' : 'Events'}</span>
                </a>
                <a href="/support.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">💬</span>
                    <span>${isIt ? "Chiedi all'Imam" : 'Ask an Imam'}</span>
                </a>
                <a href="/register.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">🤝</span>
                    <span>${isIt ? 'Unisciti' : 'Join Us'}</span>
                </a>
            </div>
        `;

        // Place Dashboard right after hidden #home, then reorder sections for daily student utility
        hero.insertAdjacentElement('afterend', dash);
        const ayahSec = document.getElementById('daily-ayah-section');
        const eventsSec = document.getElementById('events');
        const islamicSec = document.getElementById('islamic-events');

        let cursor = dash;
        [prayerSec, ayahSec, eventsSec, islamicSec].forEach((sec) => {
            if (sec && sec.parentNode) {
                cursor.insertAdjacentElement('afterend', sec);
                cursor = sec;
            }
        });

        // Tuck static website marketing sections into a clean collapsible "About ASM Polimi" card
        const aboutSecs = ['about', 'services', 'leadership', 'contact']
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        if (aboutSecs.length > 0) {
            const accordion = document.createElement('details');
            accordion.className = 'asm-about-accordion';
            accordion.innerHTML = `<summary class="asm-about-summary"><span>ℹ️ ${isIt ? 'Chi Siamo · ASM Polimi' : 'About ASM Polimi & Contact'}</span><span class="asm-about-chev">▾</span></summary>`;
            const inner = document.createElement('div');
            inner.className = 'asm-about-body';
            aboutSecs.forEach((sec) => inner.appendChild(sec));
            accordion.appendChild(inner);
            cursor.insertAdjacentElement('afterend', accordion);
        }

        // Mirror live prayer & Hijri updates from #home into the Dashboard card
        const syncDashMirror = () => {
            const n = document.getElementById('hero-next-prayer-name');
            const c = document.getElementById('hero-next-prayer-countdown');
            const h = document.getElementById('hero-hijri-short');
            const dn = document.getElementById('asm-dash-prayer-name');
            const dc = document.getElementById('asm-dash-prayer-cd');
            const dh = document.getElementById('asm-dash-hijri');
            if (n && dn && n.textContent) dn.textContent = n.textContent.trim();
            if (c && dc && c.textContent) dc.textContent = c.textContent.trim();
            if (h && dh && h.textContent && h.textContent.trim()) {
                dh.textContent = `${h.textContent.trim()} · Milan`;
            }
        };
        syncDashMirror();
        const obs = new MutationObserver(syncDashMirror);
        obs.observe(hero, { childList: true, characterData: true, subtree: true });

        // Wire Study Mode pill to the real Study Mode toggle
        const studyBtn = document.getElementById('asm-dash-study-btn');
        if (studyBtn) {
            studyBtn.addEventListener('click', () => {
                triggerHaptic('light');
                const realBtn = document.getElementById('hero-study-mode-pill') || document.getElementById('study-mode-toggle-btn');
                if (realBtn) realBtn.click();
            });
        }

        // Notify outer shell when Study Mode enters/exits fullscreen
        const studyPanel = document.getElementById('study-mode-panel');
        if (studyPanel && isInShell && window.parent && window.parent.ASMShell) {
            const fsObs = new MutationObserver(() => {
                window.parent.ASMShell.setFullscreen(studyPanel.classList.contains('study-fullscreen'));
            });
            fsObs.observe(studyPanel, { attributes: true, attributeFilter: ['class'] });
        }
    }

    // ------------------------------------------------------------------
    // Boot
    // ------------------------------------------------------------------
    function boot() {
        installNativeSharePolyfill();
        installNativeTicketSaver();

        if (isShellRoot) {
            // Outer persistent 4-tab shell owns top-bar actions, bottom dock, and native lifecycle
            const langBtn = document.getElementById('asm-top-lang-btn');
            if (langBtn) langBtn.addEventListener('click', toggleAppLanguage);
            const themeBtn = document.getElementById('asm-top-theme-btn');
            if (themeBtn) themeBtn.addEventListener('click', toggleAppDarkMode);
            syncTopBarActionsUI();
            renderBottomNav();
            initConnectivityWatcher();
            bindExternalLinks();
            initNativeLifecycle();
            syncStudyNativeState();
            syncPrayerNotifications({ requestPermission: false });
            if (localStorage.getItem(PUSH_OPT_IN_KEY) === '1') {
                initPushNotifications(false);
            }
            setTimeout(() => warmOfflineCaches({ force: false }), 1800);
            return;
        }

        if (!isInShell) {
            renderTopBarActions();
            initTopBarScrollElevation();
            renderBottomNav();
            initConnectivityWatcher();
            initNativeLifecycle();
        }

        initAppDashboardHome();
        initSkeletonLoaders();
        initKeyboardBottomBarAutoHide();
        updateInlinePrayerAlertButton();
        window.addEventListener('asmLanguageChanged', updateInlinePrayerAlertButton);
        initPullToRefresh();
        initHalalNativeScanner();
        bindExternalLinks();
        hookStudyStorageChanges();
        syncStudyNativeState();
        if (!isInShell) {
            syncPrayerNotifications({ requestPermission: false });
            if (localStorage.getItem(PUSH_OPT_IN_KEY) === '1') {
                initPushNotifications(false);
            }
            setTimeout(syncTopBarActionsUI, 120);
            setTimeout(() => warmOfflineCaches({ force: false }), 1800);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    window.ASMNativeApp = {
        openPrayerAlertsSheet,
        openMoreSheet,
        openAppQiblaModal,
        nativeShare,
        saveTicketImageNative,
        initPushNotifications,
        warmOfflineCaches,
        syncPrayerNotifications,
        syncStudyNativeState
    };
})();
