// Study Mode KeepAwake + completion notification + storage hook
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

