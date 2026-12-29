// Shell detection, Capacitor plugin refs, constants, app version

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

