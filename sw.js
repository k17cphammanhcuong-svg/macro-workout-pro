// =========================================================================
// MACRO & WORKOUT PRO — ZERO-CDN OFFLINE-FIRST SERVICE WORKER (./sw.js)
// Tương thích hoàn toàn với subpath GitHub Pages (https://user.github.io/repo/)
// =========================================================================

const SW_APP_VERSION = '13.13.1';
const CACHE_NAME = `macro-pro-v${SW_APP_VERSION}`;

const PRECACHE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/css/tailwind.min.css',
    './assets/css/app.css',
    './assets/fonts/plus-jakarta-sans-400-vietnamese.woff2',
    './assets/fonts/plus-jakarta-sans-400-latin-ext.woff2',
    './assets/fonts/plus-jakarta-sans-400-latin.woff2',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './js/config/brand-config.js',
    './js/data/static-data.js',
    './js/core/storage-sync.js',
    './js/modules/auth-accounts.js',
    './js/modules/workout-engine.js',
    './js/modules/nutrition-macros.js',
    './js/modules/charts-photos.js',
    './js/modules/gym-companion.js',
    './js/app.js',
    './js/modules/focus-workout.js',
    './js/data/workout-programs.js',
    './js/modules/pt-analytics.js',
    './assets/vendor/chart.umd.min.js',
    './assets/vendor/html2canvas.min.js'
];

// TUYỆT ĐỐI KHÔNG CACHE các API đồng bộ dữ liệu, Auth, Token & Google Translate online
const NETWORK_ONLY_HOSTS = [
    'firebaseio.com',
    'firebasedatabase.app',
    'googleapis.com',
    'script.google.com',
    'translate.google.com',
    'translate.googleapis.com',
    'translate-pa.googleapis.com',
    'gstatic.com'
];

const NETWORK_TIMEOUT_MS = 3500;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.all(
                PRECACHE_ASSETS.map((assetUrl) =>
                    fetch(new Request(assetUrl, { cache: 'reload' }))
                        .then((res) => {
                            if (res && res.ok) {
                                return cache.put(assetUrl, res);
                            }
                            return Promise.resolve();
                        })
                        .catch(() => cache.add(assetUrl).catch(() => {}))
                )
            ))
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                    return Promise.resolve();
                })
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data.type === 'GET_SW_VERSION' && event.ports && event.ports[0]) {
        event.ports[0].postMessage({ version: SW_APP_VERSION, cacheName: CACHE_NAME });
    }
});

function isNetworkOnlyHost(hostname) {
    return NETWORK_ONLY_HOSTS.some((domain) => hostname === domain || hostname.endsWith('.' + domain));
}

function fetchWithTimeout(request, init, timeoutMs) {
    if (typeof AbortController === 'undefined') {
        return fetch(request, init);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(request, { ...(init || {}), signal: controller.signal })
        .finally(() => clearTimeout(timer));
}

function normalizeCacheKeyRequest(request) {
    try {
        const url = new URL(typeof request === 'string' ? request : request.url);
        if (url.origin === self.location.origin && url.searchParams.has('v')) {
            url.searchParams.delete('v');
            return new Request(url.toString(), { method: 'GET' });
        }
    } catch (_e) {}
    return request;
}

function safeCachePut(cache, request, response) {
    try {
        return cache.put(normalizeCacheKeyRequest(request), response).catch(() => {});
    } catch (_e) {
        return Promise.resolve();
    }
}

// HTML, App JS, CSS và manifest dùng Network-First (có timeout 3.5s) để vừa nhận bản sửa lỗi mới nhất vừa không treo khi mạng gym yếu
function shouldUseNetworkFirst(request, url) {
    if (request.mode === 'navigate') return true;
    const pathname = url.pathname || '';
    if (pathname.endsWith('/') || pathname.endsWith('.html') || pathname.endsWith('manifest.json')) return true;
    if (pathname.includes('/assets/vendor/')) return false;
    return pathname.endsWith('.js') || pathname.endsWith('.css');
}

async function networkFirstWithCacheFallback(request) {
    const cache = await caches.open(CACHE_NAME);
    try {
        const networkResponse = await fetchWithTimeout(request, { cache: 'no-cache' }, NETWORK_TIMEOUT_MS);
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            safeCachePut(cache, request, networkResponse.clone());
        }
        return networkResponse;
    } catch (_err) {
        const cachedResponse = await cache.match(request, { ignoreSearch: true });
        if (cachedResponse) {
            return cachedResponse;
        }
        if (request.mode === 'navigate') {
            const fallback = await cache.match('./index.html');
            if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable (Offline)' });
    }
}

// Cache-First kết hợp cập nhật nền cho font, icon và vendor tĩnh
async function cacheFirstWithBackgroundRevalidate(request, event) {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request, { ignoreSearch: true });

    const networkPromise = fetchWithTimeout(request, {}, NETWORK_TIMEOUT_MS * 2)
        .then((networkResponse) => {
            if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
                return safeCachePut(cache, request, networkResponse.clone()).then(() => networkResponse);
            }
            return networkResponse;
        })
        .catch(() => null);

    if (cachedResponse) {
        if (event && typeof event.waitUntil === 'function') {
            event.waitUntil(networkPromise);
        }
        return cachedResponse;
    }

    const freshResponse = await networkPromise;
    if (freshResponse) {
        return freshResponse;
    }

    return new Response('Offline', { status: 503, statusText: 'Service Unavailable (Offline)' });
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

    // Network-Only tuyệt đối cho Firebase, Google APIs (Auth/Token), Apps Script
    if (isNetworkOnlyHost(url.hostname)) {
        return;
    }

    if (url.origin === self.location.origin) {
        if (shouldUseNetworkFirst(request, url)) {
            event.respondWith(networkFirstWithCacheFallback(request));
        } else {
            event.respondWith(cacheFirstWithBackgroundRevalidate(request, event));
        }
    }
});
