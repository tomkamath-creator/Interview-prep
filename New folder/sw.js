const CACHE_NAME = 'devprep-hub-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './js/app.js',
  './js/store.js',
  './js/utils.js',
  './js/views.js',
  './js/data/dsaData.js',
  './js/data/cheatsheetData.js',
  './js/data/tutorialsData.js',
  './js/data/questpondData.js',
  './js/data/quizData.js',
  './js/data/projectsData.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
