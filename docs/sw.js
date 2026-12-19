const CACHE = 'akademik-dilekce-v3';
const DOSYALAR = [
  './', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png',
  './lib/turler.js', './lib/yonetmelik.js', './lib/yonetmelik-dosya.js', './lib/tarih.js', './lib/dilekce.js',
  './lib/claude.js', './lib/ornek.js', './lib/depolama.js',
];

self.addEventListener('install', olay => {
  olay.waitUntil(caches.open(CACHE)
    .then(onbellek => onbellek.addAll(DOSYALAR.map(yol => new Request(yol, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', olay => {
  olay.waitUntil(caches.keys()
    .then(anahtarlar => Promise.all(anahtarlar
      .filter(anahtar => anahtar !== CACHE && /^akademik-dilekce-v\d+$/.test(anahtar))
      .map(anahtar => caches.delete(anahtar))))
    .then(() => self.clients.claim()));
});

const adresler = new Set([...DOSYALAR, './lib/vendor/pdf.min.mjs', './lib/vendor/pdf.worker.min.mjs'].map(yol => new URL(yol, self.location.href).href));
self.addEventListener('fetch', olay => {
  const istek = olay.request;
  if (istek.method !== 'GET' || !adresler.has(istek.url)) return;
  olay.respondWith(caches.open(CACHE).then(async onbellek => {
    const kayit = await onbellek.match(istek);
    if (kayit) return kayit;
    const yanit = await fetch(istek);
    if (yanit.ok && !(yanit.headers.get('content-type') ?? '').includes('text/html')) await onbellek.put(istek, yanit.clone()).catch(() => {});
    return yanit;
  }));
});
