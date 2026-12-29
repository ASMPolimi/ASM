// Reusable app-only segmented controls for Events, Prayer (jumuah.html), and Ramadan subpage
    // ------------------------------------------------------------------
    // App-Only Segmented Tabs (keeps desktop website untouched)
    // ------------------------------------------------------------------
    function buildSegmentedControl(tabs, anchorEl, options) {
        const opts = options || {};
        if (!anchorEl || !Array.isArray(tabs) || tabs.length < 2) return null;
        if (document.getElementById(opts.id)) return null;

        const bar = document.createElement('div');
        bar.id = opts.id;
        bar.className = 'asm-seg-bar-wrap';

        const inner = document.createElement('div');
        inner.className = 'asm-seg-bar';
        inner.setAttribute('role', 'tablist');
        if (opts.ariaLabel) inner.setAttribute('aria-label', opts.ariaLabel);

        const isIt = () => getLang() === 'it';
        const buttons = [];

        function activate(key, userTriggered) {
            buttons.forEach(({ key: bk, btn }) => {
                const on = bk === key;
                btn.classList.toggle('is-active', on);
                btn.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            tabs.forEach((tab) => {
                const visible = tab.key === key;
                (tab.elements || []).forEach((el) => {
                    if (!el) return;
                    el.classList.toggle('asm-seg-hidden', !visible);
                });
            });
            if (typeof opts.onChange === 'function') {
                opts.onChange(key, !!userTriggered);
            }
            if (userTriggered) {
                triggerHaptic('light');
                if (opts.scrollTop !== false) {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            }
        }

        function refreshLabels() {
            const it = isIt();
            buttons.forEach(({ tab, btn }) => {
                btn.textContent = it ? tab.labelIt : tab.labelEn;
            });
        }

        tabs.forEach((tab) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'asm-seg-btn';
            btn.setAttribute('role', 'tab');
            btn.setAttribute('data-seg-key', tab.key);
            btn.addEventListener('click', () => activate(tab.key, true));
            inner.appendChild(btn);
            buttons.push({ key: tab.key, tab, btn });
        });

        bar.appendChild(inner);
        anchorEl.insertAdjacentElement(opts.position || 'afterend', bar);
        refreshLabels();
        activate(opts.initialKey || tabs[0].key, false);

        window.addEventListener('asmLanguageChanged', refreshLabels);
        return { bar, activate, refreshLabels };
    }

    function initEventsSegmentedTabs() {
        const p = (window.location.pathname || '/').toLowerCase();
        if (!p.endsWith('/events.html') && p !== '/events' && p !== '/events/') return;
        const eventsSec = document.getElementById('events');
        const islamicSec = document.getElementById('islamic-events');
        if (!eventsSec || !islamicSec) return;

        // Add lightweight "My Ticket" shortcut pill inside Campus Events tab
        if (!eventsSec.querySelector('.asm-events-ticket-pill')) {
            const container = eventsSec.querySelector('.container') || eventsSec;
            const pillWrap = document.createElement('div');
            pillWrap.className = 'asm-events-ticket-wrap';
            const isIt = getLang() === 'it';
            pillWrap.innerHTML = `<a href="/ticket.html" class="asm-events-ticket-pill">🎟️ <span>${isIt ? 'Hai già un biglietto? Apri Il Mio Biglietto' : 'Have a ticket? View My Ticket'}</span> <span aria-hidden="true">›</span></a>`;
            container.insertBefore(pillWrap, container.firstChild);
        }

        const hero = document.querySelector('.page-hero') || eventsSec;
        const initialKey = window.location.hash === '#islamic-events' ? 'islamic' : 'campus';
        buildSegmentedControl(
            [
                { key: 'campus', labelEn: 'Campus Events', labelIt: 'Eventi Campus', elements: [eventsSec] },
                { key: 'islamic', labelEn: 'Islamic Dates', labelIt: 'Date Islamiche', elements: [islamicSec] }
            ],
            hero,
            {
                id: 'asm-events-seg-bar',
                ariaLabel: 'Event categories',
                position: hero.classList.contains('page-hero') ? 'afterend' : 'beforebegin',
                initialKey
            }
        );
    }

    function initPrayerSegmentedTabs() {
        const p = (window.location.pathname || '/').toLowerCase();
        if (!p.endsWith('/jumuah.html') && p !== '/jumuah' && p !== '/jumuah/') return;
        const dailySec = document.getElementById('daily-prayers');
        const jumuahSec = document.querySelector('.jumuah-first-section');
        const mapSec = document.getElementById('locations');
        if (!dailySec || !jumuahSec || !mapSec) return;

        const hero = document.querySelector('.page-hero') || jumuahSec;
        let initialKey = 'daily';
        if (window.location.hash === '#locations') initialKey = 'mosques';
        else if (window.location.hash === '#jumuah') initialKey = 'jumuah';

        buildSegmentedControl(
            [
                { key: 'daily', labelEn: 'Daily', labelIt: 'Quotidiano', elements: [dailySec] },
                { key: 'jumuah', labelEn: "Jumu'ah", labelIt: "Jumu'ah", elements: [jumuahSec] },
                { key: 'mosques', labelEn: 'Mosques', labelIt: 'Moschee', elements: [mapSec] }
            ],
            hero,
            {
                id: 'asm-prayer-seg-bar',
                ariaLabel: 'Prayer views',
                position: hero.classList.contains('page-hero') ? 'afterend' : 'beforebegin',
                initialKey,
                onChange: (key) => {
                    if (key === 'mosques') {
                        // Force Leaflet map tiles to recalculate width after becoming visible
                        setTimeout(() => {
                            try { window.dispatchEvent(new Event('resize')); } catch (e) {}
                        }, 100);
                        setTimeout(() => {
                            try { window.dispatchEvent(new Event('resize')); } catch (e) {}
                        }, 320);
                    }
                }
            }
        );
    }

    function initRamadanSegmentedTabs() {
        const calCard = document.getElementById('ramadan-calendar');
        const khatamCard = document.getElementById('ramadan-khatam');
        const checklistCard = document.getElementById('ramadan-checklist');
        if (!calCard || !khatamCard || !checklistCard) return;

        const main = document.querySelector('.ie-main');
        const hero = document.querySelector('.ie-hero') || main;
        if (!main || !hero) return;

        const guideCards = Array.from(main.querySelectorAll('article.ie-card')).filter(
            (card) => card !== calCard && card !== khatamCard && card !== checklistCard
        );

        let initialKey = 'schedule';
        if (window.location.hash === '#ramadan-khatam') initialKey = 'khatam';
        else if (window.location.hash === '#ramadan-checklist') initialKey = 'checklist';

        buildSegmentedControl(
            [
                { key: 'schedule', labelEn: 'Schedule', labelIt: 'Orari', elements: [calCard] },
                { key: 'khatam', labelEn: 'Khitmah', labelIt: 'Khitmah', elements: [khatamCard] },
                { key: 'checklist', labelEn: 'Checklist', labelIt: 'Checklist', elements: [checklistCard] },
                { key: 'guide', labelEn: 'Guide', labelIt: 'Guida', elements: guideCards }
            ],
            hero,
            {
                id: 'asm-ramadan-seg-bar',
                ariaLabel: 'Ramadan views',
                position: 'afterend',
                initialKey
            }
        );
    }

    function initHalalFaqAccordion() {
        const faq = document.getElementById('halal-faq-section');
        if (!faq || faq.dataset.asmCollapsed || faq.dataset.faqCollapsed) return;
        faq.dataset.asmCollapsed = '1';
        const title = faq.querySelector('#halal-faq-title, h2');
        const inner = faq.querySelector('.container') || faq;
        const details = document.createElement('details');
        details.className = 'asm-faq-accordion';
        const summary = document.createElement('summary');
        summary.className = 'asm-faq-summary';
        summary.innerHTML = `<span>${title ? title.textContent.trim() : 'FAQ'}</span><span class="asm-about-chev">▾</span>`;
        if (title) title.style.display = 'none';
        const body = document.createElement('div');
        body.className = 'asm-faq-body';
        while (inner.firstChild) {
            body.appendChild(inner.firstChild);
        }
        details.appendChild(summary);
        details.appendChild(body);
        inner.appendChild(details);
    }

    function initSegmentedTabs() {
        if (isShellRoot) return;
        initEventsSegmentedTabs();
        initPrayerSegmentedTabs();
        initRamadanSegmentedTabs();
        initHalalFaqAccordion();
    }
