const CACHE_NAME = 'asm-pwa-v26';
const CACHE_NAME = 'asm-pwa-v29';
const MEDIA_CACHE_NAME = 'asm-media-v2';

const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/events.html',
    '/event.html',
    '/event-register.html',
    '/event-feedback.html',
    '/ticket.html',
    '/halal.html',
    '/jumuah.html',
    '/adhkar.html',
    '/gallery.html',
    '/support.html',
    '/register.html',
    '/privacy.html',
    '/terms.html',
    '/cookies.html',
    '/halal-terms.html',
    '/404.html',
    '/islamic-events/ramadan/index.html',
    '/islamic-events/eid-fitr/index.html',
    '/islamic-events/arafah/index.html',
    '/islamic-events/eid-adha/index.html',
    '/css/styles.css',
    '/css/styles.min.css',
    '/js/main.js',
    '/js/main.min.js',
    '/js/featured-products.js',
    '/js/otp-verify.js',
    '/data/content.json',
    '/data/custom_barcodes.json',
    '/data/featured_products.json',
    '/data/hisn_al_muslim.json',
    '/assets/hero_bg.webp',
    '/assets/hero_bg-mobile.webp',
    '/assets/asm_logo.png',
    '/assets/asm_logo-96.webp',
    '/assets/favicon-192x192.png',
    '/assets/icon-512x512.png',
    '/assets/icon-512x512-maskable.png',
    '/assets/apple-touch-icon.png',
    '/manifest.json'
];

// Install: resiliently pre-cache core application shell so one failed URL never aborts install
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                STATIC_ASSETS.map((url) =>
                    cache.add(url).catch((err) => {
                        console.warn('[SW] Failed to cache during install:', url, err);
                    })
                )
            );
        }).then(() => self.skipWaiting())
    );
});

// Activate: clean up outdated caches while preserving active shell & media caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME && key !== MEDIA_CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Helper: resolve cached local document/resource including extensionless routes (e.g. /events -> /events.html)
async function matchOfflineLocalResource(request, url) {
    const exactMatch = await caches.match(request);
    if (exactMatch) return exactMatch;

    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath !== url.pathname || url.search) {
        const pathMatch = await caches.match(cleanPath);
        if (pathMatch) return pathMatch;
    }

    if (cleanPath !== '/' && !cleanPath.includes('.')) {
        const htmlMatch = await caches.match(`${cleanPath}.html`);
        if (htmlMatch) return htmlMatch;

        const indexMatch = await caches.match(`${cleanPath}/index.html`);
        if (indexMatch) return indexMatch;
    }

    const isNavigation = request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
    if (isNavigation) {
        if (cleanPath === '/event' || cleanPath.startsWith('/event/')) {
            return (await caches.match('/event.html')) || caches.match('/index.html');
        }
        return caches.match('/index.html');
    }

    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
}

// Whitelist of public, non-authenticated GET API endpoints safe to cache offline
function isCacheablePublicApi(url) {
    const p = url.pathname;
    if (url.hostname.includes('openfoodfacts.org') || url.hostname.includes('aladhan.com')) {
        return true;
    }
    if (url.search && url.search.includes('key=')) {
        return false;
    }
    return (
        p === '/api/content' ||
        p === '/api/featured_products' ||
        p === '/api/custom_barcodes' ||
        p === '/api/settings/halal-maintenance' ||
        p === '/api/membership/fee' ||
        p === '/api/prayer_times'
    );
}
// 1. Bypass analytics, turnstile, and non-GET requests
// 2. Dynamic APIs -> Network-first with cache fallback
// 3. Local /assets/ media -> Stale-while-revalidate checking both MEDIA_CACHE_NAME and precached CACHE_NAME
// 4. Local origin pages/CSS/JS -> Network-first with accurate extensionless offline fallback
// 5. External CDNs & fonts -> Stale-while-revalidate
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Bypass non-GET requests, analytics, and Cloudflare Turnstile
    if (
        event.request.method !== 'GET' ||
        url.hostname.includes('google-analytics.com') ||
        url.hostname.includes('googletagmanager.com') ||
        url.hostname.includes('challenges.cloudflare.com')
    ) {
        return;
    }

    // Dynamic APIs: Network-first; only cache safe public read-only endpoints
    if (
        url.pathname.startsWith('/api/') ||
        url.hostname.includes('admin.asmpolimi.it') ||
        url.hostname.includes('openfoodfacts.org') ||
        url.hostname.includes('aladhan.com')
    ) {
        const allowCache = isCacheablePublicApi(url);
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    if (allowCache && networkResponse && networkResponse.status === 200) {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                    }
                    return networkResponse;
                })
                .catch(async () => {
                    const cached = allowCache ? await caches.match(event.request) : null;
                    return cached || new Response(JSON.stringify({ success: false, offline: true, message: 'Offline' }), {
                        status: 503,
                        headers: { 'Content-Type': 'application/json' }
                    });
                })
        );
        return;
    }

    // Local /assets/ images & icons: Stale-while-revalidate preferring precached CACHE_NAME over MEDIA_CACHE_NAME
    if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
        event.respondWith(
            Promise.all([caches.open(CACHE_NAME), caches.open(MEDIA_CACHE_NAME)]).then(async ([shellCache, mediaCache]) => {
                const cachedResponse = (await shellCache.match(event.request)) || (await mediaCache.match(event.request));
                const fetchPromise = fetch(event.request)
                    .then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200) {
                            mediaCache.put(event.request, networkResponse.clone());
                        }
                        return networkResponse;
                    })
                    .catch(() => cachedResponse || new Response('', { status: 503 }));

                if (cachedResponse) {
                    event.waitUntil(fetchPromise);
                    return cachedResponse;
                }
                return fetchPromise;
            })
        );
        return;
    }

    // Local origin HTML, CSS, JS, data/*.json: Network-first so updates appear immediately
    if (url.origin === self.location.origin) {
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                    }
                    return networkResponse;
                })
                .catch(() => matchOfflineLocalResource(event.request, url))
        );
        return;
    }

    // External CDNs & fonts: Stale-while-revalidate
    if (
        url.hostname.includes('fonts.googleapis.com') ||
        url.hostname.includes('fonts.gstatic.com') ||
        url.hostname.includes('cdn.jsdelivr.net')
    ) {
        event.respondWith(
            caches.open(CACHE_NAME).then((cache) => {
                return cache.match(event.request).then((cachedResponse) => {
                    const fetchPromise = fetch(event.request)
                        .then((networkResponse) => {
                            if (networkResponse && networkResponse.status === 200) {
                                cache.put(event.request, networkResponse.clone());
                            }
                            return networkResponse;
                        })
                        .catch(() => cachedResponse);
                    if (cachedResponse) {
                        event.waitUntil(fetchPromise);
                        return cachedResponse;
                    }
                    return fetchPromise;
                });
            })
        );
    }
});
