// App-First Dashboard Home + Study Mode fullscreen observer
    // ------------------------------------------------------------------
    // App-First Dashboard Home (replaces tall web hero with focused daily hub)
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
                <a href="/jumuah.html" class="asm-dash-next-row" aria-label="${isIt ? 'Apri orari preghiera' : 'Open prayer times'}">
                    <div class="asm-dash-next-left">
                        <span class="asm-dash-dot"></span>
                        <span class="asm-dash-next-lbl">${isIt ? 'Prossima:' : 'Next Prayer:'}</span>
                        <strong id="asm-dash-prayer-name">--</strong>
                    </div>
                    <span class="asm-dash-next-right">
                        <span class="asm-dash-countdown" id="asm-dash-prayer-cd">--:--</span>
                        <span class="asm-dash-next-chev" aria-hidden="true">›</span>
                    </span>
                </a>
            </div>

            <a href="/islamic-events/ramadan/index.html" id="asm-dash-ramadan-pill" class="asm-dash-ramadan-pill hidden">
                <span>🌙</span>
                <span id="asm-dash-ramadan-text">${isIt ? 'Ramadan · Calendario e Checklist' : 'Ramadan · Schedule & Checklist'}</span>
                <span aria-hidden="true">›</span>
            </a>

            <div class="asm-dash-quick-grid asm-dash-quick-grid--four">
                <a href="/adhkar.html" class="asm-dash-quick-tile asm-dash-quick-tile--accent">
                    <span class="asm-dash-q-ic">📿</span>
                    <span>Adhkar</span>
                </a>
                <button type="button" class="asm-dash-quick-tile" id="asm-dash-alerts-btn">
                    <span class="asm-dash-q-ic">🔔</span>
                    <span>${isIt ? 'Avvisi' : 'Alerts'}</span>
                </button>
                <a href="/support.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">💬</span>
                    <span>${isIt ? "Chiedi all'Imam" : 'Ask an Imam'}</span>
                </a>
                <a href="/widgets.html" class="asm-dash-quick-tile">
                    <span class="asm-dash-q-ic">🧩</span>
                    <span>${isIt ? 'Widget' : 'Widgets'}</span>
                </a>
            </div>
        `;

        // Focused daily order: Dashboard -> Daily Ayah -> Upcoming Events peek (2 cards) -> About Accordion
        // (Full 5-prayer schedule lives in the Prayer tab; full Islamic calendar lives in the Events tab)
        hero.insertAdjacentElement('afterend', dash);
        const ayahSec = document.getElementById('daily-ayah-section');
        const eventsSec = document.getElementById('events');

        let cursor = dash;
        [ayahSec, eventsSec].forEach((sec) => {
            if (sec && sec.parentNode) {
                cursor.insertAdjacentElement('afterend', sec);
                cursor = sec;
            }
        });

        // Add single clear link from Daily Ayah card to full Adhkar subpage (if web template doesn't already provide it)
        if (ayahSec && !ayahSec.querySelector('.asm-ayah-more-link, .home-ayah-foot-cta')) {
            const container = ayahSec.querySelector('.container') || ayahSec;
            const more = document.createElement('div');
            more.className = 'asm-section-foot-link';
            more.innerHTML = `<a href="/adhkar.html" class="asm-ayah-more-link">${isIt ? 'Apri Adhkar e Dua per gli Esami →' : 'Open Adhkar & Exam Duas →'}</a>`;
            container.appendChild(more);
        }

        // Add clear "See all →" link on Upcoming Events peek
        if (eventsSec && !eventsSec.querySelector('.asm-events-see-all')) {
            const container = eventsSec.querySelector('.container') || eventsSec;
            const seeAll = document.createElement('div');
            seeAll.className = 'asm-section-foot-link';
            seeAll.innerHTML = `<a href="/events.html" class="asm-events-see-all">${isIt ? 'Vedi tutti gli eventi e date islamiche →' : 'See all events & Islamic dates →'}</a>`;
            container.appendChild(seeAll);
        }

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

        // Wire Alerts quick tile to Prayer Alerts sheet (on shell root or local)
        const alertsBtn = document.getElementById('asm-dash-alerts-btn');
        if (alertsBtn) {
            alertsBtn.addEventListener('click', () => {
                triggerHaptic('light');
                if (isInShell && window.parent && window.parent.ASMNativeApp && typeof window.parent.ASMNativeApp.openPrayerAlertsSheet === 'function') {
                    window.parent.ASMNativeApp.openPrayerAlertsSheet();
                } else {
                    openPrayerAlertsSheet();
                }
            });
        }

        // Mirror live prayer, Hijri, and optional Ramadan context from #home into the Dashboard card
        const ramadanBar = document.getElementById('ramadan-mode-bar');
        const ramadanPill = document.getElementById('asm-dash-ramadan-pill');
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
            if (ramadanBar && ramadanPill) {
                const active = !ramadanBar.classList.contains('hidden');
                ramadanPill.classList.toggle('hidden', !active);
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
