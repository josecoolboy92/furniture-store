// Keeps the app opening without internet. Always tries the network first, so updates show at once.
const CACHE = 'fs-v3';
const FILES = ['./', 'index.html', 'sales.html', 'admin.html', 'common.js', 'common.css', 'config.js',
  'manifest-sales.json', 'manifest-admin.json', 'icons/sales-192.png', 'icons/admin-192.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('supabase.co') || u.hostname === 'api.telegram.org') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
