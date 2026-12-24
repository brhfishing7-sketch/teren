// Aplikacija i spremljeni dijelovi karte rade i bez interneta.
const APP = 'app-3', CDN = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(['./', 'ikona.png', CDN + 'leaflet.js', CDN + 'leaflet.css'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('app-') && x !== APP).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (['ipi.eprostor.gov.si', 'lidar.zrc-sazu.si'].includes(u.hostname)) {
    if (r.destination === 'image') e.respondWith(caches.open('karte').then(c => c.match(r.url)).then(m => m || fetch(r)));
  } else if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-cache' }).then(res => { if (res.ok) { const k = res.clone(); caches.open(APP).then(c => c.put('./', k)); } return res; }).catch(() => caches.match('./')));
  } else if (u.origin === location.origin || r.url.startsWith(CDN)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
  }
});
