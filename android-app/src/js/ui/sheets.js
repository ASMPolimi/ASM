// Bottom sheets (More menu & Prayer Alerts)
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

