// App Links, deep links, StatusBar, SplashScreen, backButton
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

