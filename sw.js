// Rangkaian dahulu, simpanan bila tiada internet. Nama cache khas supaya app lain pada alamat sama tidak terganggu.
const PRE = 'planner2027-', CACHE = PRE + 'v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'ikon-senja-180.png', 'ikon-senja-192.png', 'ikon-senja-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !(u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      const r = await (u.origin === location.origin ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)); // sentiasa semak versi baru
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const r = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
      if (r) return r;
      throw err;
    }
  }));
});
