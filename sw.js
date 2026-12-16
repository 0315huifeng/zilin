/* 字林 offline cache: the app files are stored on first visit; every later visit is served from the cache
   at once and refreshed in the background, so the app opens offline and picks up updates on the next launch. */
const CACHE = 'zilin-v11';
const CORE = ['./', 'index.html', 'bank.js', 'reading.js', 'video.js', 'words.json', 'words-toeic.json', 'words-paper.json', 'logo.png',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest',
  ...['gecko-adult', 'gecko-baby', 'gecko-back', 'gecko-celebrate', 'gecko-cheer', 'gecko-eat', 'gecko-egg', 'gecko-glance', 'gecko-happy', 'gecko-hungry', 'gecko-sleep', 'gecko-sleepy', 'gecko-sulk', 'gecko-young', 'hamster-adult', 'hamster-baby', 'hamster-back', 'hamster-glance', 'hamster-celebrate', 'hamster-cheer', 'hamster-eat', 'hamster-egg', 'hamster-happy', 'hamster-hungry', 'hamster-neutral', 'hamster-sleep', 'hamster-sleepy', 'hamster-sulk', 'hamster-young', 'item-bento', 'item-berry', 'item-cricket', 'item-heart', 'item-scraps', 'item-seed', 'item-stash', 'item-worm'].map(f => 'pets/' + f + '.webp')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!mine && !fonts) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: mine });
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }).catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()));
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
