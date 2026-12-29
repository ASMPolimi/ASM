// Internal route & external Browser plugin link handler
    // ------------------------------------------------------------------
    // Open external links via Browser plugin & rewrite internal routes
    // ------------------------------------------------------------------
    function bindExternalLinks() {
        document.addEventListener(
            'click',
            (e) => {
                const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
                if (!link) return;
                const href = link.getAttribute('href') || '';
                if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
                    return;
                }
                const resolved = resolveInternalAppUrl(href);
                const shellApi = isShellRoot ? window.ASMShell : (isInShell && window.parent ? window.parent.ASMShell : null);
                if (resolved) {
                    e.preventDefault();
                    closeAllSheets();
                    if (shellApi) {
                        shellApi.routeUrl(resolved);
                    } else {
                        window.location.href = resolved;
                    }
                    return;
                }
                if (href.startsWith('/')) {
                    if (shellApi) {
                        e.preventDefault();
                        closeAllSheets();
                        shellApi.routeUrl(href);
                    }
                    return;
                }
                try {
                    const url = new URL(href, window.location.href);
                    if (url.hostname && url.hostname !== APP_HOST && (url.protocol === 'https:' || url.protocol === 'http:')) {
                        e.preventDefault();
                        openExternalUrl(url.href);
                    }
                } catch (err) { }
            },
            true
        );
    }

