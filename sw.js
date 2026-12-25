// Scope all reads, writes and cleanup to this dashboard on the shared Pages origin.
const version='20261225-16';
const root=self.registration.scope;
const prefix='dc-chorus:'+root+':';
const cacheName=prefix+version;
const absolute=path=>new URL(path,root).href;
const index=absolute('index.html');
const assets=['style.css','data.js','localized-data.js','ui.js','music-data.js','score-repeats.js','app.js','playback.js','word-index.js','word-player.js','audio/words.mp3','audio/words.wav','audio/single.mp3','audio/single.wav','audio/additions.mp3','audio/additions.wav','audio/credits.html','audio/bonjour.mp3','piano-media.js','music.js']
 .map(path=>absolute(path+'?v='+version));
assets.push(absolute('reader.html'));
for(const note of ['C4','G4','D5','A5']){
 for(const ext of ['mp3','wav'])assets.push(absolute('audio/piano-'+note+'.'+ext));
}
const managed=new Set(assets);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const page=await fetch(index,{cache:'reload'});
  if(!page.ok||!(await page.clone().text()).includes('name="dc-release" content="'+version+'"'))throw Error('Waiting for Pages release');
  const cache=await caches.open(cacheName);
  await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await cache.put(index,page);
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
})()));
self.addEventListener('message',event=>{
 if(event.data!=='dc-check'||!event.source)return;
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const files=new Set((await cache.keys()).map(r=>r.url));
  event.source.postMessage({type:'dc-offline',ready:files.has(index)&&assets.every(a=>files.has(a))});
 })());
});
async function navigate(request){
 // Always ask for current HTML online. Only use a previously complete release offline.
 const cached=caches.match(index,{cacheName}).catch(()=>null);
 if(self.navigator&&self.navigator.onLine===false){
  const saved=await cached;if(saved)return saved;
 }
 const live=fetch(request,{cache:'no-cache'}).catch(()=>null);
 let timer;
 const first=await Promise.race([live,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),4000)})]);
 clearTimeout(timer);
 if(first&&first.ok)return first;
 return (await cached)||first||(await live)||Response.error();
}
async function asset(request){
 let cache;
 try{
  cache=await caches.open(cacheName);
  const hit=await cache.match(request.url);if(hit)return hit;
 }catch(e){}
 const res=await fetch(request);
 if(res.ok&&cache)try{await cache.put(request.url,res.clone())}catch(e){}
 return res;
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 if(req.mode==='navigate'&&[root,index].includes(req.url.split('?')[0])){
  event.respondWith(navigate(req));return;
 }
 if(managed.has(req.url))event.respondWith(asset(req));
});
