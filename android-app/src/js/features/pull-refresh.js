// Passive pull-to-refresh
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

