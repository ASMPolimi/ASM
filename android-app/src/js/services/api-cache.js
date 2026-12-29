// Smart offline API sync, LRU cache, and /api/* proxy
    // ------------------------------------------------------------------
    // Smart Offline API Sync & Caching + /api/* Live Proxy
    // ------------------------------------------------------------------
    function shouldCacheGetUrl(parsed) {
        const host = parsed.hostname;
        const p = parsed.pathname;
        if (host === 'admin.asmpolimi.it' || host === 'asmpolimi.onrender.com') {
            return (
                p === '/api/content' ||
                p === '/api/featured_products' ||
                p === '/api/custom_barcodes' ||
                p === '/api/settings/halal-maintenance' ||
                p === '/api/membership/fee' ||
                p === '/api/prayer_times' ||
                p.startsWith('/api/events/') ||
                (p.startsWith('/api/tickets/') && !p.endsWith('/qr.png'))
            );
        }
        if (host === 'api.aladhan.com') {
            return p.includes('/timingsByCity') || p.includes('/calendarByCity');
        }
        if (host.endsWith('openfoodfacts.org')) {
            return p.startsWith('/api/v2/product/') && p.endsWith('.json');
        }
        return false;
    }

    function isOffProductUrl(parsed) {
        return parsed.hostname.endsWith('openfoodfacts.org') && parsed.pathname.startsWith('/api/v2/product/');
    }

    function cacheKeyForUrl(parsed) {
        if (parsed.hostname === 'admin.asmpolimi.it' || parsed.hostname === 'asmpolimi.onrender.com') {
            return `${API_CACHE_PREFIX}backend:${parsed.pathname}${parsed.search}`;
        }
        return `${API_CACHE_PREFIX}${parsed.hostname}:${parsed.pathname}${parsed.search}`;
    }

    function readCachedJsonBody(parsed) {
        try {
            if (isOffProductUrl(parsed)) {
                const map = JSON.parse(localStorage.getItem(OFF_LRU_CACHE_KEY) || '{}') || {};
                const hit = map[parsed.pathname + parsed.search];
                return hit && hit.body ? hit.body : null;
            }
            const raw = localStorage.getItem(cacheKeyForUrl(parsed));
            if (!raw) return null;
            const entry = JSON.parse(raw);
            return entry && typeof entry.body === 'string' ? entry.body : null;
        } catch (e) {
            return null;
        }
    }

    function pruneOldestApiCaches() {
        try {
            const entries = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith(API_CACHE_PREFIX)) {
                    let ts = 0;
                    try {
                        ts = JSON.parse(localStorage.getItem(k) || '{}').ts || 0;
                    } catch (e) { }
                    entries.push({ k, ts });
                }
            }
            entries.sort((a, b) => a.ts - b.ts);
            entries.slice(0, Math.max(4, Math.ceil(entries.length / 3))).forEach((item) => {
                localStorage.removeItem(item.k);
            });
        } catch (e) { }
    }

    function writeCachedJsonBody(parsed, bodyText) {
        if (!bodyText || bodyText.length > 900000) return;
        try {
            if (isOffProductUrl(parsed)) {
                const map = JSON.parse(localStorage.getItem(OFF_LRU_CACHE_KEY) || '{}') || {};
                const subKey = parsed.pathname + parsed.search;
                map[subKey] = { ts: Date.now(), body: bodyText };
                const sortedKeys = Object.keys(map).sort((a, b) => (map[b].ts || 0) - (map[a].ts || 0));
                const trimmed = {};
                sortedKeys.slice(0, 28).forEach((k) => { trimmed[k] = map[k]; });
                localStorage.setItem(OFF_LRU_CACHE_KEY, JSON.stringify(trimmed));
                return;
            }
            const payload = JSON.stringify({ ts: Date.now(), body: bodyText });
            try {
                localStorage.setItem(cacheKeyForUrl(parsed), payload);
            } catch (quotaErr) {
                pruneOldestApiCaches();
                localStorage.setItem(cacheKeyForUrl(parsed), payload);
            }
            if (parsed.pathname === '/api/content' || parsed.pathname === '/api/custom_barcodes') {
                localStorage.setItem(LAST_SYNC_TS_KEY, String(Date.now()));
            }
        } catch (e) { }
    }

    function makeCachedJsonResponse(bodyText) {
        return new Response(bodyText, {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'X-ASM-Offline-Cache': '1'
            }
        });
    }

    (function installApiFetchProxyAndCache() {
        if (typeof window.fetch !== 'function') return;
        const origFetch = window.fetch.bind(window);

        window.fetch = async function (input, init) {
            let method = (init && init.method) || (input && typeof input === 'object' && input.method) || 'GET';
            method = String(method).toUpperCase();

            let rawUrl = '';
            try {
                rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
            } catch (e) { }

            let targetInput = input;
            let parsed = null;

            if (rawUrl) {
                try {
                    parsed = new URL(rawUrl, window.location.href);
                    // Rewrite same-origin /api/* (except bundled .json files) to live admin backend
                    if (
                        parsed.hostname === APP_HOST &&
                        parsed.pathname.startsWith('/api/') &&
                        !parsed.pathname.endsWith('.json')
                    ) {
                        const rewritten = `${LIVE_API_ORIGIN}${parsed.pathname}${parsed.search}`;
                        parsed = new URL(rewritten);
                        targetInput = (typeof Request !== 'undefined' && input instanceof Request)
                            ? new Request(rewritten, input)
                            : rewritten;
                    }
                } catch (e) {
                    parsed = null;
                }
            }

            const cacheable = method === 'GET' && parsed && shouldCacheGetUrl(parsed);
            if (!cacheable) {
                return origFetch(targetInput, init);
            }

            // Fast offline short-circuit when device has no connectivity
            if (navigator.onLine === false) {
                const cachedOffline = readCachedJsonBody(parsed);
                if (cachedOffline) {
                    return makeCachedJsonResponse(cachedOffline);
                }
            }

            try {
                const res = await origFetch(targetInput, init);
                if (res && res.ok) {
                    const ct = (res.headers && res.headers.get('content-type')) || '';
                    if (ct.includes('json')) {
                        res.clone()
                            .text()
                            .then((txt) => {
                                const trimmed = typeof txt === 'string' ? txt.trim() : '';
                                if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
                                    writeCachedJsonBody(parsed, txt);
                                }
                            })
                            .catch(() => {});
                    }
                    return res;
                }
                if (res && res.status >= 500) {
                    const cached5xx = readCachedJsonBody(parsed);
                    if (cached5xx) return makeCachedJsonResponse(cached5xx);
                }
                return res;
            } catch (networkErr) {
                const cachedFallback = readCachedJsonBody(parsed);
                if (cachedFallback) {
                    return makeCachedJsonResponse(cachedFallback);
                }
                throw networkErr;
            }
        };
    })();

    let warmInFlight = false;
    async function warmOfflineCaches(options) {
        const opts = options || {};
        if (warmInFlight || navigator.onLine === false) return false;
        const lastSync = Number(localStorage.getItem(LAST_SYNC_TS_KEY) || '0');
        if (!opts.force && Date.now() - lastSync < 10 * 60 * 1000) {
            return true;
        }
        warmInFlight = true;
        try {
            const urls = [
                `${LIVE_API_ORIGIN}/api/content`,
                `${LIVE_API_ORIGIN}/api/featured_products`,
                `${LIVE_API_ORIGIN}/api/custom_barcodes`,
                'https://api.aladhan.com/v1/timingsByCity?city=Milan&country=Italy&method=2'
            ];
            await Promise.allSettled(urls.map((u) => window.fetch(u, { cache: 'no-cache' })));
            localStorage.setItem(LAST_SYNC_TS_KEY, String(Date.now()));
            return true;
        } catch (e) {
            return false;
        } finally {
            warmInFlight = false;
        }
    }

