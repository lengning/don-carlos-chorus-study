// Deterministic install and cache tests for a repository under a subdirectory.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'..'),root='https://example.test/don-carlos-chorus-study/';
const listeners={},stores=new Map([['other-app',new Map()],['dc-chorus:'+root+':old',new Map()]]);
let online=true,notified=false;
const urlPath=url=>new URL(url).pathname.slice(new URL(root).pathname.length);
async function fetch(req){
 if(!online)throw Error('offline');
 let name=urlPath(req.url||req)||'index.html';
 return new Response(fs.readFileSync(path.join(base,name)));
}
const caches={
 async open(id){
  if(!stores.has(id))stores.set(id,new Map());
  const data=stores.get(id);
  return {
   put:async(url,res)=>data.set(url,res.clone()),
   match:async url=>data.get(url)?.clone(),
   keys:async()=>Array.from(data.keys()).map(url=>new Request(url)),
   addAll:async requests=>{
    for(let r of requests)data.set(r.url,await fetch(r));
   }
  }
 },
 keys:async()=>Array.from(stores.keys()),
 match:async(url,opts)=>stores.get(opts.cacheName)?.get(url)?.clone(),
 delete:async k=>stores.delete(k)
};
const self={registration:{scope:root},clients:{claim:async()=>{}},addEventListener:(n,f)=>listeners[n]=f,skipWaiting:async()=>{}};
const context=vm.createContext({caches,fetch,URL,Request,Response,setTimeout,clearTimeout,self});
vm.runInContext(fs.readFileSync(path.join(base,'sw.js'),'utf8'),context);
function fire(name,event={}){
 let p;
 listeners[name]({...event,waitUntil:e=>p=e,respondWith:e=>p=e});
 return p;
}
function get(url,mode='cors',method='GET',headers={}){
 return fire('fetch',{request:{url,mode,method,headers:new Headers(headers)}});
}
(async()=>{
 await fire('install');await fire('activate');
 assert(stores.has('other-app'));assert(!stores.has('dc-chorus:'+root+':old'));
 await fire('message',{data:'dc-check',source:{postMessage:x=>notified=x.ready}});
 assert(notified);
 online=false;
 const index=await(await get(root+'?passage=3','navigate')).text();
 const release=index.match(/name="dc-release" content="(\d{8}-\d+)"/)[1];
 assert(index.includes('id="releaseTag">v'+release+'<'),'visible release must match cached app');
 assert(index.includes('<time datetime="'));
 assert.equal(get(root+'index.html?check=1234'),undefined,'version check requires a live response');
 const scripts=Array.from(index.matchAll(/(?:href|src)="([^"]+\.(?:js|css)\?[^"]*)"/g),m=>m[1]);
 assert(scripts.length>=10);
 for(const resource of [...scripts,'reader.html','audio/words.mp3?v='+release,'audio/words.wav?v='+release,'audio/single.mp3?v='+release,'audio/single.wav?v='+release,'audio/additions.mp3?v='+release,'audio/additions.wav?v='+release,'audio/credits.html?v='+release,'audio/bonjour.mp3?v='+release,...['G4','A5','C4','D5'].flatMap(p=>['wav','mp3'].map(ext=>'audio/piano-'+p+'.'+ext))]){
  const res=await get(root+resource);
  assert(res&&res.ok,resource+' must be available offline');
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),fs.readFileSync(path.join(base,resource.split('?')[0])));
 }
 assert.equal(get(root+'not-managed'),undefined);
 assert.equal(get(root+'reader.html','cors','POST'),undefined);
 assert.equal(get(root+'reader.html','cors','GET',{range:'bytes=0-1'}),undefined);
 assert.equal(get('https://example.test/another-page/','navigate'),undefined);
 console.log('PASS: install, offline reload and exact cached study files, both audio formats, cache isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});
