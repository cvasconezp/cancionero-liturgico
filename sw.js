// Guarda la app y el cancionero para usarlos sin señal; se actualiza en segundo plano.
const CACHE='cancionero-v41';
const SHELL=['/','/app.js','/data/canciones.json','/manifest.webmanifest','/icons/icon.svg','/icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com/.test(u.host))e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));return}
  if(['/rol','/salir','/entrar','/codigo','/m','/videos'].includes(u.pathname)||u.pathname.startsWith('/m/')||u.pathname.startsWith('/_vercel/'))return;
  const key=(u.pathname==='/index.html'||u.pathname==='/misa')?'/':u.pathname;
  e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(key);
    const net=fetch(r).then(res=>{const ct=res.headers.get('content-type')||'';const okType=key.endsWith('.json')?/json/.test(ct):true;if(res.ok&&res.status===200&&okType&&!res.redirected)c.put(key,res.clone());return res}).catch(()=>cached);
    return cached||net}))});
