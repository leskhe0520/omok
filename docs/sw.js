// 인터넷이 없어도 열리게 한다. 연결돼 있으면 새 판을 먼저 받고, 3초 안에 안 오면 저장해 둔 것을 연다
const C='omok-3',CORE=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('omok-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!=location.origin&&!font)return;
  const key=r.mode=='navigate'?'./':r;
  e.respondWith(caches.open(C).then(async c=>{const old=await c.match(key,{ignoreSearch:!font});if(font&&old)return old;
    const net=fetch(r).then(x=>{if(x.ok||x.type=='opaque')c.put(key,x.clone());return x});net.catch(()=>{});
    if(!old)return net;return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),new Promise(z=>setTimeout(()=>z(old),3000))])}))});
