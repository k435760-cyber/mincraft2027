// CUBELAND service worker: offline play after the first visit.
// Bump VERSION whenever a cached file changes.
const VERSION = 'cubeland-v11.1';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];
const ROOT = new URL('./', self.location).pathname;

// A page load may not be answered with a response that went through a redirect
// (some hosts send index.html to /), so such a response is copied without that mark.
const plain = res => res.redirected ? res.blob().then(b => new Response(b, { status: 200, headers: res.headers })) : res;

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => Promise.all(CORE.map(url =>
        fetch(new Request(url, { cache: 'reload' })).then(res => {
          if (!res.ok) throw new Error(url + ' ' + res.status);
          return plain(res);
        }).then(res => c.put(url, res)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('cubeland-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const path = new URL(req.url).pathname;
  if (req.mode === 'navigate') {
    // The game itself: network first so that updates arrive, the kept copy when offline.
    // Other pages in this folder are none of our business, and an error page is never kept.
    if (path !== ROOT && path !== ROOT + 'index.html') return;
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }
  // The other files of the app: the kept copy first, refreshed in the background.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (hit && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      });
      if (!hit) return net;
      net.catch(() => {});
      return hit;
    })
  );
});
