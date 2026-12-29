// Route resolver powered by config/routes.json
    // ------------------------------------------------------------------
    // Resolve extensionless routes for Capacitor's WebViewLocalServer
    // ------------------------------------------------------------------
    const KNOWN_HTML_ROUTES = new Set(
        (ROUTES_CONFIG && Array.isArray(ROUTES_CONFIG.extensionlessRoutes) && ROUTES_CONFIG.extensionlessRoutes.length > 0)
            ? ROUTES_CONFIG.extensionlessRoutes
            : [
                'events',
                'event',
                'event-register',
                'event-feedback',
                'ticket',
                'halal',
                'jumuah',
                'adhkar',
                'gallery',
                'support',
                'register',
                'privacy',
                'terms',
                'cookies',
                'halal-terms',
                'widgets'
            ]
    );

    function resolveInternalAppUrl(rawUrl) {
        if (!rawUrl) return null;
        try {
            const url = new URL(rawUrl, window.location.href);
            if (url.hostname !== APP_HOST || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
                return null;
            }
            const pathname = url.pathname || '/';
            const cleanNoTrail = pathname.replace(/\/+$/, '') || '/';
            if (cleanNoTrail === '/') return null;

            const single = cleanNoTrail.slice(1);
            const lastSeg = single.split('/').pop() || '';
            if (lastSeg.includes('.')) return null;

            let targetPath = null;
            let extraSearch = '';
            if (KNOWN_HTML_ROUTES.has(single)) {
                targetPath = `/${single}.html`;
            } else if (/^event\/([^/]+)$/i.test(single)) {
                const slugMatch = single.match(/^event\/([^/]+)$/i);
                const slugVal = slugMatch ? slugMatch[1] : '';
                targetPath = '/event.html';
                const sp = new URLSearchParams(url.search);
                if (slugVal && !sp.has('slug')) sp.set('slug', slugVal);
                const qs = sp.toString();
                extraSearch = qs ? `?${qs}` : '';
                return `${targetPath}${extraSearch}${url.hash}`;
            } else if (/^islamic-events\/[^/]+$/i.test(single)) {
                targetPath = `/${single}/index.html`;
            }

            if (!targetPath || targetPath === pathname) return null;
            return `${targetPath}${url.search}${url.hash}`;
        } catch (err) {
            return null;
        }
    }

