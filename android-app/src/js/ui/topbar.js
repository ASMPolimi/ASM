// SVG icons, StatusBar sync, top-bar actions, keyboard auto-hide
    // ------------------------------------------------------------------
    // Sleek Mobile Top-Bar & Sheet SVG Icons (matching bottom nav style)
    // ------------------------------------------------------------------
    function syncNativeStatusBarTheme() {
        if (!StatusBarPlugin) return;
        const dark = isDarkActive();
        if (typeof StatusBarPlugin.setOverlaysWebView === 'function') {
            StatusBarPlugin.setOverlaysWebView({ overlay: true }).catch(() => {});
        }
        StatusBarPlugin.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(() => {});
        StatusBarPlugin.setBackgroundColor({ color: '#00000000' }).catch(() => {});
    }

    function initTopBarScrollElevation() {
        let elevated = false;
        const update = () => {
            const next = window.scrollY > 12;
            if (next !== elevated) {
                elevated = next;
                document.documentElement.classList.toggle('asm-scrolled', elevated);
            }
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    function renderTopBarActions() {
        const navContainer = document.querySelector('.navbar .nav-container');
        if (!navContainer) return;

        updateContextualTopBarTitle(navContainer);

        if (document.getElementById('asm-app-top-actions')) return;

        const strip = document.createElement('div');
        strip.id = 'asm-app-top-actions';

        const qiblaBtn = document.createElement('button');
        qiblaBtn.type = 'button';
        qiblaBtn.id = 'asm-top-qibla-btn';
        // Include open-qibla-modal-btn so main.js wires 3D compass sensor automatically
        qiblaBtn.className = 'asm-top-action-btn asm-top-action-btn--qibla open-qibla-modal-btn';
        qiblaBtn.setAttribute('aria-label', 'Qibla Compass');
        qiblaBtn.innerHTML = SVG_QIBLA;
        qiblaBtn.addEventListener('click', () => triggerHaptic('light'));

        const langBtn = document.createElement('button');
        langBtn.type = 'button';
        langBtn.id = 'asm-top-lang-btn';
        langBtn.className = 'asm-top-action-btn asm-top-action-btn--lang';
        langBtn.setAttribute('aria-label', 'Switch language');
        langBtn.addEventListener('click', toggleAppLanguage);

        const themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'asm-top-theme-btn';
        themeBtn.className = 'asm-top-action-btn';
        themeBtn.setAttribute('aria-label', 'Toggle dark mode');
        themeBtn.addEventListener('click', toggleAppDarkMode);

        strip.appendChild(qiblaBtn);
        strip.appendChild(langBtn);
        strip.appendChild(themeBtn);
        navContainer.appendChild(strip);
        syncTopBarActionsUI();
    }

    function getPageHeaderMeta() {
        const p = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
        const isIt = getLang() === 'it';
        if (ROUTES_CONFIG && ROUTES_CONFIG.tabs) {
            for (const [tabKey, cfg] of Object.entries(ROUTES_CONFIG.tabs)) {
                if (Array.isArray(cfg.paths) && cfg.paths.includes(p)) {
                    return {
                        isHome: tabKey === 'home',
                        isSubpage: false,
                        title: isIt ? cfg.titleIt : cfg.titleEn,
                        fallbackUrl: '/home.html'
                    };
                }
            }
        }
        if (ROUTES_CONFIG && Array.isArray(ROUTES_CONFIG.subpageTitles)) {
            const seg = p.replace(/^\/+/, '');
            for (const entry of ROUTES_CONFIG.subpageTitles) {
                const matches = Array.isArray(entry.match) ? entry.match : [entry.match];
                if (matches.some((m) => seg === m || seg.startsWith(m + '.') || seg.startsWith(m + '/'))) {
                    return {
                        isHome: false,
                        isSubpage: true,
                        title: isIt ? entry.titleIt : entry.titleEn,
                        fallbackUrl: entry.fallbackUrl || '/home.html'
                    };
                }
            }
        }
        if (p === '/' || p === '/index.html' || p === '/home.html') {
            return { isHome: true, isSubpage: false, title: 'ASM POLIMI', fallbackUrl: '/home.html' };
        }
        return { isHome: false, isSubpage: true, title: 'ASM Polimi', fallbackUrl: '/home.html' };
    }

    function updateContextualTopBarTitle(navContainerOverride) {
        const meta = getPageHeaderMeta();
        if (document.body) {
            document.body.classList.toggle('asm-page-home', meta.isHome);
        }
        const navContainer = navContainerOverride || document.querySelector('.navbar .nav-container');
        if (!navContainer) return;
        const logo = navContainer.querySelector('.logo');
        if (!logo) return;

        const span = logo.querySelector('span');
        if (span) span.textContent = meta.title;
        logo.classList.toggle('is-subpage', meta.isSubpage);

        let backBtn = document.getElementById('asm-topbar-back-btn');
        if (meta.isSubpage) {
            if (!backBtn) {
                backBtn = document.createElement('button');
                backBtn.type = 'button';
                backBtn.id = 'asm-topbar-back-btn';
                backBtn.className = 'asm-topbar-back-btn';
                backBtn.setAttribute('aria-label', 'Back');
                backBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
                backBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerHaptic('light');
                    if (window.history.length > 1) {
                        window.history.back();
                    } else {
                        window.location.href = meta.fallbackUrl;
                    }
                });
                navContainer.insertBefore(backBtn, logo);
            }
        } else if (backBtn) {
            backBtn.remove();
        }
    }

    function initKeyboardBottomBarAutoHide() {
        const isTextInput = (el) => {
            if (!el || !el.tagName) return false;
            const tag = el.tagName.toLowerCase();
            if (tag === 'textarea') return true;
            if (el.isContentEditable) return true;
            if (tag === 'input') {
                const type = (el.getAttribute('type') || 'text').toLowerCase();
                return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file', 'hidden'].includes(type);
            }
            return false;
        };

        const setKb = (open) => {
            document.documentElement.classList.toggle('asm-keyboard-open', open);
            if (isInShell && window.parent && window.parent.ASMShell) {
                window.parent.ASMShell.setKeyboardOpen(open);
            }
        };

        document.addEventListener('focusin', (e) => {
            if (isTextInput(e.target)) {
                setKb(true);
            }
        });

        document.addEventListener('focusout', () => {
            setTimeout(() => {
                if (!isTextInput(document.activeElement)) {
                    setKb(false);
                }
            }, 120);
        });

        if (window.visualViewport) {
            const baseHeight = window.innerHeight;
            window.visualViewport.addEventListener('resize', () => {
                const shrunk = baseHeight - window.visualViewport.height > 140;
                if (shrunk) {
                    setKb(true);
                } else if (!isTextInput(document.activeElement)) {
                    setKb(false);
                }
            });
        }
    }

    function syncTopBarActionsUI() {
        updateContextualTopBarTitle();
        const langBtn = document.getElementById('asm-top-lang-btn');
        if (langBtn) {
            langBtn.textContent = getLang().toUpperCase();
        }
        const themeBtn = document.getElementById('asm-top-theme-btn');
        if (themeBtn) {
            themeBtn.innerHTML = isDarkActive() ? SVG_SUN : SVG_MOON;
        }
        syncNativeStatusBarTheme();
    }

