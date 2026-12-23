/* Simple service worker for zahru chat — caches the shell so it loads instantly on revisit
   Works in Safari's web app mode and regular browsing. */
const CACHE = 'zahru-chat-v1';
const FILES = [
  './index.html',
  './manifest.json',
  './sw.js'
];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES))
  );
});
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
