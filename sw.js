// Guarda la app en el teléfono para que abra al instante y sin señal. Los datos (n8n) se piden siempre a la red.
// Los archivos de la app se sirven desde la copia guardada. Una versión nueva llega con un sw.js nuevo:
// se instala en segundo plano y la app recarga en una pantalla segura (ver revisarVersion en app.js).
var V = 'pom-calidad-v48';
var ARCHIVOS = ['./', './index.html', './styles.css', './config.js', './store.js', './checklists.js', './api.js', './app.js', './manifest.webmanifest', './icons/logo-claro.png', './icons/icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(ARCHIVOS.map(function (u) { return new Request(u, { cache: 'reload' }); })); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); }));
  self.clients.claim();
});
// Red con tope de 8 s: con señal muy mala no se queda esperando para siempre.
function red(req) {
  return new Promise(function (res, rej) {
    var t = setTimeout(function () { rej(new Error('lento')); }, 8000);
    fetch(req, { cache: 'no-cache', credentials: 'same-origin' }).then(function (r) { clearTimeout(t); res(r); }, function (e) { clearTimeout(t); rej(e); });
  });
}
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/version\.json$/.test(u.pathname) || /sw\.js$/.test(u.pathname)) return;
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      if (e.request.mode === 'navigate') return c.match('./index.html').then(function (i) { return i || red(e.request); });
      return red(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
    });
  }).catch(function () { return caches.match('./index.html'); }));
});
