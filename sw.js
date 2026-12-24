// 合言葉の画面と、暗号化した中身を保存する。開いたあとのゲームは obake-app に入る。
// 同じ github.io にほかのゲームもあるので、保存場所の名前は必ず obake- で始め、obake- 以外は消さない。
const V = 'obake-shell-89c87b22b2', APP = 'obake-app', FONT = 'obake-font';
const F = ['index.html', 'game.bin', 'manifest.webmanifest', 'gate.jpg', 'icons/180.png', 'icons/192.png', 'icons/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('obake-shell-') && k !== V);
  if (old.length) await caches.delete(APP); // 新しい版は、次に開いたとき覚えている合言葉で開き直す
  await Promise.all(old.map(k => caches.delete(k))); await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith((async () => {
    const c = await caches.open(FONT), hit = await c.match(e.request.url); if (hit) return hit;
    const r = await fetch(e.request.url, { mode: 'cors', credentials: 'omit' }); if (r.ok) await c.put(e.request.url, r.clone()); return r;
  })());
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const shell = await caches.open(V), app = await caches.open(APP);
    if (e.request.mode === 'navigate') return await app.match(new URL('play.html', self.registration.scope).href) || await shell.match('index.html') || fetch(e.request);
    return await shell.match(e.request, { ignoreSearch: true }) || await app.match(e.request, { ignoreSearch: true }) || fetch(e.request);
  })());
});
