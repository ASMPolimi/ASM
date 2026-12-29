// Optional Firebase Cloud Messaging setup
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

