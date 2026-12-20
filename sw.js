/* Oflayn kesh. Avval internetdan yangi versiya olinadi; internet bo'lmasa saqlangan nusxa ishlatiladi. */
const CACHE = 'sensor-nutq-v6';
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css', 'js/i18n.js', 'js/data.js', 'js/data_ru.js', 'js/common.js', 'js/store.js', 'js/audio.js', 'js/sfx.js', 'js/face.js', 'voice/uz/index.json',
  'js/feedback.js', 'js/games.js', 'js/tools.js', 'js/lexicon.js', 'js/app.js', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'sensor-nutq-voice').map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    // eski versiyada ochiq turgan sahifalarni yangi versiyaga qayta yuklash
    .then(() => self.clients.matchAll({ type: 'window' })).then(cs => cs.forEach(c => c.navigate(c.url).catch(() => {}))));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const same = new URL(req.url).origin === location.origin;
  e.respondWith(fetch(same ? req.url : req, same ? { cache: 'no-cache' } : undefined).then(resp => {
    if (resp.ok && same) { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return resp;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
