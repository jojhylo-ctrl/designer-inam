const CACHE='inam-designer-iphone-v108';
const FILES=['./','./index.html','./styles.css','./app.js','./pro-tools.js','./pdf.min.js','./pdf.worker.min.js','./assets.js','./elements-art-1.js','./elements-art-2.js','./fonts.js','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./butterfly-logo.webp','./app-bg.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
