const cacheName='theofides-2026-12-29-quaresma';
const audioCache='theofides-audio-v2';
const assets=["./app.js", "./art/sacred.js", "./art/bible.webp", "./art/hero.webp", "./art/inicio-manha.jpg", "./art/lilies.webp", "./art/rosary.webp", "./art/verso-deserto.jpg", "./art/verso-prodigo.jpg", "./art/via/01.webp", "./art/via/02.webp", "./art/via/03.webp", "./art/via/04.webp", "./art/via/05.webp", "./art/via/06.webp", "./art/via/07.webp", "./art/via/08.webp", "./art/via/09.webp", "./art/via/10.webp", "./art/via/11.webp", "./art/via/12.webp", "./art/via/13.webp", "./art/via/14.webp", "./bible.js", "./daily.js", "./data/bible.json", "./data/daily-calendar.js", "./data/daily-license.txt", "./data/daily-saints.js", "./fonts/OFL-Baskervville.txt", "./fonts/OFL-DMSans.txt", "./fonts/baskervville-it.ttf", "./fonts/baskervville.ttf", "./fonts/dm.ttf", "./formation.js", "./icons/192.png", "./icons/512.png", "./icons/apple.png", "./icons/mark.svg", "./index.html", "./install.js", "./launch/paisagem.jpg", "./launch/retrato.jpg", "./manifest.webmanifest", "./confissao.js", "./marks.js", "./media/ao-cair-da-tarde.jpg", "./media/ao-cair-da-tarde.mp3", "./media/media.css", "./media/oracao-da-manha.jpg", "./media/oracao-da-manha.mp4", "./media/oracao-da-manha.vtt", "./media/primeira-luz.jpg", "./media/primeira-luz.mp3", "./media/silencio-da-capela.jpg", "./media/silencio-da-capela.mp3", "./media.js", "./prayer.js", "./quaresma-dias.js", "./quaresma.js", "./share-image.js", "./shared.js", "./viasacra.js", "./style.css"];

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(assets.map(path=>new Request(path,{cache:'reload',credentials:'same-origin'})));
 await cache.put('./offline-ready',new Response('ready'));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys();await Promise.all(names.filter(k=>k.startsWith('theofides-')&&k!==cacheName&&k!==audioCache).map(k=>caches.delete(k)));await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==location.origin)return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 if(req.mode==='navigate'){const shell=await cache.match('./index.html');return shell||fetch(req)}
 let hit=await cache.match(req,{ignoreSearch:true});
 const isAudio=url.pathname.includes('/audio/')&&url.pathname.endsWith('.mp3');
 if(!hit&&isAudio){
  /* Orações gravadas: baixa o arquivo inteiro uma vez e passa a servir do aparelho, também offline. */
  const audio=await caches.open(audioCache);hit=await audio.match(url.href);
  if(!hit){try{const full=await fetch(url.href,{credentials:'same-origin'});if(full.ok&&full.status===200){await audio.put(url.href,full.clone());hit=full}}catch{}}
 }
 if(!hit)return fetch(req);
 const range=req.headers.get('Range');if(!range)return hit;
 const match=range.match(/^bytes=(\d*)-(\d*)$/);if(!match||(!match[1]&&!match[2]))return fetch(req);
 const buf=await hit.arrayBuffer(),size=buf.byteLength;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(buf.slice(start,end+1),{status:206,headers:{'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream'}});
 })());
});
