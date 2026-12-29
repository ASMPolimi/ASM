/* Persistent 4-Tab Native App Shell Controller */
(function () {
    'use strict';

    const ROUTES = window.__ASM_ROUTES__ || {};
    const TABS = ROUTES.tabs || {
        home: { id: 'asm-tab-home', url: '/home.html', paths: ['/', '/index.html', '/home.html'], titleEn: 'ASM POLIMI', titleIt: 'ASM POLIMI' },
        halal: { id: 'asm-tab-halal', url: '/halal.html', paths: ['/halal', '/halal.html'], titleEn: 'ASM POLIMI', titleIt: 'ASM POLIMI' },
        events: { id: 'asm-tab-events', url: '/events.html', paths: ['/events', '/events.html'], titleEn: 'ASM POLIMI', titleIt: 'ASM POLIMI' },
        jumuah: { id: 'asm-tab-jumuah', url: '/jumuah.html', paths: ['/jumuah', '/jumuah.html'], titleEn: 'ASM POLIMI', titleIt: 'ASM POLIMI' }
    };
    const SUBPAGE_TITLES = Array.isArray(ROUTES.subpageTitles) ? ROUTES.subpageTitles : [];

    let currentTab = 'home';
    let subpageOpen = false;
    let subpageTitle = '';

    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
    }

    function getLang() {
        return (localStorage.getItem('site_lang') || 'en') === 'it' ? 'it' : 'en';
    }

    function getFrame(key) {
        const cfg = TABS[key];
        return cfg ? document.getElementById(cfg.id) : null;
    }

    function getSubpageFrame() {
        return document.getElementById('asm-subpage-frame');
    }

    function ensureTabLoaded(key) {
        const frame = getFrame(key);
        if (!frame) return null;
        if (!frame.getAttribute('src') && frame.dataset.src) {
            frame.setAttribute('src', frame.dataset.src);
        }
        return frame;
    }

    function updateTopTitle() {
        const el = document.getElementById('asm-shell-title');
        if (!el) return;
        if (subpageOpen && subpageTitle) {
            el.textContent = subpageTitle;
            return;
        }
        const cfg = TABS[currentTab] || TABS.home;
        el.textContent = getLang() === 'it' ? cfg.titleIt : cfg.titleEn;
    }

    function syncBottomNavActive() {
        const nav = document.getElementById('asm-app-bottom-nav');
        if (!nav) return;
        nav.querySelectorAll('.asm-nav-tab').forEach((el) => {
            const key = el.getAttribute('data-tab');
            el.classList.toggle('is-active', !subpageOpen && key === currentTab);
        });
    }

    function switchTab(key, options) {
        const opts = options || {};
        if (!TABS[key]) key = 'home';

        if (subpageOpen) {
            closeSubpage(true);
        }

        // Re-tapping the already active tab smooth-scrolls to top
        if (key === currentTab && !opts.force) {
            try {
                const f = getFrame(key);
                if (f && f.contentWindow) {
                    f.contentWindow.scrollTo({ top: 0, behavior: 'smooth' });
                }
            } catch (e) {}
            return;
        }

        currentTab = key;
        const activeFrame = ensureTabLoaded(key);

        Object.keys(TABS).forEach((k) => {
            const f = getFrame(k);
            if (f) f.classList.toggle('is-active', k === key);
        });

        updateTopTitle();
        syncBottomNavActive();

        // Fix Leaflet map sizing when switching into Jumu'ah tab
        if (key === 'jumuah' && activeFrame) {
            setTimeout(() => {
                try {
                    if (activeFrame.contentWindow) {
                        activeFrame.contentWindow.dispatchEvent(new Event('resize'));
                    }
                } catch (e) {}
            }, 120);
        }

        if (opts.hash && activeFrame) {
            setTimeout(() => {
                try {
                    const target = activeFrame.contentDocument && activeFrame.contentDocument.querySelector(opts.hash);
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                } catch (e) {}
            }, 160);
        }
    }

    function inferSubpageTitle(url) {
        const p = String(url || '').toLowerCase().split(/[?#]/)[0].replace(/^\/+/, '');
        const isIt = getLang() === 'it';
        for (const entry of SUBPAGE_TITLES) {
            const matches = Array.isArray(entry.match) ? entry.match : [entry.match];
            if (matches.some((m) => p === m || p.startsWith(m + '.') || p.startsWith(m + '/'))) {
                return isIt ? entry.titleIt : entry.titleEn;
            }
        }
        return 'ASM Polimi';
    }

    function dedupeSubpageHeroTitle(frame) {
        try {
            const doc = frame && frame.contentDocument;
            if (!doc || !doc.body) return;
            const h1 = doc.querySelector('.page-hero h1');
            if (!h1) return;
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const topNorm = norm(subpageTitle);
            const h1Norm = norm(h1.textContent);
            const isDup = topNorm && h1Norm && (h1Norm === topNorm || h1Norm.includes(topNorm) || topNorm.includes(h1Norm));
            doc.body.classList.toggle('asm-subpage-no-dup-title', !!isDup);
        } catch (e) {}
    }

    function openSubpage(url, title) {
        const layer = document.getElementById('asm-subpage-layer');
        const frame = getSubpageFrame();
        const bar = document.getElementById('asm-subpage-progress');
        if (!layer || !frame) return;

        subpageOpen = true;
        subpageTitle = title || inferSubpageTitle(url);
        document.body.classList.add('asm-subpage-open');
        layer.setAttribute('aria-hidden', 'false');
        if (bar) bar.classList.add('is-loading');

        frame.onload = function () {
            if (bar) bar.classList.remove('is-loading');
            try {
                broadcastThemeAndLangToFrame(frame);
                dedupeSubpageHeroTitle(frame);
            } catch (e) {}
        };
        frame.setAttribute('src', url);
        updateTopTitle();
        syncBottomNavActive();
    }

    function closeSubpage(instant) {
        const layer = document.getElementById('asm-subpage-layer');
        const frame = getSubpageFrame();
        subpageOpen = false;
        subpageTitle = '';
        document.body.classList.remove('asm-subpage-open');
        if (layer) layer.setAttribute('aria-hidden', 'true');
        updateTopTitle();
        syncBottomNavActive();
        if (frame) {
            setTimeout(() => {
                if (!subpageOpen) frame.setAttribute('src', 'about:blank');
            }, instant ? 0 : 250);
        }
    }

    function broadcastThemeAndLangToFrame(frame) {
        if (!frame || !frame.contentWindow || !frame.contentDocument) return;
        const dark = document.body.classList.contains('dark-mode');
        const lang = getLang();
        if (frame.contentDocument.body) {
            frame.contentDocument.body.classList.toggle('dark-mode', dark);
        }
        const langBtn = frame.contentDocument.querySelector(`[data-lang-choice="${lang}"]`);
        if (langBtn && !langBtn.classList.contains('active')) {
            langBtn.click();
        }
    }

    function broadcastAllFrames() {
        Object.keys(TABS).forEach((k) => {
            const f = getFrame(k);
            if (f && f.getAttribute('src')) {
                try { broadcastThemeAndLangToFrame(f); } catch (e) {}
            }
        });
        const sf = getSubpageFrame();
        if (subpageOpen && sf) {
            try {
                broadcastThemeAndLangToFrame(sf);
                dedupeSubpageHeroTitle(sf);
            } catch (e) {}
        }
        updateTopTitle();
    }

    function getActiveContentWindow() {
        if (subpageOpen) {
            const sf = getSubpageFrame();
            if (sf && sf.contentWindow) return sf.contentWindow;
        }
        const tf = getFrame(currentTab);
        return tf && tf.contentWindow ? tf.contentWindow : null;
    }

    function openQiblaInActiveFrame() {
        const cw = getActiveContentWindow() || (getFrame('home') && getFrame('home').contentWindow);
        if (!cw || !cw.document) return;
        const btn = cw.document.querySelector('.open-qibla-modal-btn');
        if (btn) {
            btn.click();
            return;
        }
        const modal = cw.document.getElementById('qibla-modal');
        if (modal) modal.classList.add('active');
    }

    function routeUrl(rawUrl) {
        if (!rawUrl) return;
        try {
            const u = new URL(rawUrl, window.location.origin);
            const p = (u.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
            for (const [tabKey, cfg] of Object.entries(TABS)) {
                if (Array.isArray(cfg.paths) && cfg.paths.includes(p)) {
                    switchTab(tabKey, { force: true, hash: u.hash });
                    return;
                }
            }
            openSubpage(u.pathname + u.search + u.hash);
        } catch (e) {}
    }

    function trySubpageBackHandler() {
        const sf = getSubpageFrame();
        try {
            if (sf && sf.contentWindow && typeof sf.contentWindow.ASMHandleBack === 'function') {
                return !!sf.contentWindow.ASMHandleBack();
            }
        } catch (e) {}
        return false;
    }

    function handleBackPress() {
        // 1. Check active frame's Qibla modal or Study fullscreen
        try {
            const cw = getActiveContentWindow();
            if (cw && cw.document) {
                const qibla = cw.document.getElementById('qibla-modal');
                if (qibla && qibla.classList.contains('active')) {
                    const closeBtn = qibla.querySelector('.close-qibla-modal-btn');
                    if (closeBtn) closeBtn.click();
                    else qibla.classList.remove('active');
                    return true;
                }
                const study = cw.document.getElementById('study-mode-panel');
                if (study && study.classList.contains('study-fullscreen')) {
                    const exitBtn = cw.document.getElementById('study-fullscreen-btn') || cw.document.getElementById('study-mode-toggle-btn');
                    if (exitBtn) exitBtn.click();
                    setFullscreen(false);
                    return true;
                }
            }
        } catch (e) {}

        // 2. Let subpage handle internal back (e.g. Adhkar previous tab/chapter or fullscreen) before closing
        if (subpageOpen) {
            if (trySubpageBackHandler()) return true;
            closeSubpage(false);
            return true;
        }

        // 3. Return to Home tab if on another tab
        if (currentTab !== 'home') {
            switchTab('home');
            return true;
        }
        return false;
    }

    function setFullscreen(on) {
        document.body.classList.toggle('asm-shell-fullscreen', !!on);
    }

    function setKeyboardOpen(on) {
        document.documentElement.classList.toggle('asm-keyboard-open', !!on);
    }

    // Bind Shell Top Bar Back button & Qibla button
    const backBtn = document.getElementById('asm-shell-back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (trySubpageBackHandler()) return;
            closeSubpage(false);
        });
    }
    const qiblaBtn = document.getElementById('asm-top-qibla-btn');
    if (qiblaBtn) {
        qiblaBtn.addEventListener('click', openQiblaInActiveFrame);
    }

    // Preload secondary tabs quietly after Home settles for 0ms instant switching
    window.addEventListener('load', () => {
        setTimeout(() => ensureTabLoaded('halal'), 800);
        setTimeout(() => ensureTabLoaded('events'), 1400);
        setTimeout(() => ensureTabLoaded('jumuah'), 2000);
    });

    window.ASMShell = {
        switchTab,
        openSubpage,
        closeSubpage,
        routeUrl,
        handleBackPress,
        broadcastAllFrames,
        openQiblaInActiveFrame,
        setFullscreen,
        setKeyboardOpen,
        getCurrentTab: () => currentTab,
        isSubpageOpen: () => subpageOpen
    };
})();
