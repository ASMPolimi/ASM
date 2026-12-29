/* Widget Gallery Interactions */
(function () {
    'use strict';

    const DAYS_AR = ['الأَحَدُ', 'الإِثْنَيْنُ', 'الثُّلَاثَاءُ', 'الأَرْبِعَاءُ', 'الخَمِيسُ', 'الجُمُعَةُ', 'السَّبْتُ'];
    const MONTHS_AR = ['يَنَايِر', 'فِبْرَايِر', 'مَارِس', 'أَبْرِيل', 'مَايُو', 'يُونْيُو', 'يُولْيُو', 'أَغُسْطُس', 'سِبْتَمْبِر', 'أُكْتُوبَر', 'نُوفَمْبِر', 'دِيسَمْبِر'];
    const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    const now = new Date();
    const dayEl = document.getElementById('pv-ar-day');
    const shortEl = document.getElementById('pv-short-date');
    const numEl = document.getElementById('pv-day-num');
    const monEl = document.getElementById('pv-ar-month');
    if (dayEl) dayEl.textContent = DAYS_AR[now.getDay()];
    if (shortEl) shortEl.textContent = MONTHS_EN[now.getMonth()] + ' ' + now.getDate();
    if (numEl) numEl.textContent = String(now.getDate());
    if (monEl) monEl.textContent = MONTHS_AR[now.getMonth()];

    function notifyUser(msg) {
        if (window.ASMNativeApp && typeof window.ASMNativeApp.showToast === 'function') {
            window.ASMNativeApp.showToast(msg, 3200);
            return;
        }
        let t = document.getElementById('asm-app-toast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'asm-app-toast';
            t.setAttribute('role', 'status');
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add('is-visible');
        setTimeout(() => t.classList.remove('is-visible'), 3200);
    }

    // Category filter pills
    document.querySelectorAll('.wg-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            const cat = chip.getAttribute('data-cat');
            document.querySelectorAll('.wg-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
            document.querySelectorAll('.wg-item').forEach((item) => {
                const cats = (item.getAttribute('data-cats') || '').split(' ');
                item.classList.toggle('is-hidden', cat !== 'all' && !cats.includes(cat));
            });
        });
    });

    // Style Editor button
    const studioBtn = document.getElementById('wg-open-studio');
    if (studioBtn) {
        studioBtn.addEventListener('click', () => {
            if (window.ASMAndroidInsets && typeof window.ASMAndroidInsets.openWidgetStudio === 'function') {
                window.ASMAndroidInsets.openWidgetStudio();
            }
        });
    }

    // 1-tap Add to Home Screen via native pinWidget()
    document.querySelectorAll('.wg-card[data-widget]').forEach((card) => {
        card.addEventListener('click', () => {
            const cls = card.getAttribute('data-widget');
            let pinned = false;
            try {
                if (window.ASMAndroidInsets && typeof window.ASMAndroidInsets.pinWidget === 'function') {
                    pinned = !!window.ASMAndroidInsets.pinWidget(cls);
                }
            } catch (e) {}
            if (!pinned) {
                notifyUser('Long-press your Home Screen → Widgets → ASM Polimi to add.');
            }
        });
    });
})();
