/* VocaBloom service worker — offline-first app shell with a fresh-data fallback. */
const VERSION = 'vocabloom-v5';
const CORE = [
  './',
  './index.html',
  './css/app.css?v=4',
  './js/app.bundle.js?v=5',
  './js/core.js',
  './js/store.js',
  './js/ui.js',
  './js/screens.js',
  './manifest.webmanifest',
  './data/vocabulary.json',
  './data/vocabulary-data.js?v=5',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/icon_vocabulary.png',
  './assets/icon_wrong_answer.png',
  './assets/icon_quiz.png',
  './assets/icon_flashcard.png',
  './assets/illust_student.png',
  './assets/illust_student_male.png',
  './assets/illust_essential_deck.png',
  './assets/illust_my_vocabulary.png',
  './assets/illust_wrong_answer.png',
  './assets/illust_correct_result.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation: network first so a new deployment is picked up, offline falls back
  // to the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // Data: network first, cached copy for offline.
  if (url.pathname.endsWith('/data/vocabulary.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Other assets: cache first, then network.
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
