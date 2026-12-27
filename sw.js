// Hálózat először, gyorsítótár offline esetére. Csak a saját fájlokat kezeli.
const C = 'edzesnaplo-12';
const IMG = '0003 0012 0018 0023 0024 0025 0029 0035 0042 0047 0055 0061 0066 0077 0079 0084 0086 0087 0096 0097 0103 0105 0107 0109 0113 0115 0117 0118 0119 0122 0124 0127 0130 0136 0137 0142 0162 0184 0188 0204 0205 0206 0212 0224 0236 0279 0281 0282 0284 0287 0288 0291 0270 0277 m320 m983'.split(' ').flatMap(i => [`img/${i}-1.webp`, `img/${i}-2.webp`]);
const FOOD = 'apple banana beans bread broccoli cabbage carrot cheese chicken corn cucumber egg fish lentil milk mince oats onion passata pasta peas pepper pork potato quark rice skyr tomato tuna'.split(' ').map(i => `img/food/${i}.webp`);
const FILES = [...IMG, ...FOOD, 'img/m1002-1.webp', './', 'index.html', 'style.css', 'app.js', 'logic.js', 'data.js', 'figures.js', 'tips.js', 'rest.js', 'rewards.js', 'mobility.js', 'menu.js', 'cook.js', 'share.js', 'qr.js', 'api.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('edzesnaplo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
