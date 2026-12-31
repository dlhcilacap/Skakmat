// Menyimpan seluruh aplikasi di perangkat agar bisa dibuka tanpa internet.
const VERSI = 'skakmat-a0b6900267';
const FILES = [
 "./",
 "app.js",
 "board.js",
 "data.js",
 "data/explorer.json",
 "data/library.json",
 "data/names.json",
 "data/p10.json",
 "data/p11.json",
 "data/p12.json",
 "data/p13.json",
 "data/p14.json",
 "data/p2.json",
 "data/p3.json",
 "data/p4.json",
 "data/p5.json",
 "data/p6.json",
 "data/p7.json",
 "data/p8.json",
 "data/p9.json",
 "data/pmeta.json",
 "data2.js",
 "engine.js",
 "engine/stockfish.js",
 "engine/stockfish.wasm",
 "fitur.js",
 "fonts/schibsted-ext.woff2",
 "fonts/schibsted.woff2",
 "icons/ikon-180.png",
 "icons/ikon-192.png",
 "icons/ikon-512.png",
 "icons/ikon-maskable-512.png",
 "index.html",
 "manifest.webmanifest",
 "pieces.css",
 "pieces2.css",
 "pwa.js",
 "vendor/chess.js"
];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSI);
  for (let i = 0; i < FILES.length; i += 6) await c.addAll(FILES.slice(i, i + 6).map(f => new Request(f, { cache: 'reload' })));
  if (!self.registration.active) self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('skakmat-') && k !== VERSI) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSI), hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); } catch (x) { if (e.request.mode === 'navigate') return (await c.match('./')) || Response.error(); throw x; }
  })());
});
