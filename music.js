// Piano playback follows manually transcribed practice phrases, in original pitch.
// The complete score is not included. Practice tempo is independent of spoken speed.
const musicCopy={
zh:{title:'整段练习',part:'女高音声部',one:'Soprano I',two:'Soprano II',tempo:'钢琴速度',speech:'朗读',piano:'钢琴',stop:'停止',whole:'钢琴 · 整段',available:(n,m)=>'钢琴 · 已录入 '+n+'/'+m+' 句',repeat:'循环钢琴',missing:'旋律待录入',partial:'入句节选',coverage:(n,m)=>'已补齐 '+n+'/'+m+' 句。未补齐的乐句清楚标注，不以猜测音符代替。',description:'钢琴示范按原谱逐句录入（重复句作学习性合并），并以练习速度播放独立声部；手工录入初稿，请以原谱为准。',error:'钢琴音频无法播放，请再试一次。',loading:'正在加载…'},
en:{title:'Passage rehearsal',part:'Soprano part',one:'Soprano I',two:'Soprano II',tempo:'Piano speed',speech:'Speech',piano:'Piano',stop:'Stop',whole:'Piano · whole passage',available:(n,m)=>'Piano · '+n+'/'+m+' lines available',repeat:'Loop piano',missing:'Notes pending',partial:'Entrance excerpt',coverage:(n,m)=>n+'/'+m+' lines complete. Missing or incomplete phrases are marked; no guessed melodies are substituted.',description:'Draft individual parts transcribed from the score at a practice tempo. Repeated lyrics may be condensed; consult your score for exact performance details.',error:'Piano playback failed. Please try again.',loading:'Loading…'},
fr:{title:'Répétition du passage',part:'Pupitre soprano',one:'Soprano I',two:'Soprano II',tempo:'Vitesse du piano',speech:'Parlé',piano:'Piano',stop:'Arrêter',whole:'Piano · passage entier',available:(n,m)=>'Piano · '+n+'/'+m+' vers disponibles',repeat:'Piano en boucle',missing:'Notes à transcrire',partial:'Extrait initial',coverage:(n,m)=>n+'/'+m+' vers complets. Les extraits incomplets ou manquants sont signalés.',description:'Transcription provisoire des pupitres, au tempo de travail. Les répétitions peuvent être condensées ; consultez votre partition.',error:'Lecture impossible. Réessayez.',loading:'Chargement…'}
};
let musicVoice=Number(read('music-voice',0))===1?1:0;
let musicRate=Number(read('music-rate',.75));if(![.6,.75,1].includes(musicRate))musicRate=.75;
let musicLoop=Boolean(read('music-loop',false));
let activeMusic=null,ctx=null,bufferPromise=null,sources=[],musicTimer=null;
const anchors=[{midi:60,name:'C4'},{midi:67,name:'G4'},{midi:74,name:'D5'},{midi:81,name:'A5'}];
function coverage(){const row=musicLines[current],total=sections[current].lines.length;return {complete:row.filter(x=>x?.complete).length,available:row.filter(Boolean).length,total}}
function wholeLabel(){const c=coverage(),m=musicCopy[lang];return c.complete===c.total?m.whole:m.available(c.available,c.total)}
function musicPanel(){
 const m=musicCopy[lang],c=coverage();
 return '<section class="music-panel" aria-label="'+safe(m.title)+'"><div class="music-heading"><h2>'+safe(m.title)+'</h2><label class="music-loop"><input id="musicLoop" type="checkbox" '+(musicLoop?'checked':'')+'> '+safe(m.repeat)+'</label></div><div class="passage-actions"><button class="primary" data-play="all">▶ '+safe(t().playAll)+'</button><button class="music-play" data-music="-1" '+(!c.available?'disabled':'')+'>♫ '+safe(wholeLabel())+'</button></div><div class="music-controls">'+speedControl()+'<label>'+safe(m.part)+' <select id="musicVoice"><option value="0" '+(musicVoice===0?'selected':'')+'>'+safe(m.one)+'</option><option value="1" '+(musicVoice===1?'selected':'')+'>'+safe(m.two)+'</option></select></label><label>'+safe(m.tempo)+' <select id="musicRate">'+[.6,.75,1].map(r=>'<option value="'+r+'" '+(musicRate===r?'selected':'')+'>'+r+'×</option>').join('')+'</select></label></div>'+(c.complete!==c.total?'<p class="music-coverage">'+safe(m.coverage(c.complete,c.total))+'</p>':'')+'<p class="music-note">'+safe(m.description)+'</p></section>';
}
function lineMusicButtons(i,l){
 const m=musicCopy[lang],line=musicLines[current]?.[i],status=!line?m.missing:!line.complete?m.partial:'';
 return '<div class="line-actions"><button class="line-play" data-play="line-'+i+'" data-say="'+safe(l.fr)+'" aria-label="'+safe(t().listenLine(i+1))+'">▶ '+safe(m.speech)+'</button><button class="line-piano" data-music="'+i+'" '+(!line?'disabled':'')+' aria-label="'+safe(m.piano+' '+(i+1))+'" title="'+safe(status||m.piano)+'">♫ '+safe(m.piano)+'</button>'+(status?'<small class="line-status">'+safe(status)+'</small>':'')+'</div>';
}
function paintMusic(){
 const m=musicCopy[lang];
 document.querySelectorAll('[data-music]').forEach(btn=>{
  const id=Number(btn.dataset.music),active=activeMusic?.section===current&&activeMusic?.id===id;
  btn.classList.toggle('is-playing',active);
  btn.textContent=active?(activeMusic?.loading?m.loading:'■ '+m.stop):'♫ '+(id===-1?wholeLabel():m.piano);
  btn.setAttribute('aria-pressed',String(active));
  if(id>=0)btn.closest('.lyric-card')?.classList.toggle('piano-playing',active||(activeMusic?.id===-1&&activeMusic?.line===id&&activeMusic?.section===current));
 });
}
function stopMusic(){
 activeMusic=null;clearTimeout(musicTimer);
 for(const s of sources)try{s.stop()}catch{}
 sources=[];paintMusic();
}
function midi(note){const m=note.match(/^([A-G])([#b]?)(\d)$/);if(!m)throw new Error('Invalid note '+note);return (Number(m[3])+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+({'#':1,b:-1,'':0}[m[2]])}
function beats(s){return s.endsWith('t')?Number(s.slice(0,-1)||1)/3:Number(s)}
function loadSamples(){
 if(!bufferPromise)bufferPromise=Promise.all(anchors.map(async a=>{let res=await fetch('audio/piano-'+a.name+'.mp3');if(!res.ok)throw Error('Missing sample');return {...a,buffer:await ctx.decodeAudioData(await res.arrayBuffer())}})).catch(e=>{bufferPromise=null;throw e});
 return bufferPromise;
}
function noteOn(samples,p,when,len){
 let n=midi(p);const a=samples.reduce((best,x)=>Math.abs(x.midi-n)<Math.abs(best.midi-n)?x:best);
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=a.buffer;s.playbackRate.value=2**((n-a.midi)/12);s.connect(g);g.connect(ctx.destination);
 const end=when+len,release=Math.min(.16,Math.max(.035,len*.18));g.gain.setValueAtTime(.65,when);g.gain.setValueAtTime(.65,Math.max(when,end-release));g.gain.linearRampToValueAtTime(0,end+.035);
 s.start(when);s.stop(end+.05);sources.push(s);
}
function schedule(key,samples){
 if(activeMusic!==key)return;
 let t0=ctx.currentTime+.075,when=t0;
 let spans=[];sources=[];
 const row=musicLines[key.section];
 const chosen=key.id===-1?row.map((v,i)=>[v,i]).filter(([v])=>v):[[row[key.id],key.id]];
 for(const [line,i] of chosen){
  const start=when,seconds=60/line.bpm/key.speed;
  for(const item of line.parts[key.voice].split(/\s+/)){
   const [p,d]=item.split(':'),len=beats(d)*seconds;
   if(p!=='r')noteOn(samples,p,when,len);when+=len;
  }
  spans.push({i,start,end:when});if(key.id===-1)when+=.32;
 }
 key.loading=false;paintMusic();
 const tick=()=>{if(activeMusic!==key)return;let now=ctx.currentTime;key.line=spans.find(s=>now>=s.start&&now<s.end)?.i;paintMusic();if(now>=when+.1){if(musicLoop)schedule(key,samples);else stopMusic()}else musicTimer=setTimeout(tick,90)};
 tick();
}
async function playMusic(i){
 if(i!==-1&&!musicLines[current]?.[i])return;
 if(activeMusic?.section===current&&activeMusic?.id===i){stopMusic();return}
 halt();
 const key={section:current,id:i,voice:musicVoice,speed:musicRate,loading:true};activeMusic=key;paintMusic();
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio unavailable');
  if(!ctx)ctx=new Audio();await ctx.resume();const samples=await loadSamples();
  if(activeMusic===key)schedule(key,samples);
 }catch(e){if(activeMusic===key){stopMusic();notify(musicCopy[lang].error)}}
}
function wireMusic(){
 $('musicVoice').onchange=()=>{stopMusic();musicVoice=Number($('musicVoice').value);write('music-voice',musicVoice)};
 $('musicRate').onchange=()=>{stopMusic();musicRate=Number($('musicRate').value);write('music-rate',musicRate)};
 $('musicLoop').onchange=()=>{musicLoop=$('musicLoop').checked;write('music-loop',musicLoop)};
 paintMusic();
}
