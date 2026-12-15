// wiciCT Learn offline cache. Bump VERSION when files change so iPads fetch the update.
const VERSION = 'wcl-0.7.0';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/structures.js', 'js/i18n.js', 'js/viewer.js', 'js/contour.js', 'js/rt.js', 'js/rt_physics.js', 'js/rt_anim2.js', 'js/tumours.js', 'js/app.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'cases/index.json', 'tumours/index.json'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(SHELL);
    // pre-cache every case so the app works with no network
    const cases = await (await fetch('cases/index.json')).json();
    for (const k of cases) await c.addAll([`cases/${k.id}/case.json`, `cases/${k.id}/ct.bin.gz`, `cases/${k.id}/labels.bin.gz`]);
    // tumour cases (small, a few MB each)
    const tum = await (await fetch('tumours/index.json')).json();
    for (const k of tum) await c.addAll([`tumours/${k.id}/ct.bin.gz`, `tumours/${k.id}/mask.bin.gz`]);
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((resp) => {
    if (resp.ok && new URL(e.request.url).origin === location.origin) { const cp = resp.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); }
    return resp;
  })));
});
