// The vocabulary file is a collection of self-contained constant-rate MP3 clips.
// Byte slices keep each recorded word intact. One native media element can play a
// list on the original tap, even if a phone blocks a second asynchronous play().
const wordCopy={
 zh:{
  mode:'法语发音',mp3:'逐词跟读 · MP3',system:'系统连读',whole:'整段逐词 · MP3',line:'逐词 MP3',
  about:'按歌词顺序播放单词录音，保留重复。词与词之间有停顿，不示范连诵。',
  gap:'此处留白，请看音标',base:'播放原词',only:'仅有音标',test:'试听 Bonjour',direct:'单独打开 MP3',credits:'录音来源',
  loading:'正在加载词库…',retry:'重新加载 MP3',failed:'词库未能加载。请联网重试。',error:'未能播放。可试试另一种音频格式，或切换到系统连读。',again:'词库已就绪，请点播放。',offline:'已离线 · 逐词 MP3',ready:'歌词、逐词 MP3 和钢琴已可离线使用'
 },
 en:{
  mode:'French pronunciation',mp3:'Word by word · MP3',system:'Device speech',whole:'Passage · MP3',line:'Words · MP3',
  about:'Hear individual recordings in lyric order, including repeats. Pauses separate the words, so you won’t hear liaison.',
  gap:'Pause for IPA',base:'Headword',only:'IPA only',test:'Test Bonjour',direct:'Open MP3',credits:'Recording credits',
  loading:'Loading word recordings…',retry:'Reload MP3',failed:'Word recordings unavailable. Connect and retry.',error:'Playback failed. Try another audio format or select device speech.',again:'Recordings ready. Tap play.',offline:'Offline · Word MP3s',ready:'Lyrics, word recordings and piano saved for offline use'
 },
 fr:{
  mode:'Prononciation',mp3:'Mot à mot · MP3',system:'Voix de l’appareil',whole:'Passage · MP3',line:'Mots · MP3',
  about:'Les mots enregistrés suivent les paroles, reprises comprises. Une pause sépare les mots, sans liaison.',
  gap:'Pause pour lire l’API',base:'Mot isolé',only:'API seul',test:'Écouter Bonjour',direct:'Ouvrir le MP3',credits:'Crédits audio',
  loading:'Chargement des mots…',retry:'Recharger le MP3',failed:'Fichier indisponible. Reconnectez-vous et réessayez.',error:'Échec de la lecture. Essayez un autre format ou la voix de l’appareil.',again:'Enregistrements prêts. Relancez la lecture.',offline:'Hors ligne · Mots en MP3',ready:'Textes, mots enregistrés et piano disponibles hors ligne'
 }
};
const wordParts={'ouvrezvous':'ouvrez-vous','ouvretoi':'ouvre-toi','rendeznous':'rendez-nous'};
const headwords={'l’accompagne':'accompagne','d’allégresse':'allégresse'};
const mp3Version='20261224-14';
function defaultContainer(){
 try{
  // WebKitGTK on Linux can stall in its compressed-audio decoder. Apple
  // devices use native MP3 by default. Allow an explicit choice on any OS.
  if((/^Linux/.test(navigator.platform)&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent))||!new Audio().canPlayType('audio/mpeg'))return 'wav';
 }catch(e){}
 return 'mp3';
}
let pronunciation=read('pronunciation',defaultContainer());
if(!['mp3','wav','system'].includes(pronunciation))pronunciation='mp3';
let wordMode=typeof wordIndex!=='undefined'&&pronunciation!=='system';
let wordBank=null,wordJob=null,wordFailed=false,shortPlayer=null,passageList=null;
const wordFormat=()=>pronunciation==='wav'?'wav':'mp3';
const formatText=msg=>msg.replace(/MP3/g,wordFormat().toUpperCase());
function clipList(text){
 const clips=[],cues=[];
 let size=0;
 for(const token of words(text).map(key)){
  const term=wordParts[token]||token;
  const parts=term.split('-').map(w=>wordIndex[w]);
  const gap=parts.some(part=>!part);
  for(const [offset,length] of gap?[wordIndex._pause]:parts){
   clips.push([offset,length]);size+=length;
  }
  cues.push({term,gap,base:headwords[term],end:size/8000});
 }
 return {clips,cues,duration:size/8000,media:null,text};
}
function wordPassage(){
 const text=wholeScoreText();
 if(!passageList||passageList.text!==text)passageList=clipList(text);
 return passageList;
}
function readingSource(){
 return currentRecording()||(wordMode?wordPassage():null);
}
function clipInfo(cue){
 if(!cue)return '';
 const c=wordCopy[lang],d=dict[cue.term];
 return cue.term+(d?'  /'+d.ipa+'/':'')+(cue.gap?' · '+c.only:cue.base?' · '+c.base+' '+cue.base:'');
}
function detailFor(list,time){
 const cue=list.cues.find(item=>time<item.end);
 return cue?clipInfo(cue):formatText(wordCopy[lang].mp3);
}
function clipNotice(list){
 const terms=Array.from(new Set(list.cues.map(item=>item.term))),c=wordCopy[lang];
 const gaps=terms.filter(w=>list.cues.some(x=>x.term===w&&x.gap));
 const base=terms.filter(w=>headwords[w]).map(w=>w+' → '+headwords[w]);
 return [gaps.length?c.gap+' · '+gaps.join(', '):'',base.length?c.base+' · '+base.join(', '):''].filter(Boolean).join(' / ');
}
function clipFile(list){
 if(!wordBank||!list.clips.length)throw Error('Missing MP3');
 // Use a single backing store, including on devices that seek with range reads.
 const wav=wordFormat()==='wav',scale=wav?6:1,header=wav?44:0;
 const packed=new Uint8Array(header+scale*list.clips.reduce((n,clip)=>n+clip[1],0));
 if(wav){
  packed.set(wordBank.subarray(0,44));
  const view=new DataView(packed.buffer);
  view.setUint32(4,packed.length-8,true);view.setUint32(40,packed.length-44,true);
 }
 let cursor=header;
 for(const [start,size] of list.clips){
  packed.set(wordBank.subarray(header+start*scale,header+(start+size)*scale),cursor);
  cursor+=size*scale;
 }
 return new Blob([packed.buffer],{type:wav?'audio/wav':'audio/mpeg'});
}
function wordStatus(){
 const status=$('wordStatus'),retry=$('wordRetry');
 if(!status||!retry)return;
 const c=wordCopy[lang];
 retry.hidden=!wordFailed;
 status.textContent=wordFailed?c.failed:wordBank?'':c.loading;
 status.hidden=!!wordBank;
}
function loadWordBank(){
 if(wordBank||wordJob)return;
 wordFailed=false;wordStatus();
 const format=wordFormat();
 const job=Promise.resolve().then(()=>fetch('audio/words.'+format+'?v='+mp3Version)).then(r=>{
  if(!r.ok||r.status===206)throw Error('Cannot load words');
  return r.arrayBuffer();
 }).then(data=>{
  const bytes=new Uint8Array(data);
  if(format==='wav'){
   const header=new DataView(data);
   if(bytes.length!==44+6*wordBankSize||header.getUint32(0)!==0x52494646||header.getUint32(24,true)!==24000||header.getUint32(36)!==0x64617461)throw Error('Incomplete WAV');
  }else if(bytes.length!==wordBankSize||Object.keys(wordIndex).some(k=>bytes[wordIndex[k][0]]!==255))throw Error('Incomplete MP3');
  return bytes;
 });
 let timeout;
 const active=Promise.race([job,new Promise((_,reject)=>{timeout=setTimeout(reject,30000)})])
 .then(bytes=>{if(active===wordJob){wordBank=bytes;wordFailed=false}}).catch(()=>{if(active===wordJob)wordFailed=true})
 .then(()=>{clearTimeout(timeout);if(active===wordJob){wordJob=null;wordStatus()}});
 wordJob=active;
}
function clipsReady(){
 if(wordBank)return true;
 const seq=token;
 loadWordBank();notify(wordCopy[lang].loading);
 wordJob.then(()=>{if(seq===token)notify(wordBank?wordCopy[lang].again:wordCopy[lang].failed)});
 return false;
}
// Keep a single native player for all word lists. A new play() is always called
// directly from a tap. Release the previous URL only after detaching its source.
let dictionaryPlayer=null;
function releaseClipAudio(media){
 if(!media)return;
 media.onended=media.onpause=media.onerror=media.onplaying=media.ontimeupdate=media.onloadedmetadata=null;
 media.pause();
 const old=media.src;
 media.removeAttribute('src');
 if(old.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(old),1500);
}
function newClipAudio(list){
 if(appleMobile)try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 const media=dictionaryPlayer||(dictionaryPlayer=new Audio());
 media.preload='auto';media.setAttribute('playsinline','');
 media.muted=false;media.preservesPitch=true;
 media.src=URL.createObjectURL(clipFile(list));
 media.defaultPlaybackRate=rate;media.playbackRate=rate;
 return media;
}
function releaseWordPlayer(){
 if(!shortPlayer)return;
 const s=shortPlayer;shortPlayer=null;
 clearTimeout(s.timer);releaseClipAudio(s.media);
 if($('lineCue'))$('lineCue').remove();
}
function playClips(txt,which){
 const list=clipList(txt),c=wordCopy[lang];
 if(!list.cues.length||list.cues.every(x=>x.gap)){notify(clipInfo(list.cues[0])||c.error);return}
 if(!clipsReady())return;
 const state={list,media:null};
 const finish=err=>{
  if(shortPlayer!==state)return;
  releaseWordPlayer();playing=null;paintPlaying();
  if(err)notify(err.name==='NotAllowedError'?deviceCopy[lang].restart:c.error);
 };
 try{
  shortPlayer=state;
  const media=state.media=newClipAudio(list);
  playing=which;paintPlaying();
  const isLine=which.indexOf('line-')===0;
  if(isLine){
   const b=document.querySelector('[data-play="'+which+'"]');
   if(b)b.closest('.line-actions').insertAdjacentHTML('afterend','<div id="lineCue" class="clip-detail" lang="fr"></div>');
  }else if(list.cues[0].base)notify(clipInfo(list.cues[0]));
  const update=()=>{
   if(shortPlayer!==state)return;
   if(isLine&&$('lineCue'))$('lineCue').textContent=detailFor(list,media.currentTime);
  };
  update();
  state.timer=setTimeout(()=>finish(new Error('Media stalled')),8000);
  media.onplaying=()=>{clearTimeout(state.timer);update()};
  media.ontimeupdate=update;
  media.onended=()=>finish();
  media.onpause=()=>{if(media.paused&&!media.ended)finish()};
  media.onerror=finish;
  const result=media.play();if(result&&result.catch)result.catch(finish);
 }catch(e){finish(e)}
}
function pronunciationControls(study){
 const c=wordCopy[lang];
 const notes=study&&wordMode?clipNotice(wordPassage()):'';
 return '<div class="word-audio"><label for="pronunciation">'+safe(c.mode)+'</label>'+
 '<select id="pronunciation"><option value="mp3" '+(pronunciation==='mp3'?'selected':'')+'>'+safe(c.mp3)+'</option><option value="wav" '+(pronunciation==='wav'?'selected':'')+'>'+safe(c.mp3.replace('MP3','WAV'))+'</option><option value="system" '+(!wordMode?'selected':'')+'>'+safe(c.system)+'</option></select></div>'+
 '<div class="mp3-tools" '+(wordMode?'':'hidden')+'><span class="device-hint">'+safe(c.about)+'</span>'+
 (notes?'<div class="clip-detail">'+safe(notes)+'</div>':'')+
 '<div class="mp3-links"><button class="ghost" id="wordTest" type="button" data-play="mp3-test" data-say="bonjour">▶ '+safe(c.test)+'</button>'+
 '<a href="audio/bonjour.mp3" target="_blank" rel="noopener">'+safe(c.direct)+'</a>'+
 '<a href="audio/credits.html" target="_blank" rel="noopener">'+safe(c.credits)+'</a></div>'+
 '<span role="status" id="wordStatus" hidden></span><button type="button" class="ghost" id="wordRetry" hidden>'+safe(formatText(c.retry))+'</button></div>';
}
function wireWordAudio(){
 $('pronunciation').onchange=e=>{
  const chosen=e.target.value;
  halt();pronunciation=chosen;wordMode=chosen!=='system';
  wordBank=wordJob=null;wordFailed=false;
  write('pronunciation',chosen);
  voiceIssue=false;render();paintNetwork();
 };
 $('wordRetry').onclick=loadWordBank;
 if(wordMode){loadWordBank();wordStatus()}
}
function markWordAvailability(){
 if(!wordMode)return;
 for(const b of document.querySelectorAll('[data-play^="word-"],[data-play="selected"]')){
  const w=b.dataset.say;
  if(!w)continue;
  const desc=headwords[w]||(!wordIndex[w]&&!w.includes('-')?'IPA':'');
  if(!desc)continue;
  if(desc==='IPA'){
   b.textContent='IPA';b.disabled=true;b.classList.add('only-ipa');
   b.setAttribute('aria-label',w+' · '+wordCopy[lang].only);
  }else if(!b.parentNode.querySelector('.base-form')){
   b.insertAdjacentHTML('afterend','<small class="base-form">→ '+safe(desc)+'</small>');
  }
 }
}
