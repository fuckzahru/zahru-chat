/* Simple service worker for zahru chat — caches the shell so it loads instantly on revisit
   Works in Safari's web app mode and regular browsing. Bumped to v2 with network-first navigation
   and auto-update integration via GitHub API.
*/
const CACHE = 'zahru-chat-v2';
const SHELL = [
  './index.html',
  './manifest.json',
  './sw.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    // Clean up old caches
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
      // Claim all clients immediately so the new SW controls the page
      .then(() => self.clients.claim())
  );
});

// Listen for the SKIP_WAITING message from the controlled page
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Navigation requests (index.html etc.): network-first, then cache fallback
  if (e.request.mode === 'navigate' ||
      (e.request.method === 'GET' && url.pathname.endsWith('.html'))) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(async res => {
          // Cache the fresh response in case the user goes offline
          const copy = res.clone();
          const cache = await caches.open(CACHE);
          try { await cache.put(e.request, copy); } catch (_) {}
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || fetch(e.request)))
    );
    return;
  }

  // Other assets: cache-first, fall back to network
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
