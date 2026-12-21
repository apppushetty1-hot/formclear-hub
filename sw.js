/* FormClear service worker — offline caching for cyber cafés and Grama One centres */
const CACHE = 'formclear-v1';
const PRECACHE = [
  './',
  './index.html',
  './guides/uucms.html',
  './guides/ssp-post-matric.html',
  './guides/nadakacheri.html',
  './guides/seva-sindhu.html',
  './guides/nsp-otr.html',
  './guides/abc-apaar-npci.html',
  './tools/doc-fixer.html',
  './legal/about.html',
  './legal/privacy.html',
  './legal/disclaimer.html',
  './assets/css/main.css',
  './assets/js/app.js',
  './assets/js/guide.js',
  './assets/js/search.js',
  './assets/js/doc-fixer.js',
  './data/portals.js',
  './assets/icon.svg',
  './manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(PRECACHE).catch(function () { return undefined; });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return cached;
      });
      return cached || network;
    })
  );
});
