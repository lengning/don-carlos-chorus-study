// The vocabulary file is a collection of self-contained constant-rate MP3 clips.
// Byte slices keep each recorded word intact. One native media element can play a
// list on the original tap, even if a phone blocks a second asynchronous play().
const wordCopy={
 zh:{
  guide:'建议先试「系统连读」，语气可能更自然。部分系统或浏览器不兼容，没声音或播放中断时，请改用更稳定的 MP3 或 WAV 录音。',unavailable:'暂时无法使用系统连读。请改选 MP3 或 WAV。',
  mode:'法语发音',mp3:'法语朗读 · MP3',system:'系统连读',whole:'朗读整段 · MP3',line:'朗读 · MP3',
  only:'仅有音标',test:'试听 Bonjour',direct:'单独打开 MP3',credits:'录音来源',
  loading:'正在加载词库…',retry:'重新加载 MP3',failed:'词库未能加载。请联网重试。',error:'未能播放。可试试另一种音频格式，或切换到系统连读。',again:'词库已就绪，请点播放。',offline:'已离线 · 朗读 · MP3',ready:'歌词、朗读 · MP3 和钢琴已可离线使用'
 },
 en:{
  guide:'Try Device speech first for more natural phrasing. Support varies by operating system and browser. If you hear nothing or playback stops, switch to MP3 or WAV.',unavailable:'Device speech is unavailable. Switch to MP3 or WAV.',
  mode:'French pronunciation',mp3:'French audio · MP3',system:'Device speech',whole:'Passage · MP3',line:'Line · MP3',
  only:'IPA only',test:'Test Bonjour',direct:'Open MP3',credits:'Recording credits',
  loading:'Loading word recordings…',retry:'Reload MP3',failed:'Word recordings unavailable. Connect and retry.',error:'Playback failed. Try another audio format or select device speech.',again:'Recordings ready. Tap play.',offline:'Offline · MP3',ready:'Lyrics, word recordings and piano saved for offline use'
 },
 fr:{
  guide:'Essayez d’abord « Voix de l’appareil » pour une lecture plus naturelle. La compatibilité varie selon le système et le navigateur. Si le son manque ou se coupe, passez au MP3 ou au WAV.',unavailable:'La voix de l’appareil est indisponible. Passez au MP3 ou au WAV.',
  mode:'Prononciation',mp3:'Lecture · MP3',system:'Voix de l’appareil',whole:'Passage · MP3',line:'Lire · MP3',
  only:'API seul',test:'Écouter Bonjour',direct:'Ouvrir le MP3',credits:'Crédits audio',
  loading:'Chargement des mots…',retry:'Recharger le MP3',failed:'Fichier indisponible. Reconnectez-vous et réessayez.',error:'Échec de la lecture. Essayez un autre format ou la voix de l’appareil.',again:'Enregistrements prêts. Relancez la lecture.',offline:'Hors ligne · MP3',ready:'Textes, mots enregistrés et piano disponibles hors ligne'
 }
};
const wordParts={'ouvrezvous':'ouvrez-vous','ouvretoi':'ouvre-toi','rendeznous':'rendez-nous'};
const mp3Version='20270102-23';
const voiceSetCopy={
 zh:{label:'跟读方式',flow:'连贯跟读',study:'逐词练习',guide:'Bernard 朗读 · 保留词组里的连读，按标点换气。',studyGuide:'Bernard 朗读 · 每个词后稍停，方便听清词尾。',count:'本段词数'},
 en:{label:'Reading style',flow:'Connected',study:'Word by word',guide:'Bernard · Recorded phrases keep their natural links, with pauses at punctuation.',studyGuide:'Bernard · A short pause after each word makes endings easier to hear.',count:'Words in this passage'},
 fr:{label:'Mode de lecture',flow:'Lecture liée',study:'Mot à mot',guide:'Bernard · Les groupes enregistrés gardent leurs liaisons. Les pauses suivent la ponctuation.',studyGuide:'Bernard · Une courte pause après chaque mot aide à entendre les finales.',count:'Mots dans ce passage'}
};
const voiceButtons={flow:'flowVoice',study:'studyVoice'};
let voiceSet=read('reading-style','flow');
if(!Object.prototype.hasOwnProperty.call(voiceButtons,voiceSet))voiceSet='flow';
function uprisingDiction(){
 return current===16&&[2,3,4,5].includes(selectedVoice())&&
   (typeof view==='undefined'||view==='study');
}
function wordData(term){
 if(uprisingDiction()&&uprisingIndex[term])return uprisingIndex[term];
 return wordIndex[term]||uprisingIndex[term]||null;
}
function hasRecording(text){
 return words(text).every(w=>wordData(wordParts[key(w)]||key(w)));
}
function partialRecording(){
 return wordMode&&current===10&&!hasRecording(wholeScoreText());
}
function recordedLabel(){
 const label=partialRecording()?{zh:'朗读节选 · MP3',en:'Spoken excerpts · MP3',fr:'Extraits parlés · MP3'}[lang]:wordCopy[lang].whole;
 return formatText(label);
}
function recordedNote(){
 if(!partialRecording())return '';
 return ' '+{zh:'含 sanglant 的一句暂无 MP3/WAV 录音，钢琴和歌词已完整保留。',en:'The line with sanglant has no MP3/WAV recording. Its piano and text are included.',fr:'Le vers avec sanglant est sans enregistrement MP3/WAV. Le piano et le texte sont inclus.'}[lang];
}
function styleDescription(){
 const v=voiceSetCopy[lang];
 if(uprisingDiction())return {
  zh:'第三幕男声台词由合成女声逐词示范法语发音。连贯模式缩短词间停顿。',
  en:'A synthetic female voice reads the words for these male parts. Connected mode shortens pauses between words.',
  fr:'Une voix féminine de synthèse prononce les mots de ces parties masculines. Le mode lié raccourcit les pauses.'
 }[lang];
 return voiceSet==='flow'?v.guide:v.studyGuide;
}
function defaultContainer(){
 try{if(!new Audio().canPlayType('audio/mpeg'))return 'wav'}catch(e){}
 return 'mp3';
}
let pronunciation=read('pronunciation',defaultContainer());
if(!['mp3','wav','system'].includes(pronunciation))pronunciation='mp3';
let wordMode=typeof wordIndex!=='undefined'&&pronunciation!=='system';
// Speeds in the menu are relative to the practice pace. Store this separately
// from Device, so an old 0.6 preference cannot slow down the new 1× twice.
const practiceRates=[.75,.9,1,1.25,1.5,2];
let practiceRate=Number(read('practice-rate',1));
if(!practiceRates.includes(practiceRate))practiceRate=1;
function recordingRate(source){
 // Personal recordings keep their own natural speed at 1×.
 return source.clips?Math.round(practiceRate*60)/100:wordMode?practiceRate:rate;
}
function setRecordingRate(media,speed){
 if('preservesPitch' in media)media.preservesPitch=true;
 if('webkitPreservesPitch' in media)media.webkitPreservesPitch=true;
 if(media.defaultPlaybackRate!==speed)media.defaultPlaybackRate=speed;
 if(media.playbackRate!==speed)media.playbackRate=speed;
}
let wordBank=null,wordJob=null,wordFailed=false,shortPlayer=null,passageList=null;
const wordFormat=()=>pronunciation==='wav'?'wav':'mp3';
const formatText=msg=>msg.replace(/MP3/g,wordFormat().toUpperCase());
// Both styles use the same speaker. Match only adjacent words, never across
// punctuation. Each edited phrase has individual word onsets for the IPA cue.
function clipList(text){
 const clips=[],cues=[],terms=[],re=wordPattern();
 let match,size=0;
 while((match=re.exec(text))!==null){
  const token=key(match[0]);
  terms.push({term:wordParts[token]||token,start:match.index,end:re.lastIndex});
 }
 const spaceBefore=i=>text.slice(terms[i-1].end,terms[i].start);
 const append=(offset,length)=>{clips.push([offset,length]);size+=length};
 for(let i=0;i<terms.length;){
  let count=1,data=wordData(terms[i].term);
  if(!data)throw Error('Missing word recording: '+terms[i].term);
  if(voiceSet==='flow'&&!uprisingDiction()){
   let phrase=terms[i].term;
   for(let j=i+1;j<terms.length;j++){
    if(/\S/.test(spaceBefore(j)))break;
    phrase+=' '+terms[j].term;
    if(joinedIndex[phrase]){count=j-i+1;data=joinedIndex[phrase]}
   }
  }
  const start=size/8000;
  append(data[0],data[1]);
  if(i+count<terms.length){
   const punctuation=spaceBefore(i+count);
   const frames=/[.!?…]/.test(punctuation)?9:/[,;:–—]/.test(punctuation)?6:0;
   const pause=voiceSet==='study'?Math.max(8,frames):frames;
   if(pause)append(breath[0],pause*192);
  }
  for(let j=0;j<count;j++){
   const end=j===count-1?size/8000:start+data[2][j];
   cues.push({term:terms[i+j].term,end});
  }
  i+=count;
 }
 return {clips,cues,duration:size/8000,media:null,text,voiceSet};
}
function wordPassage(){
 // A recording must never replace a missing word with a rest or another word.
 const text=partialRecording()?practiceRows().filter(r=>hasRecording(r.spoken)).map(r=>r.spoken).join(', '):wholeScoreText();
 if(!passageList||passageList.text!==text||passageList.voiceSet!==voiceSet)passageList=clipList(text);
 return passageList;
}
function readingSource(){
 return currentRecording()||(wordMode?wordPassage():null);
}
const extraIPA={pardonnez:'paʁdɔne',par:'paʁ',tout:'tu',non:'nɔ̃'};
function detailFor(list,time){
 const cue=list.cues.find(item=>time<item.end);
 if(!cue)return formatText(wordCopy[lang].mp3);
 const ipa=dict[cue.term]?dict[cue.term].ipa:extraIPA[cue.term];
 return cue.term+(ipa?'  /'+ipa+'/':'');
}
function clipNotice(list){
 return voiceSetCopy[lang].count+' · '+list.cues.length;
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
async function readWordFile(name,format,size){
 const res=await fetch('audio/'+name+'.'+format+'?v='+mp3Version);
 if(!res.ok||res.status===206)throw Error('Cannot load words');
 const bytes=new Uint8Array(await res.arrayBuffer());
 if(format==='wav'){
  const header=new DataView(bytes.buffer);
  if(bytes.length!==44+6*size||header.getUint32(0)!==0x52494646||header.getUint32(24,true)!==24000||header.getUint32(36)!==0x64617461||header.getUint32(40,true)!==6*size)throw Error('Incomplete WAV');
 }else if(bytes.length!==size||bytes[0]!==255)throw Error('Incomplete MP3');
 return bytes;
}
async function fetchWordBank(format){
 const [main,extra]=await Promise.all([
  readWordFile('bernard',format,bernardSize),
  readWordFile('uprising',format,uprisingSize)
 ]);
 const header=format==='wav'?44:0;
 const bank=new Uint8Array(main.length+extra.length-header);
 bank.set(main);bank.set(extra.subarray(header),main.length);
 if(header){
  const view=new DataView(bank.buffer);
  view.setUint32(4,bank.length-8,true);
  view.setUint32(40,bank.length-44,true);
 }
 return bank;
}
function loadWordBank(){
 if(wordBank||wordJob)return;
 wordFailed=false;wordStatus();
 const format=wordFormat();
 const job=fetchWordBank(format).then(bytes=>{
  if(format==='mp3'&&[...Object.values(wordIndex),...Object.values(uprisingIndex),...Object.values(joinedIndex)].some(clip=>bytes[clip[0]]!==255))throw Error('Incomplete MP3');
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
 media.removeAttribute('src');media.load();
 if(old.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(old),1500);
}
function newClipAudio(list){
 if(appleMobile)try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 const media=dictionaryPlayer||(dictionaryPlayer=new Audio());
 media.preload='auto';media.setAttribute('playsinline','');
 media.muted=false;
 const speed=recordingRate(list);
 media.defaultPlaybackRate=speed;
 media.src=URL.createObjectURL(clipFile(list));
 setRecordingRate(media,speed);
 return media;
}
function releaseWordPlayer(){
 if(!shortPlayer)return;
 const s=shortPlayer;shortPlayer=null;
 clearTimeout(s.timer);releaseClipAudio(s.media);
 if($('lineCue'))$('lineCue').removeAttribute('id');
}
function playClips(txt,which){
 const list=clipList(txt),c=wordCopy[lang];
 if(!list.cues.length){notify(c.error);return}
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
  const update=()=>{
   if(!isLine||shortPlayer!==state)return;
   const b=document.querySelector('[data-play="'+which+'"]');
   if(!b)return;
   const row=b.closest('.lyric-card');
   // A written compound (pardonnez-nous) can span two recorded words.
   let start=0;
   for(const cue of list.cues){
    if(media.currentTime<cue.end)break;
    start+=practiceSpelling(cue.term).length;
   }
   const previous=$('lineCue');
   let next=null;
   for(const word of row.querySelectorAll('.word')){
    start-=practiceSpelling(word.textContent).length;
    if(start<0){next=word;break}
   }
   if(previous!==next){
    if(previous)previous.removeAttribute('id');
    if(next)next.id='lineCue';
   }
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
function pronunciationControls(){
 const c=wordCopy[lang];
 // Keep the recommendation independent of the saved choice and codec fallback.
 const choices=[['system',c.system],['mp3','MP3'],['wav','WAV']];
 return '<div class="word-audio"><label for="pronunciation">'+safe(c.mode)+'</label>'+
 '<select id="pronunciation" aria-describedby="pronunciationHelp">'+
 choices.map(([value,label])=>'<option value="'+value+'"'+(pronunciation===value?' selected':'')+'>'+safe(label)+'</option>').join('')+
 '</select></div><p class="pronunciation-help" id="pronunciationHelp">'+safe(c.guide)+'</p>'+
 '<div '+(wordMode?'':'hidden')+'><span role="status" id="wordStatus" hidden></span>'+
 '<button type="button" class="ghost" id="wordRetry" hidden>'+safe(formatText(c.retry))+'</button></div>';
}
function recordingSettings(study){
 const c=wordCopy[lang],v=voiceSetCopy[lang];
 const notes=study&&wordMode?clipNotice(wordPassage()):'';
 const description=styleDescription();
 return '<div class="mp3-tools" '+(wordMode?'':'hidden')+'>'+
 '<div class="voice-bank" role="group" aria-label="'+safe(v.label)+'">'+
 Object.keys(voiceButtons).map(key=>'<button type="button" id="'+voiceButtons[key]+'" aria-pressed="'+(voiceSet===key)+'">'+safe(v[key])+'</button>').join('')+'</div>'+
 '<span id="styleHint" class="device-hint">'+safe(description)+'</span>'+
 (notes?'<div class="clip-detail">'+safe(notes)+'</div>':'')+
 '<div class="mp3-links"><button class="ghost" id="wordTest" type="button" data-play="mp3-test" data-say="bonjour">▶ '+safe(c.test)+'</button>'+
 '<a href="audio/bonjour.mp3?v='+mp3Version+'" target="_blank" rel="noopener">'+safe(c.direct)+'</a>'+
 '<a href="audio/credits.html?v='+mp3Version+'" target="_blank" rel="noopener">'+safe(c.credits)+'</a></div></div>';
}
function chooseVoiceBank(next){
 if(voiceSet===next||!Object.prototype.hasOwnProperty.call(voiceButtons,next))return;
 halt();
 voiceSet=next;write('reading-style',next);
 passageList=null;
 for(const [key,id] of Object.entries(voiceButtons))$(id).setAttribute('aria-pressed',String(next===key));
 const v=voiceSetCopy[lang];
 $('styleHint').textContent=styleDescription();
 if(view==='study')paintTransport();
}
function wireWordAudio(){
 for(const [key,id] of Object.entries(voiceButtons))$(id).onclick=()=>chooseVoiceBank(key);
 $('pronunciation').onchange=e=>{
  const chosen=e.target.value,expanded=$('audioOptions').open;
  const query=view==='glossary'?$('glossarySearch').value:'';
  halt();pronunciation=chosen;wordMode=chosen!=='system';
  wordBank=wordJob=null;wordFailed=false;
  write('pronunciation',chosen);
  voiceIssue=false;render();paintNetwork();
  if(query){$('glossarySearch').value=query;renderGlossaryRows()}
  $('audioOptions').open=expanded;
  $('pronunciation').focus({preventScroll:true});
 };
 $('wordRetry').onclick=loadWordBank;
 if(wordMode){loadWordBank();wordStatus()}
}
function markWordAvailability(){
 if(!wordMode)return;
 for(const b of document.querySelectorAll('.line-play')){
  if(!hasRecording(b.dataset.say)){
   b.querySelector('span').textContent='IPA';b.disabled=true;b.classList.add('only-ipa');
   b.title=wordCopy[lang].only;b.setAttribute('aria-label',b.title);
  }
 }
 for(const b of document.querySelectorAll('[data-play^="word-"],[data-play="selected"]')){
  const w=b.dataset.say;
  if(!w)continue;
  if(!wordData(w)){
   b.textContent='IPA';b.disabled=true;b.classList.add('only-ipa');
   b.setAttribute('aria-label',w+' · '+wordCopy[lang].only);
  }
 }
}
