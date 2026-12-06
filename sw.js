// =========================================================================
// MACRO & WORKOUT PRO — ZERO-CDN OFFLINE-FIRST SERVICE WORKER (./sw.js)
// Tương thích hoàn toàn với subpath GitHub Pages (https://user.github.io/repo/)
// =========================================================================

const SW_APP_VERSION = '13.6.6';
const CACHE_NAME = `macro-pro-v${SW_APP_VERSION}`;

const PRECACHE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/css/tailwind.min.css',
    './assets/css/app.css',
    './assets/vendor/chart.umd.min.js',
    './assets/vendor/html2canvas.min.js',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './js/data/static-data.js',
    './js/core/storage-sync.js',
    './js/modules/pt-analytics.js',
    './js/app.js',
    './js/modules/focus-workout.js'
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

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_ASSETS))
            .then(() => self.skipWaiting())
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

// HTML, App JS, CSS và manifest dùng Network-First để GitHub Pages luôn nhận bản sửa lỗi mới nhất ngay khi có mạng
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
        const networkResponse = await fetch(request, { cache: 'no-cache' });
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            cache.put(request, networkResponse.clone());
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
            event.respondWith(cacheFirstWithBackgroundRevalidate(request));
        }
    }
});
