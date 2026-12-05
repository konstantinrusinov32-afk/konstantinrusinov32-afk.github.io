// Service worker: сначала сеть, кеш только как запасной вариант без интернета.
// Благодаря этому обновления игры доходят до игроков сразу, без очистки кеша.
const CACHE = 'strike-v2';

self.addEventListener('install', () => {
    self.skipWaiting();                       // новая версия воркера включается сразу
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim()) // и сразу берёт под контроль открытые страницы
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    event.respondWith(
        fetch(req, { cache: 'no-cache' })
            .then(res => {
                if (res && res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE).then(c => c.put(req, copy));
                }
                return res;
            })
            .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
});
