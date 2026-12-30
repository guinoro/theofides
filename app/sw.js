const cacheName='theofides-2026-12-30-conta';
const audioCache='theofides-audio-v2';
const assets=["./app.js", "./art/bible.webp", "./art/hero.webp", "./art/inicio-manha.jpg", "./art/inicio-manha.webp", "./art/lilies.webp", "./art/obras/dolorosos-1-p.webp", "./art/obras/dolorosos-1.webp", "./art/obras/dolorosos-2-p.webp", "./art/obras/dolorosos-2.webp", "./art/obras/dolorosos-3-p.webp", "./art/obras/dolorosos-3.webp", "./art/obras/gloriosos-1-p.webp", "./art/obras/gloriosos-1.webp", "./art/obras/gloriosos-2-p.webp", "./art/obras/gloriosos-2.webp", "./art/obras/gloriosos-3-p.webp", "./art/obras/gloriosos-3.webp", "./art/obras/gloriosos-4-p.webp", "./art/obras/gloriosos-4.webp", "./art/obras/gozosos-1-p.webp", "./art/obras/gozosos-1.webp", "./art/obras/gozosos-2-p.webp", "./art/obras/gozosos-2.webp", "./art/obras/gozosos-4-p.webp", "./art/obras/gozosos-4.webp", "./art/obras/gozosos-5-p.webp", "./art/obras/gozosos-5.webp", "./art/obras/lectio-bom-pastor-p.webp", "./art/obras/lectio-bom-pastor.webp", "./art/obras/lectio-emaus-p.webp", "./art/obras/lectio-emaus.webp", "./art/obras/lectio-marta-e-maria-p.webp", "./art/obras/lectio-marta-e-maria.webp", "./art/obras/lectio-samaritano-p.webp", "./art/obras/lectio-samaritano.webp", "./art/obras/lectio-videira-p.webp", "./art/obras/lectio-videira.webp", "./art/obras/luminosos-1-p.webp", "./art/obras/luminosos-1.webp", "./art/obras/luminosos-3-p.webp", "./art/obras/luminosos-3.webp", "./art/obras/luminosos-4-p.webp", "./art/obras/luminosos-4.webp", "./art/obras/luminosos-5-p.webp", "./art/obras/luminosos-5.webp", "./art/obras/novena-aparecida-p.webp", "./art/obras/novena-aparecida.webp", "./art/obras/novena-espirito-santo-p.webp", "./art/obras/novena-espirito-santo.webp", "./art/obras/novena-santa-teresinha-p.webp", "./art/obras/novena-santa-teresinha.webp", "./art/obras/novena-sao-jose-p.webp", "./art/obras/novena-sao-jose.webp", "./art/rosary.webp", "./art/sacred.js", "./art/verso-deserto.jpg", "./art/verso-deserto.webp", "./art/verso-prodigo.jpg", "./art/verso-prodigo.webp", "./bible.js", "./conta-config.js", "./conta-tela.js", "./conta.js", "./daily.js", "./data/bible.json", "./data/daily-calendar.js", "./data/daily-license.txt", "./data/daily-saints.js", "./fonts/OFL-Baskervville.txt", "./fonts/OFL-DMSans.txt", "./fonts/baskervville-it.ttf", "./fonts/baskervville.ttf", "./fonts/dm.ttf", "./formation.js", "./icons/192.png", "./icons/512.png", "./icons/apple.png", "./icons/mark.svg", "./index.html", "./install.js", "./launch/paisagem.jpg", "./launch/retrato.jpg", "./manifest.webmanifest", "./marks.js", "./media.js", "./media/ao-cair-da-tarde.jpg", "./media/ao-cair-da-tarde.mp3", "./media/media.css", "./media/oracao-da-manha.jpg", "./media/oracao-da-manha.mp4", "./media/oracao-da-manha.vtt", "./media/primeira-luz.jpg", "./media/primeira-luz.mp3", "./media/silencio-da-capela.jpg", "./media/silencio-da-capela.mp3", "./prayer.js", "./share-image.js", "./shared.js", "./sincroniza.js", "./style.css"];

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
