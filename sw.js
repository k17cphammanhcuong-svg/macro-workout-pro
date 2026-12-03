// =========================================================================
// MACRO & WORKOUT PRO — ZERO-CDN OFFLINE-FIRST SERVICE WORKER (./sw.js)
// Tương thích hoàn toàn với subpath GitHub Pages (https://user.github.io/repo/)
// =========================================================================

const CACHE_NAME = 'macro-pro-v12.6.0';

const PRECACHE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/css/tailwind.min.css',
    './assets/css/app.css',
    './assets/vendor/chart.umd.min.js',
    './assets/vendor/html2canvas.min.js',
    './assets/fonts/plus-jakarta-sans-400-vietnamese.woff2',
    './assets/fonts/plus-jakarta-sans-400-latin-ext.woff2',
    './assets/fonts/plus-jakarta-sans-400-latin.woff2',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './js/data/static-data.js',
    './js/core/storage-sync.js',
    './js/modules/pt-analytics.js',
    './js/app.js'
];

// TUYỆT ĐỐI KHÔNG CACHE các API đồng bộ dữ liệu, Auth & Token người dùng
const NETWORK_ONLY_HOSTS = [
    'firebaseio.com',
    'firebasedatabase.app',
    'googleapis.com',
    'script.google.com'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_ASSETS))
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
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

function isNetworkOnlyHost(hostname) {
    return NETWORK_ONLY_HOSTS.some((domain) => hostname === domain || hostname.endsWith('.' + domain));
}

// Cache-First kết hợp cập nhật nền (Stale-While-Revalidate) cho tài nguyên tĩnh cùng origin
async function cacheFirstWithBackgroundRevalidate(request) {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request, { ignoreSearch: true });

    const networkPromise = fetch(request)
        .then((networkResponse) => {
            if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
                cache.put(request, networkResponse.clone());
            }
            return networkResponse;
        })
        .catch(() => null);

    if (cachedResponse) {
        return cachedResponse;
    }

    const freshResponse = await networkPromise;
    if (freshResponse) {
        return freshResponse;
    }

    if (request.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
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

    // Cache-First + Revalidate cho toàn bộ tài nguyên tĩnh cùng origin
    if (url.origin === self.location.origin) {
        event.respondWith(cacheFirstWithBackgroundRevalidate(request));
    }
});
