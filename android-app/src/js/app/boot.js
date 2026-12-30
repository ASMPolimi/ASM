// Entry point and window.ASMNativeApp export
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
        initSegmentedTabs();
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
        showToast,
        nativeShare,
        saveImageBlob,
        saveTicketImageNative,
        initPushNotifications,
        warmOfflineCaches,
        syncPrayerNotifications,
        syncStudyNativeState
    };
