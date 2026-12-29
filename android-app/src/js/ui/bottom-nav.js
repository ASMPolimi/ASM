// Floating bottom navigation bar
    // ------------------------------------------------------------------
    // App-only Bottom Navigation Bar
    // ------------------------------------------------------------------
    function activeTabKey() {
        const p = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
        if (p === '/' || p === '/index.html') return 'home';
        if (p === '/halal' || p === '/halal.html' || p.startsWith('/halal/')) return 'halal';
        if (p.startsWith('/event') || p.startsWith('/islamic-events') || p.startsWith('/ticket')) return 'events';
        if (p === '/jumuah' || p === '/jumuah.html' || p.startsWith('/jumuah/')) return 'jumuah';
        return 'more';
    }

    function renderBottomNav() {
        let nav = document.getElementById('asm-app-bottom-nav');
        if (!nav) {
            nav = document.createElement('nav');
            nav.id = 'asm-app-bottom-nav';
            nav.setAttribute('aria-label', 'App navigation');
            document.body.appendChild(nav);
        }
        const active = activeTabKey();
        nav.innerHTML = `
            <a href="/index.html" data-tab="home" class="asm-nav-tab ${active === 'home' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_home')}</span>
            </a>
            <a href="/halal.html" data-tab="halal" class="asm-nav-tab ${active === 'halal' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 8v8M12 8v8M16 8v8"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_halal')}</span>
            </a>
            <a href="/events.html" data-tab="events" class="asm-nav-tab ${active === 'events' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2.5v3.5M8 2.5v3.5M3 9.5h18"/><circle cx="8.5" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_events')}</span>
            </a>
            <a href="/jumuah.html" data-tab="jumuah" class="asm-nav-tab ${active === 'jumuah' ? 'is-active' : ''}">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><path d="M12 3c-1.2 2.2-5 4-5 7.8V20h10v-9.2C17 7 13.2 5.2 12 3Z"/><path d="M3 20h18"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/><path d="M4.5 20v-7.5M19.5 20v-7.5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_jumuah')}</span>
            </a>
            <button type="button" data-tab="more" class="asm-nav-tab ${active === 'more' ? 'is-active' : ''}" id="asm-tab-more-btn">
                <span class="asm-nav-icon-pill">
                    <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><circle cx="17" cy="17" r="3.5"/></svg>
                </span>
                <span class="asm-nav-label">${t('tab_more')}</span>
            </button>
        `;
        nav.querySelectorAll('a.asm-nav-tab').forEach((a) => {
            a.addEventListener('click', (e) => {
                triggerHaptic('light');
                const tabKey = a.getAttribute('data-tab');
                if (isShellRoot && window.ASMShell && tabKey) {
                    e.preventDefault();
                    closeAllSheets();
                    window.ASMShell.switchTab(tabKey);
                    return;
                }
                if (tabKey && tabKey === activeTabKey()) {
                    e.preventDefault();
                    closeAllSheets();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
        const moreBtn = nav.querySelector('#asm-tab-more-btn');
        if (moreBtn) {
            moreBtn.addEventListener('click', () => {
                const existing = document.getElementById('asm-more-sheet');
                if (existing && existing.classList.contains('is-open')) {
                    closeAllSheets();
                } else {
                    openMoreSheet();
                }
            });
        }
    }

