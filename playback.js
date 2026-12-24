// The study page always works independently of system voices and audio APIs.
const deviceCopy={
 zh:{
  settings:'播放设置',auto:'自动选择',voice:'法语语音',refresh:'重新检测',local:'本机',online:'可能需联网',
  blocked:'这里无法启动法语朗读。请用系统浏览器打开，或为设备添加法语语音。歌词、音标和钢琴仍可使用。',
  missing:'设备未列出法语语音。可在系统语音设置中添加法语，然后点“重新检测”。',
  broken:'朗读没有启动或中途停止。请重新选择法语语音，再点播放。也可在系统浏览器中打开。',
  remote:'这里只列出了可能需联网的法语语音。请检查网络，或在系统里下载本机法语语音后点“重新检测”。',
  single:'这个法语语音未能播放。请检查系统的法语语音设置，再点“重新检测”。',
  denied:'浏览器不允许朗读。请在系统浏览器中打开此页，允许声音后再次点播放。',
  recordHelp:'整段朗读也可在“播放设置”中选择自己的录音。',
  unknown:'浏览器未列出语音。播放时将请求法语。',off:'已离线',available:'可离线查看歌词和练习钢琴',offline:'已离线。朗读需要本机法语语音。',restart:'请再点一次播放。',
  recording:'使用本段录音',remove:'移除',privacy:'可选用自己的 MP3、M4A 或 WAV 做整段朗读。录音只在当前标签页使用，刷新后清除。单句和单词使用上方选择的发音方式。',
  track:'本段录音',invalid:'此录音无法播放。请改用设备支持的 MP3、M4A 或 WAV。',reading:'正在读取录音…',choose:'选取文件',
  media:'用系统播放器播放钢琴',hint:'如果钢琴没有声音，试试此选项。',ready:'已启用系统播放器。请再点一次钢琴。'
 },
 en:{
  settings:'Playback settings',auto:'Automatic',voice:'French voice',refresh:'Check again',local:'On device',online:'May need internet',
  blocked:'Speech is unavailable here. Open in your regular browser or add a French voice on your device. Lyrics, IPA and piano are still available.',
  missing:'No French voice listed. Add French in your device’s speech settings, then select Check again.',
  broken:'Speech could not start or stopped early. Choose a French voice and press play again, or open in your regular browser.',
  remote:'Only French voices that may need internet are listed. Check your connection or download a local French voice in system settings, then select Check again.',
  single:'The French voice could not play. Check your device’s French speech settings, then select Check again.',
  denied:'Speech was blocked. Open this page in your regular browser, allow audio and press play.',
  recordHelp:'For the whole passage, you can also choose your own recording in Playback settings.',
  unknown:'No voices listed yet. Playback will request French.',off:'Offline',available:'Lyrics and piano saved for offline use',offline:'Offline. Speech needs a French voice on this device.',restart:'Tap play again.',
  recording:'Use a passage recording',remove:'Remove',privacy:'Optional MP3, M4A or WAV for whole-passage speech. The file stays in this tab until reload. Lines and words follow your pronunciation setting.',
  track:'Passage recording',invalid:'This recording could not play. Choose an MP3, M4A or WAV supported by your device.',reading:'Loading recording…',choose:'Choose file',
  media:'Play piano through the device media player',hint:'Try this if the piano is silent.',ready:'Device player ready. Tap piano again.'
 },
 fr:{
  settings:'Réglages audio',auto:'Automatique',voice:'Voix française',refresh:'Vérifier',local:'Sur cet appareil',online:'Connexion parfois nécessaire',
  blocked:'Lecture vocale indisponible. Ouvrez la page dans votre navigateur habituel ou ajoutez une voix française. Le texte, l’API et le piano restent disponibles.',
  missing:'Aucune voix française trouvée. Ajoutez une voix française sur votre appareil, puis touchez Vérifier.',
  broken:'La lecture a échoué ou s’est interrompue. Sélectionnez une voix française, puis relancez la lecture ou ouvrez votre navigateur habituel.',
  remote:'Les voix françaises proposées peuvent nécessiter une connexion. Vérifiez le réseau ou installez une voix locale, puis touchez Vérifier.',
  single:'La voix française ne fonctionne pas. Vérifiez les réglages vocaux de votre appareil, puis touchez Vérifier.',
  denied:'Lecture bloquée. Ouvrez la page dans votre navigateur habituel, autorisez le son et relancez la lecture.',
  recordHelp:'Pour le passage entier, vous pouvez aussi choisir votre enregistrement dans Réglages audio.',
  unknown:'Aucune voix répertoriée pour le moment. La lecture demandera une voix française.',off:'Hors ligne',available:'Textes et piano disponibles hors ligne',offline:'Hors ligne. La lecture requiert une voix française locale.',restart:'Relancez la lecture.',
  recording:'Utiliser un enregistrement',remove:'Retirer',privacy:'Fichier MP3, M4A ou WAV facultatif pour le passage entier. Il reste dans cet onglet jusqu’au rechargement. Les vers et les mots suivent le mode choisi.',
  track:'Enregistrement',invalid:'Lecture impossible. Choisissez un fichier MP3, M4A ou WAV compatible.',reading:'Chargement…',choose:'Choisir un fichier',
  media:'Utiliser le lecteur de l’appareil pour le piano',hint:'Essayez cette option si le piano reste muet.',ready:'Lecteur prêt. Relancez le piano.'
 }
};
// iPhone browsers can enumerate voices before the French voices are ready.
// WebKit can also resolve the French locale without a SpeechSynthesisVoice ID.
const appleMobile=typeof navigator!=='undefined'&&(
 /iPhone|iPad|iPod|CriOS/i.test(navigator.userAgent||'')||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
);
const voiceCopy={
 zh:{system:'系统法语',test:'试听 Bonjour',next:'换声试听',testStop:'停止试听',
  hint:'听不到？先关掉静音，试听时调高音量，确认声音没有传到耳机。听到 Bonjour 后可直接朗读。',
  selection:'用 iPhone 朗读选中的文字',select:'选取整段法语',guide:'在 iPhone 设置里搜索“朗读所选”，打开“朗读所选内容”（Speak Selection）。选取下方文字，点菜单中的“朗读”。如未出现菜单，请长按文字后全选。',early:'系统瞬间结束了朗读。请点“换声试听”后重试。'},
 en:{system:'System French',test:'Test Bonjour',next:'Try next voice',testStop:'Stop test',
  hint:'No sound? Turn off Silent Mode, raise the volume during the test and check your headphones. When you hear Bonjour, start reading.',
  selection:'Use Speak Selection on iPhone',select:'Select French passage',guide:'In Settings, search for Speak Selection and turn it on. Select the French text below and tap Speak. If the menu is missing, press and hold the text and choose Select All.',early:'Speech ended immediately. Try the next voice and play again.'},
 fr:{system:'Français du système',test:'Écouter Bonjour',next:'Autre voix',testStop:'Arrêter le test',
  hint:'Aucun son ? Désactivez le mode Silence, montez le volume pendant le test et vérifiez vos écouteurs. Dès que vous entendez Bonjour, lancez la lecture.',
  selection:'Faire lire la sélection par l’iPhone',select:'Sélectionner tout le passage',guide:'Activez « Énoncer la sélection » dans Réglages → Accessibilité → Lire et énoncer. Sélectionnez le texte et touchez « Énoncer ». Si le menu ne s’affiche pas, appuyez longuement sur le texte et sélectionnez tout.',early:'La lecture s’est arrêtée tout de suite. Essayez une autre voix et relancez la lecture.'}
};
let voicePreference=read('french-voice',''),voiceIssue=false;
let preferMedia=read('device-piano',false)===true;
const recordings=new Map();
function recordingKey(){return current+'|'+wholeScoreText()}
function currentRecording(){return recordings.size?recordings.get(recordingKey()):null}
function voiceKey(v){return [v.lang,v.voiceURI||v.name].join('|')}
function voiceLocale(v){return String(v&&v.lang||'').replace(/_/g,'-').toLowerCase()}
function frenchVoices(){
 return voices.filter(v=>/^fr(-|$)/.test(voiceLocale(v))).sort((a,b)=>{
  const rank=v=>(v.localService?0:2)+(voiceLocale(v)==='fr-fr'?0:1);
  return rank(a)-rank(b);
 });
}
function resolvedVoice(list){
 const chosen=list.find(v=>voiceKey(v)===voicePreference&&!(navigatorOffline()&&!v.localService&&list.some(x=>x.localService)));
 // Let the iOS synthesizer resolve fr-FR rather than forcing the first
 // downloaded or placeholder voice in an arbitrary enumeration order.
 return chosen||(appleMobile?undefined:list[0]);
}
function frenchVoice(){
 loadVoices();return resolvedVoice(frenchVoices());
}
function navigatorOffline(){return typeof navigator!=='undefined'&&navigator.onLine===false}
function speechAvailable(){
 try{return !!(synth&&typeof synth.speak==='function'&&typeof window.SpeechSynthesisUtterance==='function')}catch(e){return false}
}
function canSpeak(){
 loadVoices();
 // An empty list is normal before voiceschanged and on privacy-restricted browsers.
 // Never explicitly select a non-French voice when the locale is unavailable.
 return speechAvailable()&&(appleMobile||!voices.length||frenchVoices().length>0);
}
function startSpeechOutput(){
 // Request playback in the tap handler, before the first utterance. iOS
 // may still route system speech independently of the page's media player.
 if(appleMobile)try{
  const session=navigator.audioSession;
  if(session&&(!session.type||session.type==='auto'||session.type==='ambient'))session.type='playback';
 }catch(e){}
 if(synth.paused&&typeof synth.resume==='function')synth.resume();
}
function makeUtterance(text,speed,voice){
 const u=new window.SpeechSynthesisUtterance(text);
 u.lang=voice?voice.lang.replace(/_/g,'-'):'fr-FR';u.volume=1;u.rate=speed;u.pitch=1;
 if(voice)try{u.voice=voice}catch(e){u.lang='fr-FR'}
 return u;
}
function refreshVoiceList(){loadVoices();updateVoiceControls()}
function speechProblem(c,list){
 if(!speechAvailable())return c.blocked;
 if(voiceIssue==='not-allowed')return c.denied;
 if(voiceIssue==='early'&&voiceChoices(list).length)return voiceCopy[lang].early;
 if(voices.length&&!list.length&&(!appleMobile||voiceIssue))return c.missing;
 if(!voiceIssue)return '';
 if((voiceIssue==='network'||list.length===1)&&list.length&&!list.some(v=>v.localService))return c.remote;
 return list.length>1?c.broken:c.single;
}
function updateVoiceControls(){
 const box=$('speechStatus'),picker=$('frenchVoice');if(!box||!picker)return;
 const c=deviceCopy[lang],list=frenchVoices();
 const test=voiceCopy[lang],active=resolvedVoice(list);
 picker.innerHTML='<option value="">'+safe(appleMobile?test.system+' · fr-FR':c.auto)+'</option>'+list.map(v=>'<option value="'+safe(voiceKey(v))+'">'+safe((v.name||v.lang)+' · '+(v.localService?c.local:c.online))+'</option>').join('');
 picker.value=active&&voiceKey(active)===voicePreference?voicePreference:'';
 picker.disabled=!list.length;
 const msg=speechProblem(c,list);
 box.textContent=msg+(msg&&$('devicePiano')&&!currentRecording()?' '+c.recordHelp:'');box.hidden=wordMode||!msg;
 $('voiceHint').textContent=appleMobile?'':list.length?(picker.value?'':list[0].name||list[0].lang):msg?'':c.unknown;
 const label=$('voiceLabelNow');
 if(label)label.textContent=active?(active.name||active.lang)+' · '+active.lang:test.system+' · fr-FR';
 if($('nextVoice'))$('nextVoice').hidden=!speechAvailable()||!voiceChoices(list).length;
 if($('testVoice'))$('testVoice').disabled=!speechAvailable();
}
function showSpeechHelp(reason){
 voiceIssue=reason||true;updateVoiceControls();
 notify($('speechStatus')?speechProblem(deviceCopy[lang],frenchVoices()):t().voiceError);
}
function clearSpeechIssue(){if(voiceIssue){voiceIssue=false;updateVoiceControls()}}
function voiceChoices(list){
 const active=resolvedVoice(list);
 const keys=list.filter(v=>!navigatorOffline()||v.localService).map(voiceKey);
 if(appleMobile)keys.unshift('');
 const index=keys.indexOf(active?voiceKey(active):'');
 if(index===-1)return keys;
 return keys.slice(index+1).concat(keys.slice(0,index));
}
function setVoiceChoice(value){
 voicePreference=value;write('french-voice',value);
 voiceIssue=false;refreshVoiceList();
}
function tryVoice(next){
 // Reuse the real word/line path and the singer's selected rate. Do not
 // infer audibility from start/end or persist a claim that a test succeeded.
 loadVoices();
 if(next){
  const choices=voiceChoices(frenchVoices());
  if(choices.length)setVoiceChoice(choices[0]);
 }
 speak('Bonjour. Vous m’entendez ?', 'voice-test',next);
}
// A multiword phrase cannot be pronounced within a single display frame.
// Do not advance through an entire queue of immediate, silent start/end pairs.
function speechEndedEarly(chunk,started){
 return appleMobile&&started!==null&&chunk.last>chunk.first&&performance.now()-started<75;
}
function paintVoiceTest(){
 const button=$('testVoice');if(!button)return;
 const active=playing==='voice-test',v=voiceCopy[lang];
 button.textContent=active?'■ '+v.testStop:'▶ '+v.test;
 button.setAttribute('aria-pressed',String(active));
}
function voiceTestControls(){
 const v=voiceCopy[lang];
 return '<div class="voice-test"><div class="voice-test-actions"><button type="button" class="ghost" id="testVoice">▶ '+safe(v.test)+'</button>'+
 '<button type="button" class="ghost" id="nextVoice" hidden>'+safe(v.next)+'</button></div>'+
 '<span class="voice-current" id="voiceLabelNow" role="status"></span>'+
 (appleMobile?'<span class="device-hint">'+safe(v.hint)+'</span>':'')+'</div>';
}
function selectionTools(){
 const v=voiceCopy[lang];
 return '<details class="selection-tools"><summary>'+safe(v.selection)+'</summary><p>'+safe(v.guide)+'</p>'+
 '<button type="button" class="ghost" id="selectPassage">'+safe(v.select)+'</button>'+
 '<p lang="fr-FR" id="frenchPassage" tabindex="0">'+safe(wholeScoreText())+'</p></details>';
}
function selectFrenchPassage(){
 halt();
 const target=$('frenchPassage');target.focus();
 const selection=window.getSelection();
 if(!selection)return;
 const range=document.createRange();range.selectNodeContents(target);
 selection.removeAllRanges();selection.addRange(range);
}
function audioTools(study){
 const c=deviceCopy[lang];
 return '<div class="device-tools">'+pronunciationControls(study)+'<p id="speechStatus" class="device-status" role="status" hidden></p>'+
 (appleMobile?'<div '+(wordMode?'hidden':'')+'>'+voiceTestControls()+(study?selectionTools():'')+'</div>':'')+
 '<details id="audioOptions"><summary>'+safe(c.settings)+'<span class="short-release">'+safe(releaseTag())+'</span></summary><div class="device-options">'+
 '<div '+(wordMode?'hidden':'')+'><div class="voice-picker"><label>'+safe(c.voice)+'<select id="frenchVoice"></select></label><button type="button" class="ghost" id="refreshVoice">'+safe(c.refresh)+'</button></div>'+
 '<span id="voiceHint" class="device-hint"></span>'+
 (appleMobile?'':voiceTestControls())+'</div>'+
 (study?'<div class="device-row"><label class="media-check"><input type="checkbox" id="devicePiano" '+(preferMedia?'checked':'')+'> '+safe(c.media)+'</label><span class="device-hint">'+safe(c.hint)+'</span></div>'+
 '<div class="device-row"><strong>'+safe(c.recording)+'</strong><span class="device-hint">'+safe(c.privacy)+'</span>'+
 '<div class="record-actions"><input type="file" id="recordFile" accept="audio/*,.mp3,.m4a,.wav" hidden><button class="ghost" id="chooseRecord" type="button">'+safe(c.choose)+'</button><span id="recordName" role="status"></span><button type="button" id="removeRecord" class="ghost" hidden>'+safe(c.remove)+'</button></div></div>':'')+
 '</div></details></div>';
}
function wireAudioTools(){
 wireWordAudio();
 $('testVoice').onclick=()=>tryVoice(false);
 $('nextVoice').onclick=()=>tryVoice(true);
 if($('selectPassage'))$('selectPassage').onclick=selectFrenchPassage;
 paintVoiceTest();
 if(!$('devicePiano'))updateVoiceControls();
 $('refreshVoice').onclick=()=>{voiceIssue=false;refreshVoiceList();notify($('speechStatus').textContent||$('voiceHint').textContent||$('frenchVoice').selectedOptions[0].textContent)};
 $('frenchVoice').onchange=e=>{
  if(playing||wholeSpeech)halt();
  setVoiceChoice(e.target.value);
 };
 if(!$('devicePiano'))return;
 $('devicePiano').onchange=e=>{
  if(activeMusic)stopMusic();
  preferMedia=e.target.checked;write('device-piano',preferMedia);
  if(preferMedia)warmMedia();
 };
 try{if(preferMedia||!(window.AudioContext||window.webkitAudioContext))warmMedia()}catch(e){warmMedia()}
 $('chooseRecord').onclick=()=>$('recordFile').click();
 $('recordFile').onchange=e=>{const file=e.target.files[0];if(file)attachRecording(file);e.target.value=''};
 $('removeRecord').onclick=()=>{importSequence++;halt();releaseRecording(recordingKey());paintRecording();paintTransport()};
 paintRecording();
}
function paintRecording(){
 if(!$('recordName'))return;
 updateVoiceControls();
 const entry=currentRecording();
 $('recordName').textContent=entry?entry.name:'';
 $('removeRecord').hidden=!entry;
}
function releaseRecording(id){
 const entry=recordings.get(id);if(!entry)return;
 recordings.delete(id);disposeMedia(entry.media);
}
function disposeMedia(media){
 if(!media)return;
 media.onended=media.onpause=media.onerror=media.onplaying=media.ontimeupdate=media.onloadedmetadata=null;
 media.pause();
 const src=media.src;media.removeAttribute('src');media.load();
 if(src.indexOf('blob:')===0)URL.revokeObjectURL(src);
}
// The recording belongs to the exact lyric variant in this tab. No upload,
// database, voice tracking or persistent reference to a user's local file.
let importSequence=0;
function attachRecording(file){
 const id=recordingKey(),seq=++importSequence;
 let media,timer,done=false;
 const finish=ok=>{
  if(done)return;done=true;clearTimeout(timer);
  const valid=seq===importSequence&&view==='study'&&id===recordingKey();
  if(!valid||!ok||!media||!Number.isFinite(media.duration)||media.duration<=0){
   disposeMedia(media);if(valid){paintRecording();notify(deviceCopy[lang].invalid)}return;
  }
  media.onerror=media.onloadedmetadata=null;
  halt();releaseRecording(id);
  recordings.set(id,{media,name:file.name,duration:media.duration});
  paintRecording();paintTransport();
 };
 try{
  $('recordName').textContent=deviceCopy[lang].reading;
  media=new Audio();media.preload='metadata';media.setAttribute('playsinline','');
  media.onerror=()=>finish(false);media.onloadedmetadata=()=>finish(true);
  timer=setTimeout(()=>finish(false),12000);
  media.src=URL.createObjectURL(file);media.load();
 }catch(e){finish(false)}
}
function startRecording(key){
 if(key.recording.clips&&!key.recording.media){
  if(!clipsReady())return;
  try{key.recording.media=newClipAudio(key.recording)}
  catch(e){notify(wordCopy[lang].error);return}
 }
 const media=key.recording.media,serial=++speechGeneration;
 const valid=()=>key===wholeSpeech&&key.running&&serial===speechGeneration;
 key.running=true;playing='all';paintPlaying();
 const fail=err=>{
  if(!valid())return;
  pauseWholeSpeech();
  if(key.recording.clips){releaseClipAudio(media);key.recording.media=null}
  notify(err&&err.name==='NotAllowedError'?deviceCopy[lang].restart:key.recording.clips?wordCopy[lang].error:deviceCopy[lang].invalid);
 };
 media.onerror=fail;
 media.ontimeupdate=()=>{if(valid())paintTransport()};
 media.onplaying=()=>{if(valid()){clearTimeout(speechTimer);paintTransport()}};
 speechTimer=setTimeout(()=>{if(valid()&&(media.paused||media.readyState<2))fail(new Error('Media stalled'))},8000);
 media.onended=()=>{
  if(!valid())return;
  key.running=false;playing=null;key.position=key.timeline.total;paintPlaying();
 };
 media.onpause=()=>{if(valid()&&media.paused&&!media.ended)pauseWholeSpeech()};
 try{
  const position=key.position;
  if(media.readyState>0)media.currentTime=position;
  else media.onloadedmetadata=()=>{if(valid()&&position>0)media.currentTime=position};
  media.defaultPlaybackRate=rate;media.playbackRate=rate;
  const result=media.play();if(result&&result.catch)result.catch(fail);
 }catch(e){fail(e)}
}
function pauseForInterruption(){
 if(activeMusic&&(activeMusic.running||activeMusic.loading))pauseMusic();
 if(wholeSpeech&&wholeSpeech.running)pauseWholeSpeech();
 else if(playing)halt();
}
// The visible version belongs to the HTML currently on screen. A newer
// worker may already control this tab, even while an old page is open.
const releaseCopy={
 zh:{date:'更新于',check:'检查更新',checking:'正在检查…',same:'已是最新版',older:'有新版本',load:'打开新版',no:'暂时无法检查更新。当前版本见上方。',off:'离线中，联网后可检查更新。',record:'打开新版需要重新选择本机录音。'},
 en:{date:'Updated',check:'Check for updates',checking:'Checking…',same:'Up to date',older:'New version available',load:'Open update',no:'Update check unavailable. Your version is shown above.',off:'Offline. Connect to check for updates.',record:'You’ll need to select your recordings again.'},
 fr:{date:'Mise à jour du',check:'Vérifier les mises à jour',checking:'Vérification…',same:'Version à jour',older:'Nouvelle version disponible',load:'Ouvrir la nouvelle version',no:'Vérification indisponible. Votre version figure ci-dessus.',off:'Hors ligne. Reconnectez-vous pour vérifier.',record:'Vous devrez sélectionner à nouveau vos enregistrements.'}
};
let releaseState='',newRelease='';
function releaseTag(){
 const node=$('releaseTag');
 return node?node.textContent.trim():'';
}
function paintRelease(){
 const check=$('checkRelease'),result=$('releaseResult'),link=$('getRelease');
 if(!check||!result||!link)return;
 const c=releaseCopy[lang];
 $('releaseLabel').textContent=c.date;
 check.hidden=false;check.disabled=releaseState==='checking';check.textContent=c.check;
 check.onclick=checkRelease;
 const available=releaseState==='older';
 result.hidden=!releaseState;
 result.textContent=(c[releaseState]||'')+(available?' · v'+newRelease+(recordings.size?' '+c.record:''):'');
 link.hidden=!available;
 if(available){link.href='./?v='+newRelease;link.textContent=c.load}
}
async function checkRelease(){
 if(releaseState==='checking')return;
 if(navigatorOffline()){releaseState='off';paintRelease();return}
 releaseState='checking';paintRelease();
 let timer;
 try{
  // A normal GET bypasses the worker's navigation fallback. Never report
  // cached offline HTML as the latest release or navigate during practice.
  const response=await Promise.race([
   fetch('./index.html?check='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.text()}),
   new Promise((_,reject)=>{timer=setTimeout(reject,8000)})
  ]);
  const match=response.match(/<meta name="dc-release" content="(\d{8}-\d+)"/);
  const here=releaseTag().slice(1);
  if(!match||!/^\d{8}-\d+$/.test(here))throw Error();
  newRelease=match[1];
  const parts=s=>s.split('-').map(Number),[d,n]=parts(here),[rd,rn]=parts(newRelease);
  releaseState=newRelease===here?'same':(rd>d||rd===d&&rn>n)?'older':'no';
 }catch(e){releaseState=navigatorOffline()?'off':'no'}
 finally{clearTimeout(timer);paintRelease()}
}
let offlineReady=false;
function paintNetwork(){
 const badge=$('offlineStatus');if(!badge)return;
 const c=deviceCopy[lang];
 badge.hidden=!navigatorOffline()&&!offlineReady;
 badge.textContent=wordMode&&offlineReady?(navigatorOffline()?formatText(wordCopy[lang].offline):formatText(wordCopy[lang].ready)):navigatorOffline()?c.offline:c.available;
}
function enableOffline(){
 paintNetwork();
 window.addEventListener('pagehide',pauseForInterruption);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pauseForInterruption();
  else{refreshVoiceList();paintNetwork()}
 });
 window.addEventListener('pageshow',()=>{refreshVoiceList();paintNetwork()});
 ['online','offline'].forEach(name=>window.addEventListener(name,()=>{refreshVoiceList();paintNetwork()}));
 try{
  if(!navigator.serviceWorker||location.protocol==='file:')return;
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>{
   const ask=()=>{if(reg.active)reg.active.postMessage('dc-check')};
   navigator.serviceWorker.addEventListener('message',e=>{
    if(e.data&&e.data.type==='dc-offline'){offlineReady=e.data.ready===true;paintNetwork()}
   });
   ask();window.addEventListener('pageshow',ask);
  }).catch(()=>{});
 }catch(e){}
}
