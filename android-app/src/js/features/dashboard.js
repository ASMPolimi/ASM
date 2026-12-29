// App-First Dashboard Home + Study Mode fullscreen observer
    // ------------------------------------------------------------------
    // App-First Dashboard Home (replaces tall web hero with native dashboard)
    // ------------------------------------------------------------------
    function initAppDashboardHome() {
        const p = (window.location.pathname || '/').toLowerCase();
        if (!p.endsWith('/home.html') && p !== '/' && !p.endsWith('/index.html')) return;
        if (isShellRoot) return;
        const hero = document.getElementById('home');
        const prayerSec = document.getElementById('prayer-times');
        if (!hero || !prayerSec || document.getElementById('asm-dash-header')) return;

        document.body.classList.add('asm-dashboard-home');
        const isIt = getLang() === 'it';

        const dash = document.createElement('section');
        dash.id = 'asm-dash-header';
        dash.className = 'asm-dash-wrap';
        dash.innerHTML = `
            <div class="asm-dash-card">
                <div class="asm-dash-top">
                    <div>
                        <div class="asm-dash-greeting" id="asm-dash-greeting">Assalamu Alaikum</div>
                        <div class="asm-dash-sub" id="asm-dash-hijri">Milan · Politecnico di Milano</div>
                    </div>
                    <button type="button" class="asm-dash-study-btn" id="asm-dash-study-btn">
                        🍅 <span>${isIt ? 'Studio' : 'Study Mode'}</span>
                    </button>
                </div>
                <div class="asm-dash-next-row">
                    <div class="asm-dash-next-left">
                        <span class="asm-dash-dot"></span>
                        <span class="asm-dash-next-lbl">${isIt ? 'Prossima:' : 'Next Prayer:'}</span>
                        <strong id="asm-dash-prayer-name">--</strong>
                    </div>
                    <span class="asm-dash-countdown" id="asm-dash-prayer-cd">--:--</span>
                </div>
            </div>

            <div class="asm-dash-quick-grid">
                <a href="/halal.html" class="asm-dash-quick-tile asm-dash-quick-tile--accent">
                    <span class="asm-dash-q-ic">🥗</span>
                    <span>${isIt ? 'Scanner Halal' : 'Halal Scanner'}</span>
                </a>
                <a href="/jumuah.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">🕌</span>
                    <span>Jumu'ah</span>
                </a>
                <a href="/adhkar.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">📿</span>
                    <span>Adhkar</span>
                </a>
                <a href="/events.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">📅</span>
                    <span>${isIt ? 'Eventi' : 'Events'}</span>
                </a>
                <a href="/support.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">💬</span>
                    <span>${isIt ? "Chiedi all'Imam" : 'Ask an Imam'}</span>
                </a>
                <a href="/register.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">🤝</span>
                    <span>${isIt ? 'Unisciti' : 'Join Us'}</span>
                </a>
            </div>
        `;

        // Place Dashboard right after hidden #home, then reorder sections for daily student utility
        hero.insertAdjacentElement('afterend', dash);
        const ayahSec = document.getElementById('daily-ayah-section');
        const eventsSec = document.getElementById('events');
        const islamicSec = document.getElementById('islamic-events');

        let cursor = dash;
        [prayerSec, ayahSec, eventsSec, islamicSec].forEach((sec) => {
            if (sec && sec.parentNode) {
                cursor.insertAdjacentElement('afterend', sec);
                cursor = sec;
            }
        });

        // Tuck static website marketing sections into a clean collapsible "About ASM Polimi" card
        const aboutSecs = ['about', 'services', 'leadership', 'contact']
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        if (aboutSecs.length > 0) {
            const accordion = document.createElement('details');
            accordion.className = 'asm-about-accordion';
            accordion.innerHTML = `<summary class="asm-about-summary"><span>ℹ️ ${isIt ? 'Chi Siamo · ASM Polimi' : 'About ASM Polimi & Contact'}</span><span class="asm-about-chev">▾</span></summary>`;
            const inner = document.createElement('div');
            inner.className = 'asm-about-body';
            aboutSecs.forEach((sec) => inner.appendChild(sec));
            accordion.appendChild(inner);
            cursor.insertAdjacentElement('afterend', accordion);
        }

        // Mirror live prayer & Hijri updates from #home into the Dashboard card
        const syncDashMirror = () => {
            const n = document.getElementById('hero-next-prayer-name');
            const c = document.getElementById('hero-next-prayer-countdown');
            const h = document.getElementById('hero-hijri-short');
            const dn = document.getElementById('asm-dash-prayer-name');
            const dc = document.getElementById('asm-dash-prayer-cd');
            const dh = document.getElementById('asm-dash-hijri');
            if (n && dn && n.textContent) dn.textContent = n.textContent.trim();
            if (c && dc && c.textContent) dc.textContent = c.textContent.trim();
            if (h && dh && h.textContent && h.textContent.trim()) {
                dh.textContent = `${h.textContent.trim()} · Milan`;
            }
        };
        syncDashMirror();
        const obs = new MutationObserver(syncDashMirror);
        obs.observe(hero, { childList: true, characterData: true, subtree: true });

        // Wire Study Mode pill to the real Study Mode toggle
        const studyBtn = document.getElementById('asm-dash-study-btn');
        if (studyBtn) {
            studyBtn.addEventListener('click', () => {
                triggerHaptic('light');
                const realBtn = document.getElementById('hero-study-mode-pill') || document.getElementById('study-mode-toggle-btn');
                if (realBtn) realBtn.click();
            });
        }

        // Notify outer shell when Study Mode enters/exits fullscreen
        const studyPanel = document.getElementById('study-mode-panel');
        if (studyPanel && isInShell && window.parent && window.parent.ASMShell) {
            const fsObs = new MutationObserver(() => {
                window.parent.ASMShell.setFullscreen(studyPanel.classList.contains('study-fullscreen'));
            });
            fsObs.observe(studyPanel, { attributes: true, attributeFilter: ['class'] });
        }
    }

