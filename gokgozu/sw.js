// Dosyaları cihazda saklar; oyun internetsiz de açılır.
const SURUM='gokgozu-1.0.0';
const DOSYA=['./','index.html','manifest.webmanifest','css/oyun.css','lib/three.module.min.js','img/simge-180.png','img/simge-192.png','img/simge-512.png',...['ana','arayuz','cekirdek','dunya','gorev','goruntu','gosterge','kayit','modeller','ses','sim'].map(a=>`js/${a}.js`),...['gorevler','tablolar','telsiz'].map(a=>`veri/${a}.js`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(SURUM).then(c=>Promise.all(DOSYA.map(d=>fetch(d,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(d+' '+r.status);return c.put(d,r)})))).then(()=>{if(!self.registration.active)return self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('gokgozu-')&&k!==SURUM).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='gec')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(SURUM).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))});
