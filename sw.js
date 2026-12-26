// CUBELAND service worker: offline play after the first visit.
// Bump VERSION whenever a cached file changes.
const VERSION = 'cubeland-v15';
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
// The addresses of these files. Whatever else is asked for passes by untouched.
const MINE = new Set(CORE.map(u => new URL(u, self.location).pathname));
const PAGE = './index.html';
const store = () => caches.open(VERSION); // only this cache is read and written; others on the same address are not ours

// A page load may not be answered with a response that went through a redirect
// (some hosts send index.html to /), so such a response is copied without that mark.
const plain = res => res.redirected ? res.blob().then(b => new Response(b, { status: 200, headers: res.headers })) : res;
// Kept is only a whole answer that came straight from our own host, and as the page only a page.
const good = (res, page) => res.status === 200 && res.type === 'basic' && !res.redirected && (!page || /^text\/html\b/i.test(res.headers.get('content-type') || ''));

self.addEventListener('install', e => {
  e.waitUntil(
    store()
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
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !MINE.has(url.pathname)) return;
  const page = req.mode === 'navigate', key = page ? PAGE : url.pathname;
  const net = fetch(req), kept = () => store().then(c => c.match(key));
  // Every good answer from the net replaces the kept copy, also when it comes too late for this time.
  e.waitUntil(net.then(res => {
    if (!good(res, page)) return;
    const copy = res.clone();
    return store().then(c => c.put(key, copy));
  }).catch(() => {}));
  if (page) {
    // The game itself: network first so that updates arrive, the kept copy when offline. A connection
    // that is there but does not answer must not hold the game back either: after 4 seconds the copy is used.
    // The same goes for a server that only answers that it is out of order.
    const slow = new Promise((_, no) => setTimeout(no, 4000)), sound = net.then(res => { if (res.status >= 500) throw res; return res; });
    e.respondWith(Promise.race([sound, slow]).catch(() => kept().then(hit => hit || net)));
  } else {
    // The other files of the app: the kept copy first.
    e.respondWith(kept().then(hit => hit || net));
  }
});
