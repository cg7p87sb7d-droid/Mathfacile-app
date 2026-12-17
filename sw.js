/* MathFacile Collège — service worker (cache hors-ligne) */
var CACHE = 'mathfacile-v12';
var FILES = [
  './', './index.html', 'styles.css?v=1', 'app.js?v=12',
  'license.js?v=2', 'math-engine.js?v=3', 'solver.js?v=2',
  'manifest.json', 'img/icon.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }));
});

self.addEventListener('fetch', function (e) {
  e.respondWith(
    caches.match(e.request).then(function (r) {
      return r || fetch(e.request);
    })
  );
});
