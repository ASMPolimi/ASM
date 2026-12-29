// Inline Alerts button on Prayer/Jumuah pages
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

