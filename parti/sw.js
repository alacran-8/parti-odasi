// Tek telefon çevrimdışı çalışabilir. Oda bağlantısı için internet gerekir.
const C='parti-v14';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('parti-v')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const kaynak=e.request.mode==='navigate'&&new URL(e.request.url).pathname===new URL(self.registration.scope).pathname?'./':e.request;
  const ag=fetch(e.request);
  e.waitUntil(ag.then(r=>{
    if(r.status===200){
      const kopya=r.clone();
      return caches.open(C).then(c=>c.put(kaynak,kopya));
    }
  }).catch(()=>{}));
  e.respondWith(ag.catch(()=>caches.open(C).then(c=>c.match(kaynak))));
});
