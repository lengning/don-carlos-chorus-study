// Use Playwright in a clean context, never a singer's profile. Test real browser
// playback clocks for the recorded piano. Stub speech for deterministic queue tests.
const assert=require('node:assert/strict');
const {chromium,webkit,firefox}=require('playwright');
const path=require('node:path');
const http=require('node:http'),fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const url='http://127.0.0.1:8157/don-carlos-chorus-study/';
const mime={'.js':'application/javascript','.html':'text/html','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{
 const loc=new URL(req.url,url);
 const file=path.resolve(root,loc.pathname.replace(/^\/don-carlos-chorus-study\//,'')||'index.html');
 if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file)){
  res.writeHead(404);res.end();return;
 }
 res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res);
});
function ready(){
 if(server.listening)return;
 return new Promise(resolve=>server.listen(8157,'127.0.0.1',resolve));
}
function disconnect(){
 if(!server.listening)return;
 return new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
}
async function check(engine,name){
 await ready();
 const browser=await engine.launch();
 const errors=[];
 try{
  const ctx=await browser.newContext({viewport:{width:375,height:667},hasTouch:true,locale:'en-US'});
  const page=await ctx.newPage();page.setDefaultTimeout(11000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   for(const [k,v] of [['speechSynthesis',{getVoices(){throw Error('Speech permission denied')},cancel(){},speak(){throw Error('Unavailable')}}],['SpeechSynthesisUtterance',class{constructor(text){this.text=text}}]]){
    Object.defineProperty(window,k,{value:v,configurable:true});
   }
   Object.defineProperty(window,'localStorage',{get(){throw Error('Storage permission denied')},configurable:true});
  });
  await page.goto(url);
  await page.waitForSelector('html.ready');
  assert.equal(await page.locator('#jump option').count(),20);
  for(const width of [320,375,412,768,1024,1366]){
   await page.setViewportSize({width,height:width===768?375:812});
   for(const lang of ['zh','fr','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await page.evaluate(()=>{
     for(let i=0;i<19;i++){
      selectSection(i);
      if(!document.querySelector('article.lyric-card')||!document.querySelector('#musicVoice option'))throw Error('Missing lines or voices '+i);
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Overflow '+i+' @ '+innerWidth+' '+document.documentElement.lang);
     }
     openGlossary();
     if(document.querySelectorAll('#glossaryRows tr').length!==157||document.documentElement.scrollWidth>innerWidth+1)throw Error('Glossary at '+innerWidth);
     selectSection(0);
    });
   }
  }
  await page.setViewportSize({width:375,height:667});
  await page.locator('[data-play="all"]').tap();
  await page.waitForSelector('#speechStatus');
  await page.locator('.line-play').first().tap();
  // A browser can advertise a network service yet fail to start a single word.
  await page.evaluate(()=>{
   speechSynthesis.getVoices=()=>[{name:'French cloud',lang:'fr_FR',localService:false}];
   speechSynthesis.speak=u=>u.onerror({error:'network'});
   refreshVoiceList();
  });
  await page.locator('.vocab-actions button').first().tap();
  assert.match(await page.locator('#speechStatus').innerText(),/internet/);
  assert(await page.evaluate(()=>!playing));
  await page.evaluate(()=>{
   speechSynthesis.getVoices=()=>[
    {name:'French cloud',lang:'fr-FR',localService:false},
    {name:'French local',lang:'fr-FR',localService:true}
   ];
   speechSynthesis.speak=u=>{window.lastTestVoice=u.voice.name;u.onstart();u.onend()};
   refreshVoiceList();
  });
  await page.locator('.vocab-actions button').first().tap();
  assert.equal(await page.evaluate(()=>window.lastTestVoice),'French local');
  assert(await page.locator('#speechStatus').isHidden());
  console.log(name,'simulated network voice error and recovery with an installed voice OK');
  await page.locator('.word').first().tap();
  assert(await page.locator('.word-detail').isVisible());
  await page.locator('#ipaToggle').tap();
  assert.equal(await page.locator('.lyric-card > .ipa').count(),0);
  const piano=page.locator('[data-music="-1"]');
  await piano.tap();
  try{
   await page.waitForFunction(()=>activeMusic&&musicPosition(activeMusic)>.16,null,{timeout:16000});
  }catch(e){
   console.error(name,await page.evaluate(()=>({web:ctx&&[ctx.state,ctx.currentTime],active:activeMusic&&[activeMusic.running,activeMusic.loading,activeMusic.position],media:!!(activeMusic&&activeMusic.media),toast:document.querySelector('#toast').textContent})),errors);
   throw e;
  }
  await page.locator('#floatingPlay').tap();
  const paused=await page.evaluate(()=>musicPosition(activeMusic));
  await page.locator('#floatingForward').tap();
  assert(Math.abs(await page.evaluate(()=>musicPosition(activeMusic))-paused-5)<.02);
  await page.locator('#floatingBack').tap();
  await page.locator('#floatingPlay').tap();
  await page.waitForFunction(p=>musicPosition(activeMusic)>p+.1,paused);
  await page.locator('#floatingClose').click();
  await page.locator('#audioOptions summary').click();
  await page.locator('#devicePiano').check();
  await page.waitForFunction(()=>!!mediaSamples);
  await piano.tap();await page.waitForFunction(()=>activeMusic&&activeMusic.media&&musicPosition(activeMusic)>.1);
  await page.locator('#floatingClose').click();
  await page.locator('#recordFile').setInputFiles(path.resolve(__dirname,'../audio/piano-C4.wav'));
  await page.waitForFunction(()=>!!currentRecording());
  await page.locator('[data-play="all"]').click();
  await page.waitForFunction(()=>wholeSpeech&&speechPosition(wholeSpeech)>.1);
  await page.locator('#floatingClose').click();
  await page.locator('#removeRecord').click();
  await page.selectOption('#jump','14');
  const first=await page.evaluate(()=>wholeScoreText());
  await page.selectOption('#musicVoice','1');
  assert.notEqual(await page.evaluate(()=>wholeScoreText()),first);
  await page.selectOption('#jump','glossary');
  await page.locator('#glossarySearch').fill('immense');
  assert(await page.locator('#glossaryRows .glossary-word').count()>0);
  assert.deepEqual(errors,[]);
  console.log(name,'layouts in three languages, controls, interrupted TTS, native audio and user recording OK');
  await ctx.close();
  if(name!=='firefox'){
   const mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3,locale:'zh-CN'});
   const phone=await mobile.newPage();
   phone.on('pageerror',e=>errors.push(e.message));
   await phone.addInitScript(()=>{
    for(const name of ['AudioContext','webkitAudioContext','speechSynthesis']){
     Object.defineProperty(window,name,{value:undefined,configurable:true});
    }
   });
   await phone.goto(url);
   await phone.waitForFunction(()=>!!mediaSamples);
   await phone.locator('.line-piano').first().tap();
   await phone.waitForFunction(()=>activeMusic&&activeMusic.media&&musicPosition(activeMusic)>.1);
   await phone.setViewportSize({width:844,height:390});
   await phone.locator('#floatingPlay').tap();
   assert(await phone.evaluate(()=>!activeMusic.running&&document.body.scrollWidth<=innerWidth+1));
   await phone.locator('#floatingClose').click();
   await mobile.close();
   console.log(name,'mobile portrait, landscape, automatic player fallback OK');
  }
  const online=await browser.newContext();
  const other=await online.newPage();other.on('pageerror',e=>errors.push(e.message));
  await other.goto(url);
  if(await other.evaluate(()=>!!navigator.serviceWorker)){
   await other.waitForFunction(()=>!!navigator.serviceWorker.controller&&offlineReady,null,{timeout:20000});
   // Disconnect the origin itself. WebKit's protocol offline override can
   // abort navigation before the request reaches the worker.
   await disconnect();
   assert.equal(await fetch(url).then(()=>true,()=>false),false);
   if(name==='chromium')await online.setOffline(true);
   await other.reload({waitUntil:'domcontentloaded'});
   await other.waitForSelector('html.ready',{timeout:9000});
   assert.equal(await other.evaluate(()=>sections.length),19);
   assert(await other.evaluate(async()=>{await requestSamples();return mediaSamples.length===4}));
   console.log(name,'offline reload and piano cache OK (origin stopped)');
   await ready();
  }
  assert.deepEqual(errors,[]);
  await online.close();
  const basic=await browser.newPage({javaScriptEnabled:false});
  await basic.goto(url);
  await basic.locator('.boot-reader a').click();
  assert.equal(await basic.locator('section:not(#words)').count(),19);
  assert.equal(await basic.locator('#words article').count(),157);
  console.log(name,'JavaScript-free reader OK');
 }finally{await browser.close()}
}
(async()=>{
 await ready();
 for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
  if(process.argv[2]&&process.argv[2]!==name)continue;
  try{await check(engine,name)}catch(e){console.error(name,e);process.exitCode=1}
 }
})().catch(e=>{console.error(e);process.exitCode=1}).finally(disconnect);
