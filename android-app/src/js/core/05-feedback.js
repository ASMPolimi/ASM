// Toast & offline/online status pill + connectivity watcher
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

