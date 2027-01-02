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
// Test the iOS code path, including a start event without audible output.
// Emulation verifies user actions and voice selection, never a physical speaker.
async function recordedFrench(page,name,gesture='tap'){
 let step='';
 const press=selector=>{step=selector;return page.locator(selector).first()[gesture]()};
 // Only inspect the dedicated, isolated CI null sink. Never capture a microphone.
 let meter=null,peak=0,loud=0;
 if(process.env.GITHUB_ACTIONS==='true'&&process.platform==='linux'){
  meter=require('node:child_process').spawn('parec',['--raw','-d','rehearsal.monitor','--rate=24000','--format=s16le','--channels=1','--latency-msec=40']);
  meter.stdout.on('data',block=>{
   for(let i=0;i<block.length-1;i+=2){
    const sample=Math.abs(block.readInt16LE(i));
    peak=Math.max(peak,sample);if(sample>300)loud++;
   }
  });
  meter.stderr.on('data',data=>console.error('Output meter',String(data)));
 }
 const playingAudio=()=>page.waitForFunction(()=>shortPlayer&&shortPlayer.media&&shortPlayer.media.currentTime>.045&&!shortPlayer.media.muted,null,{timeout:8500});
 try{
  await page.waitForFunction(()=>!!wordBank,null,{timeout:9000});
  const format='mp3';
  assert.equal(await page.inputValue('#pronunciation'),format);
  const rateIs=(target,short=false)=>page.evaluate(([value,short])=>{
   const media=short?shortPlayer?.media:wholeSpeech?.recording?.media;
   return !!media&&Math.abs(media.playbackRate-value)<1e-5&&Math.abs(media.defaultPlaybackRate-value)<1e-5;
  },[target,short]);
  const originalPianoRate=await page.inputValue('#musicRate');
  assert.equal(await page.inputValue('#rate'),'1');
  assert.deepEqual(await page.locator('#rate option').evaluateAll(opts=>opts.map(o=>o.value)),['0.75','0.9','1','1.25','1.5','2']);
  assert.equal(await page.locator('#flowVoice').getAttribute('aria-pressed'),'true');
  assert(await page.evaluate(()=>voiceSet==='flow'&&wordBank.byteLength===wordBankSize));
  console.log(name,'MP3 support',await page.evaluate(()=>new Audio().canPlayType('audio/mpeg')));
  assert.equal(await page.locator('#pronunciation').getAttribute('aria-describedby'),'pronunciationHelp');
  assert(await page.locator('#pronunciationHelp').isVisible());
  assert.match(await page.locator('#pronunciationHelp').innerText(),/MP3.*WAV/);
  assert(await page.locator('#wordTest').isHidden());
  await press('#audioOptions > summary');
  await press('#wordTest');await playingAudio();
  assert(await rateIs(.6,true),'Bonjour uses practice speed');
  await press('#audioOptions > summary');
  await press('[data-play="all"]');
  await page.waitForFunction(()=>wholeSpeech&&wholeSpeech.recording&&wholeSpeech.recording.clips&&speechPosition(wholeSpeech)>.16);
  assert(await page.evaluate(()=>!shortPlayer&&wholeSpeech.recording.media.src.startsWith('blob:')&&!wholeSpeech.recording.media.muted&&wholeSpeech.recording.media.volume>0));
  assert(await rateIs(.6),'MP3 1x should play at 0.6');
  if(meter){
   await page.waitForFunction(()=>speechPosition(wholeSpeech)>.45);
   peak=loud=0;
   await page.waitForFunction(()=>speechPosition(wholeSpeech)>1.65);
   console.log(name,format,'output on virtual speaker, peak',peak,'active samples',loud);
   assert(peak>1000&&loud>250,'MP3 speaker signal was silent');
  }
  await press('#floatingPlay');
  const before=await page.evaluate(()=>getTransport('speech'));
  assert(await page.evaluate(()=>!wholeSpeech.running&&wholeSpeech.recording.media.paused));
  const cue=await page.locator('#floatingDetail').innerText();
  await page.selectOption('#rate','1.25');
  assert(await rateIs(.75));
  const after=await page.evaluate(()=>getTransport('speech'));
  assert(!after.running&&after.sourcePosition===before.sourcePosition);
  assert(Math.abs(after.total*1.25-before.total)<.001);
  assert.equal(await page.locator('#floatingDetail').innerText(),cue);
  await press('#floatingForward');
  assert(Math.abs(await page.evaluate(()=>getTransport('speech').position)-after.position-5)<.05);
  await press('#floatingPlay');
  await page.waitForFunction(t=>wholeSpeech&&getTransport('speech').position>t+5.1,after.position);
  await press('#floatingBack');
  await page.waitForFunction(t=>wholeSpeech&&getTransport('speech').position<t+3&&wholeSpeech.running,after.position);
  await press('#floatingPlay');
  await page.evaluate(()=>{
   const slider=document.querySelector('#floatingSeek');
   slider.value='4';slider.dispatchEvent(new Event('input'));slider.dispatchEvent(new Event('change'));
  });
  assert(await page.evaluate(()=>!wholeSpeech.running&&Math.abs(speechPosition(wholeSpeech)-3)<.001));
  await press('#floatingClose');
  await press('.line-play');await playingAudio();
  assert(await rateIs(.75,true));
  assert(await page.evaluate(()=>!!document.querySelector('#lines .word#lineCue').textContent&&!wholeSpeech));
  await page.selectOption('#rate','0.75');
  assert(await rateIs(.45,true));
  await page.waitForFunction(()=>shortPlayer&&shortPlayer.media.currentTime>.3);
  await page.selectOption('#rate','1.5');
  await press('.vocab-actions button');await playingAudio();
  assert(await rateIs(.9,true));
  await page.waitForFunction(()=>!shortPlayer&&playing===null,null,{timeout:7000});
  await page.selectOption('#jump','glossary');
  assert.equal(await page.locator('#glossaryRows .only-ipa').count(),0);
  assert.equal(await page.locator('#glossaryRows button:enabled').count(),164);
  assert.equal(await page.inputValue('#rate'),'1.5');
  await press('[data-say="éboli"]');await playingAudio();
  assert(await rateIs(.9,true));
  assert(await page.locator('#wordTest').isHidden());
  await press('#audioOptions > summary');
  await press('#studyVoice');
  assert(await page.locator('#flowVoice').isVisible());
  assert.equal(await page.locator('#glossaryRows button:enabled').count(),164);
  assert(await page.evaluate(()=>!shortPlayer&&!playing&&voiceSet==='study'&&clipList('dans ses yeux').clips.length===5));
  await press('[data-say="entourant"]');await playingAudio();
  await page.locator('#glossarySearch').fill('maison');
  await page.selectOption('#pronunciation','system');
  assert.equal(await page.inputValue('#rate'),'1');
  assert(await page.locator('#wordTest').isHidden());
  assert(await page.locator('#frenchVoice').isVisible());
  await page.selectOption('#pronunciation','mp3');
  await page.waitForFunction(()=>!!wordBank);
  assert(await page.locator('#flowVoice').isVisible());
  await press('#flowVoice');
  assert.equal(await page.inputValue('#glossarySearch'),'maison');
  assert(await page.evaluate(()=>voiceSet==='flow'&&clipList('qui brille dans ses yeux').clips.length===1));
  await press('[data-say="maison"]');await playingAudio();
  await page.locator('#glossarySearch').fill('');
  await page.selectOption('#jump','2');
  await press('[data-play="all"]');
  await page.waitForFunction(()=>wholeSpeech&&wholeSpeech.recording&&speechPosition(wholeSpeech)>.15);
  assert(await page.evaluate(()=>wholeSpeech.recording.cues.some(c=>c.term==='éboli')));
  await press('#floatingClose');
  await page.selectOption('#jump','0');
  console.log(name,'PASS: default',format,'native playback, pause, seek +/- 5s, resume, line, vocabulary, glossary');
  if(format==='mp3'){
   await page.selectOption('#pronunciation','wav');
   await page.waitForFunction(()=>voiceSet==='flow'&&wordBank&&wordBank.byteLength===44+6*wordBankSize);
   assert.equal(await page.inputValue('#rate'),'1.5');
   await page.selectOption('#rate','1');
   await press('.line-play');await playingAudio();
   assert(await rateIs(.6,true));
   await page.selectOption('#rate','0.75');
   await press('[data-play="all"]');
   await page.waitForFunction(()=>wholeSpeech&&speechPosition(wholeSpeech)>.24);
   assert(await rateIs(.45));
   if(meter){
    peak=loud=0;
    await page.waitForFunction(()=>speechPosition(wholeSpeech)>1.1);
    console.log(name,'WAV slow output on virtual speaker, peak',peak,'active samples',loud);
    assert(peak>1000&&loud>250,'Slow WAV speaker signal was silent');
   }
   const time=await page.evaluate(()=>speechPosition(wholeSpeech));
   await page.selectOption('#rate','2');
   assert(await rateIs(1.2));
   assert(await page.evaluate(t=>wholeSpeech.running&&speechPosition(wholeSpeech)>=t-.01,time));
   await page.waitForFunction(t=>wholeSpeech&&speechPosition(wholeSpeech)>t+.18,time);
   assert.equal(await page.inputValue('#musicRate'),originalPianoRate);
   await press('#floatingClose');
   await page.selectOption('#pronunciation','mp3');
   assert.equal(await page.inputValue('#rate'),'2');
   await page.selectOption('#rate','1');
   await page.waitForFunction(()=>!!wordBank);
   console.log(name,'PASS: MP3 and WAV audio speed 0.75–2x, pause, scrub, live speed and separate Device and piano settings');
  }
 }catch(e){
  console.error(name,'MP3 issue at',step,await page.evaluate(()=>({wordMode,loaded:!!wordBank,wordFailed,playing,whole:!!wholeSpeech,toast:document.querySelector('#toast').textContent})).catch(()=>'<closed>'));throw e;
 }finally{if(meter)meter.kill()}
}
async function iphoneSpeech(browser,name,errors){
 const ctx=await browser.newContext({
  viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'zh-CN',
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/132.0.0 Mobile/15E148 Safari/604.1'
 });
 const page=await ctx.newPage();page.setDefaultTimeout(9000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  const session={type:'auto'};
  const voices=[{lang:'en_US',name:'English',localService:true}];
  window.spoken=[];
  const speech={getVoices:()=>voices,queue:[],cancel(){this.queue=[]},
   speak(u){
    window.spoken.push([u.text,u.lang,u.voice?u.voice.name:null,u.volume,session.type]);
    this.queue.push(u);
    if(this.queue.length===1)u.onstart();
    if(this.instant)u.onend();
   }};
  Object.defineProperty(navigator,'audioSession',{configurable:true,value:session});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:speech});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{constructor(text){this.text=text}}});
 });
 const addFrench=()=>page.evaluate(()=>{
  speechSynthesis.getVoices().push({lang:'fr_FR',name:'Test A',localService:true},{lang:'fr-FR',name:'Test B',localService:true});
  speechSynthesis.onvoiceschanged();
 });
 await page.goto(url);
 await page.waitForSelector('html.ready');
 await recordedFrench(page,name+' iOS Chrome');
 assert(await page.evaluate(()=>!spoken.length));
 await page.selectOption('#pronunciation','system');
 assert(await page.locator('#testVoice').isHidden());
 assert(await page.locator('.selection-tools summary').isHidden());
 await page.locator('#audioOptions > summary').tap();
 assert(await page.locator('#wordTest').isHidden());
 await page.locator('#testVoice').tap();
 assert.deepEqual(await page.evaluate(()=>spoken[0]),['Bonjour. Vous m’entendez ?','fr-FR',null,1,'playback']);
 await addFrench();
 await page.locator('#nextVoice').tap();
 assert.deepEqual(await page.evaluate(()=>spoken[spoken.length-1].slice(1)),['fr-FR','Test A',1,'playback']);
 await page.locator('[data-play="all"]').tap();
 await page.waitForFunction(()=>wholeSpeech&&speechPosition(wholeSpeech)>.15);
 assert(await page.evaluate(()=>speechSynthesis.queue.every(u=>u.voice.name==='Test A')));
 await page.locator('#nextVoice').tap();
 assert(await page.evaluate(()=>!wholeSpeech&&playing==='voice-test'&&speechSynthesis.queue[0].voice.name==='Test B'));
 await page.reload();await page.waitForSelector('html.ready');await addFrench();
 for(const selector of ['.line-play','.vocab-actions button','[data-play="all"]']){
  await page.locator(selector).first().tap();
  assert(await page.evaluate(()=>speechSynthesis.queue.length>0&&speechSynthesis.queue.every(u=>u.voice&&u.voice.name==='Test B')));
 }
 await page.locator('#floatingClose').tap();
 await page.evaluate(()=>{speechSynthesis.instant=true});
 await page.locator('[data-play="all"]').tap();
 assert(await page.evaluate(()=>!wholeSpeech.running&&wholeSpeech.position===0&&voiceIssue==='early'));
 await page.locator('#floatingClose').tap();
 assert.match(await page.locator('#pronunciationHelp').innerText(),/MP3.*WAV/);
 await page.locator('#audioOptions > summary').tap();
 await page.locator('.selection-tools summary').tap();
 await page.locator('#selectPassage').tap();
 assert(await page.evaluate(()=>window.getSelection().toString()===wholeScoreText()));
 for(const w of [320,390,844]){
  await page.setViewportSize({width:w,height:w===844?390:844});
  for(const code of ['zh','en','fr']){
   await page.locator('[data-lang="'+code+'"]').click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert(await page.evaluate(()=>{
    const tip=document.querySelector('#pronunciationHelp').textContent;
    const picker=document.querySelector('#pronunciation');
    return tip.includes('MP3')&&tip.includes('WAV')&&picker.value==='system'&&
     document.querySelector('#testVoice').closest('details').id==='audioOptions';
   }));
   await page.locator('#audioOptions > summary').tap();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('#audioOptions > summary').tap();
  }
 }
 await ctx.close();
 console.log(name,'iPhone Chrome simulation: system French, partial voice list, volume, voice switch after start, persistence, speech controls, instant end, selectable lyrics OK');
}
async function check(engine,name){
 await ready();
 const browser=await engine.launch(name==='chromium'?{ignoreDefaultArgs:['--mute-audio']}:{});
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
  const version=await page.locator('meta[name="dc-release"]').getAttribute('content');
  assert.equal(await page.locator('#releaseTag').innerText(),'v'+version);
  assert.equal(await page.locator('.short-release').textContent(),'v'+version);
  await page.locator('#checkRelease').click();
  await page.waitForFunction(()=>releaseState==='same');
  // A stale tab should offer the live version, never replace a session.
  await page.evaluate(()=>document.getElementById('releaseTag').textContent='v20000101-1');
  await page.locator('#checkRelease').click();
  await page.waitForFunction(()=>releaseState==='older');
  assert.equal(await page.locator('#getRelease').getAttribute('href'),'./?v='+version);
  await page.evaluate(v=>{document.getElementById('releaseTag').textContent='v'+v},version);
  await page.locator('#checkRelease').click();
  await page.waitForFunction(()=>releaseState==='same');
  console.log(name,'footer, live and stale release checks OK');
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
     if(document.querySelectorAll('#glossaryRows tr').length!==164||document.documentElement.scrollWidth>innerWidth+1)throw Error('Glossary at '+innerWidth);
     selectSection(0);
    });
   }
  }
  await page.setViewportSize({width:375,height:667});
  console.log(name,'layout stress complete');
  await page.reload();await page.waitForSelector('html.ready');
  await recordedFrench(page,name);
  await page.locator('[data-lang="en"]').click();
  await page.selectOption('#pronunciation','system');
  await page.locator('[data-play="all"]').tap();
  assert.match(await page.locator('#pronunciationHelp').innerText(),/unavailable.*MP3.*WAV/);
  await page.locator('#audioOptions > summary').click();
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
  await page.locator('#audioOptions > summary').click();
  await page.locator('.word').first().tap();
  assert(await page.locator('.word-detail').isVisible());
  await page.locator('#ipaToggle').tap();
  assert.equal(await page.locator('.lyric-copy > .ipa').count(),0);
  const piano=page.locator('[data-music="-1"]');
  assert.deepEqual(await page.locator('#musicRate option').evaluateAll(opts=>opts.map(o=>o.value)),['0.6','0.75','1','1.25','1.5']);
  const speechRate=await page.inputValue('#rate');
  await page.selectOption('#musicRate','1.25');
  await piano.tap();
  try{
   await page.waitForFunction(()=>activeMusic&&musicPosition(activeMusic)>.16,null,{timeout:16000});
  }catch(e){
   console.error(name,await page.evaluate(()=>({web:ctx&&[ctx.state,ctx.currentTime],active:activeMusic&&[activeMusic.running,activeMusic.loading,activeMusic.position],media:!!(activeMusic&&activeMusic.media),toast:document.querySelector('#toast').textContent})),errors);
   throw e;
  }
  // A full track should bring the sounding lyric above the player on a phone.
  const lyricInView=()=>{
   const word=document.querySelector('.syllable-playing');
   if(!word)return false;
   const box=word.getBoundingClientRect();
   return box.top>=document.querySelector('.top').getBoundingClientRect().bottom&&
    box.bottom<=document.querySelector('#floatingTransport').getBoundingClientRect().top;
  };
  await page.waitForFunction(lyricInView);
  const follow=page.locator('#floatingFollow');
  assert.equal(await follow.getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>{
   document.body.dispatchEvent(new WheelEvent('wheel',{deltaY:-90,bubbles:true}));
   window.scrollTo(0,0);
  });
  assert.equal(await follow.getAttribute('aria-pressed'),'false');
  await follow.tap();
  await page.waitForFunction(lyricInView);
  await page.locator('#floatingPlay').tap();
  const pauseTime=await page.evaluate(()=>musicPosition(activeMusic));
  assert.equal(await page.evaluate(()=>activeMusic.speed),1.25);
  await page.selectOption('#musicRate','1.5');
  const paused=await page.evaluate(()=>musicPosition(activeMusic));
  assert(Math.abs(paused*1.5-pauseTime*1.25)<.003);
  assert(await page.evaluate(()=>!activeMusic.running&&activeMusic.speed===1.5));
  assert.equal(await page.inputValue('#rate'),speechRate);
  await page.locator('#floatingForward').tap();
  assert(Math.abs(await page.evaluate(()=>musicPosition(activeMusic))-paused-5)<.02);
  await page.locator('#floatingBack').tap();
  await page.locator('#floatingPlay').tap();
  await page.waitForFunction(p=>musicPosition(activeMusic)>p+.1,paused);
  await page.locator('#floatingClose').click();
  await page.locator('#audioOptions > summary').click();
  await page.locator('#devicePiano').check();
  await page.waitForFunction(()=>!!mediaSamples);
  await piano.tap();await page.waitForFunction(()=>activeMusic&&activeMusic.media&&musicPosition(activeMusic)>.1);
  await page.waitForFunction(lyricInView);
  await page.locator('#floatingClose').click();
  await page.locator('.line-piano').first().tap();
  await page.waitForFunction(()=>activeMusic&&activeMusic.id===0&&activeMusic.speed===1.5&&activeMusic.running&&activeMusic.media);
  assert(await follow.isHidden());
  await page.selectOption('#musicRate','1.25');
  await page.waitForFunction(()=>activeMusic&&activeMusic.id===0&&activeMusic.speed===1.25&&activeMusic.running&&musicPosition(activeMusic)>.05);
  assert.equal(await page.inputValue('#rate'),speechRate);
  console.log(name,'PASS: whole and line piano speeds 1.25x and 1.5x, paused and running changes');
  await page.locator('#floatingClose').click();
  await page.locator('#recordFile').setInputFiles(path.resolve(__dirname,'../audio/piano-C4.wav'));
  await page.waitForFunction(()=>!!currentRecording());
  await page.locator('[data-play="all"]').click();
  await page.waitForFunction(()=>wholeSpeech&&speechPosition(wholeSpeech)>.1);
  await page.locator('#floatingClose').click();
  await page.locator('#removeRecord').click();
  await page.selectOption('#jump','14');
  const first=await page.evaluate(()=>wholeScoreText());
  assert.equal(await page.locator('.lyric-card .french').first().textContent(),'Ce jour, ah !');
  await page.selectOption('#musicVoice','1');
  assert.notEqual(await page.evaluate(()=>wholeScoreText()),first);
  assert.match(await page.locator('.lyric-card .french').first().textContent(),/est un jour/);
  await page.selectOption('#jump','10');
  await page.selectOption('#musicVoice','2');
  assert.equal(await page.locator('.lyric-card').count(),7);
  assert.doesNotMatch(await page.locator('#lines').innerText(),/traînant|désespoir/i);
  assert.doesNotMatch(await page.locator('.vocab-grid').innerText(),/traînant|désespoir/i);
  await page.selectOption('#musicVoice','4');
  assert.equal(await page.locator('.lyric-card').count(),10);
  assert.equal(await page.locator('.lyric-card .french').nth(9).textContent(),'À la mort condamné !');
  await page.selectOption('#musicVoice','0');
  assert.equal(await page.locator('.line-piano:enabled').count(),12);
  await page.selectOption('#jump','16');
  assert.equal(await page.locator('.line-piano:enabled').count(),6);
  assert.equal(await page.locator('#lines').count(),1);
  assert.equal(await page.locator('#lines .line-play').count(),6);
  assert.equal(await page.locator('#lines .score-phrase').count(),6);
  assert.equal(await page.locator('#lines .score-karaoke-heading').count(),0);
  const french=await page.locator('#lines .french').allTextContents();
  assert.equal(french[2],french[5]);
  await page.locator('.line-piano').nth(5).tap();
  await page.waitForFunction(()=>activeMusic&&activeMusic.id===5&&activeMusic.running);
  assert.equal(await page.locator('.lyric-card.piano-playing').count(),1);
  await page.locator('#floatingClose').click();
  for(const [section,parts] of [[6,5],[7,6],[11,6],[14,5],[16,6]]){
   await page.selectOption('#jump',String(section));
   assert.equal(await page.locator('#musicVoice option:enabled').count(),parts);
   assert.equal(await page.locator('#musicVoice option:disabled').count(),0);
   for(const v of [2,4]){
    await page.selectOption('#musicVoice',String(v));
    assert.equal(await page.locator('.line-piano:enabled').count(),await page.locator('.lyric-card').count());
    assert(await page.evaluate(()=>pianoTimeline(current,-1,selectedVoice(),1).total>0));
   }
  }
  await page.selectOption('#musicVoice','0');
  console.log(name,'PASS: part-specific line study, vocabulary, piano and repeated entries');
  await page.selectOption('#jump','glossary');
  await page.locator('#glossarySearch').fill('immense');
  assert(await page.locator('#glossaryRows .glossary-word').count()>0);
  assert.deepEqual(errors,[]);
  console.log(name,'layouts in three languages, controls, interrupted TTS, native audio and user recording OK');
  await ctx.close();
  if(name!=='firefox'){
   await iphoneSpeech(browser,name,errors);
   const mobile=await browser.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true,deviceScaleFactor:3,locale:'zh-CN'});
   const phone=await mobile.newPage();
   phone.on('pageerror',e=>errors.push(e.message));
   await phone.addInitScript(()=>{
    for(const name of ['AudioContext','webkitAudioContext','speechSynthesis']){
     Object.defineProperty(window,name,{value:undefined,configurable:true});
    }
   });
   await phone.goto(url);
   await recordedFrench(phone,name+' iOS Safari without WebAudio or TTS');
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
   await other.locator('#checkRelease').click();
   await other.waitForFunction(()=>releaseState==='off'||releaseState==='no');
   assert.equal(await other.locator('#releaseTag').innerText(),'v'+version);
   assert(await other.evaluate(async()=>{await requestSamples();return mediaSamples.length===4}));
   await other.waitForFunction(()=>!!wordBank,null,{timeout:6500});
   await other.locator('[data-play="all"]').click();
   await other.waitForFunction(()=>wholeSpeech&&wholeSpeech.recording&&speechPosition(wholeSpeech)>.1,null,{timeout:7500});
   await other.locator('#floatingClose').click();
   await other.selectOption('#rate','1.5');
   await other.selectOption('#musicRate','1.5');
   await other.locator('#audioOptions > summary').click();
   await other.locator('#studyVoice').click();
   await other.waitForFunction(()=>voiceSet==='study'&&wordBank&&wordBank.byteLength===wordBankSize);
   await other.reload({waitUntil:'domcontentloaded'});
   await other.waitForFunction(()=>voiceSet==='study'&&wordBank&&wordBank.byteLength===wordBankSize);
   assert.equal(await other.inputValue('#rate'),'1.5');
   assert.equal(await other.inputValue('#musicRate'),'1.5');
   assert(await other.locator('#flowVoice').isHidden());
   await other.locator('#audioOptions > summary').click();
   await other.locator('#flowVoice').click();
   await other.waitForFunction(()=>voiceSet==='flow'&&wordBank&&wordBank.byteLength===wordBankSize);
   assert(await other.evaluate(()=>clipList('éboli').duration>.3));
   console.log(name,'offline reload, single speaker, both reading styles, saved preference and piano cache OK (origin stopped)');
   await ready();
  }
  assert.deepEqual(errors,[]);
  await online.close();
  const basic=await browser.newPage({javaScriptEnabled:false});
  await basic.goto(url);
  await basic.locator('.boot-reader a').click();
  assert.equal(await basic.locator('section:not(#words)').count(),19);
  assert.equal(await basic.locator('#words article').count(),164);
  console.log(name,'JavaScript-free reader OK');
 }finally{await browser.close()}
}
(async()=>{
 await ready();
 for(const [name,engine] of Object.entries({webkit,chromium,firefox})){
  if(process.argv[2]&&process.argv[2]!==name)continue;
  try{await check(engine,name)}catch(e){console.error(name,e);process.exitCode=1}
 }
})().catch(e=>{console.error(e);process.exitCode=1}).finally(disconnect);
