const $=id=>document.getElementById(id);
const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{const value=JSON.parse(localStorage.getItem('dc-'+k));return value==null?f:value}catch(e){return f}};
const write=(k,v)=>{try{localStorage.setItem('dc-'+k,JSON.stringify(v))}catch(e){}};
let current=Number(read('current',0));if(!sections[current])current=0;
let showIPA=read('ipa',true),rate=Number(read('rate',1)),view='study',selected=null,playing=null,toastTimer,utterance=null,token=0;
if(![.6,.75,1].includes(rate))rate=1;
let lang=read('lang',null);
if(!Object.prototype.hasOwnProperty.call(languages,lang)){
  let hasExisting=read('current',null)!==null;
  let detected=(navigator.language||'').slice(0,2);
  lang=hasExisting?'zh':languages[detected]?detected:'en';
}
const t=()=>languages[lang];
try{localStorage.removeItem('dc-done');localStorage.removeItem('dc-favorites')}catch(e){}
const sectionTitle=s=>lang==='zh'?s.zh:lang==='en'?s.en:s.frTitle;
const sectionContext=s=>lang==='zh'?s.context:lang==='en'?s.contextEn:s.contextFr;
const sectionMeaning=s=>lang==='zh'?s.meaning:lang==='en'?s.meaningEn:s.meaningFr;
const sectionHint=s=>lang==='zh'?s.hint:lang==='en'?s.hintEn:s.hintFr;
const lineMeaning=l=>lang==='zh'?l.zh:lang==='en'?l.en:l.frExplanation;
// The Soprano II reprise adds one term absent from the source line.
const practiceTerms={sanglant:{ipa:'sɑ̃ɡlɑ̃',zh:'浑身是血的',en:'bleeding',fr:'couvert de sang'},non:{ipa:'nɔ̃',zh:'不，绝不',en:'no',fr:'négation'}};
const lookupWord=k=>dict[k]||practiceTerms[k];
const wordMeaning=k=>(lookupWord(k)&&lookupWord(k)[lang])||t().definition;
// Some embedded browsers throw even on reading the speechSynthesis property.
let synth=null,voices=[];
function loadVoices(){
 try {
  if(!synth)synth=window.speechSynthesis;
  voices=synth&&typeof synth.getVoices==='function'?Array.from(synth.getVoices()||[]):[];
 }catch(e){voices=[]}
}
function watchVoices(){
 loadVoices();
 try {
  if(synth&&synth.addEventListener)synth.addEventListener('voiceschanged',refreshVoiceList);
  else if(synth)synth.onvoiceschanged=refreshVoiceList;
 }catch(e){}
 updateVoiceControls();
}
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4500)}
function halt(){
 token++;releaseWordPlayer();clearTimeout(shortSpeechTimeout);shortQueue=[];stopWholeSpeech();stopMusic();
 cancelBrowserSpeech();playing=null;paintPlaying();
}
// All text actions use the same guarded engine, including glossary entries.
let shortSpeechTimeout,shortQueue=[];
function speak(txt,which,restart=false){
 if(which==='all'){toggleWholeSpeech();return}
 if(playing===which&&!restart){halt();return}
 halt();
 if(wordMode&&which!=='voice-test'){playClips(txt,which);return}
 if(!canSpeak()){showSpeechHelp();return}
 const n=++token;
 const finish=error=>{
  if(n!==token)return;
  token++;clearTimeout(shortSpeechTimeout);shortQueue=[];
  if(error)cancelBrowserSpeech();else utterance=null;
  playing=null;paintPlaying();
  if(error)showSpeechHelp(error);
 };
 try{
  const voice=frenchVoice(),timeline=speechTimeline(txt,rate);
  const chunks=speechChunks(timeline,0);
  if(!chunks.length){finish(false);return}
  const arm=ms=>{clearTimeout(shortSpeechTimeout);shortSpeechTimeout=setTimeout(()=>finish(true),ms)};
  let currentChunk=0;
  shortQueue=chunks.map((chunk,index)=>{
   let started=null;
   const u=makeUtterance(chunk.text,rate,voice);
   u.onstart=()=>{
    if(n!==token||index!==currentChunk)return;
    started=performance.now();
    utterance=u;clearSpeechIssue();arm(Math.max(10000,chunk.text.length*260/rate));
   };
   u.onend=()=>{
    if(n!==token||index!==currentChunk)return;
    if(speechEndedEarly(chunk,started)){finish('early');return}
    if(++currentChunk===chunks.length)finish(false);
    else{utterance=shortQueue[currentChunk];arm(8000)}
   };
   u.onerror=event=>{if(index>=currentChunk)finish(event&&event.error||true)};
   return u;
  });
  utterance=shortQueue[0];playing=which;paintPlaying();arm(8000);
  startSpeechOutput();
  for(const u of shortQueue){if(n!==token)break;synth.speak(u)}
 }catch(e){finish(true)}
}
function paintPlaying(){paintVoiceTest();document.querySelectorAll('[data-play]').forEach(b=>{const active=b.dataset.play===playing;b.classList.toggle('is-playing',active);if(b.classList.contains('line-play')){paintLineAction(b,active?'stop':'speech',active?t().stop:'');b.setAttribute('aria-pressed',String(active));const card=b.closest('.lyric-card');if(card)card.classList.toggle('playing',active)}else if(b.dataset.play==='mp3-test')b.textContent=active?'■ '+t().stop:'▶ '+wordCopy[lang].test;else if(b.dataset.play==='all')b.textContent=active?'■ '+t().stopAll:'▶ '+t().playAll;else if(b.dataset.play.startsWith('word-'))b.textContent=active?'■':'▶';else if(b.dataset.play==='selected')b.textContent=active?'■ '+t().stop:'▶ '+t().listen;});markWordAvailability();paintTransport();}
function renderShell(){
 paintNetwork();
 paintRelease();
 document.documentElement.lang=lang==='zh'?'zh-CN':lang;document.title='Don Carlos · '+t().brand;
 $('brandSub').textContent=t().brand;$('edition').textContent=t().edition;$('directoryTitle').textContent=t().directory;$('search').placeholder=t().search;$('search').setAttribute('aria-label',t().search);$('nav').setAttribute('aria-label',t().directory);$('jumpLabel').textContent=t().jump;$('footer').textContent=t().footer;
 document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});buildJump();
}
function lineWords(lines){return [].concat.apply([],lines.map(l=>words(l.fr).map(key)))}
function renderNav(){let q=$('search').value.trim().toLowerCase();let matched=sections.filter(s=>!q||[s.title,sectionTitle(s),sectionContext(s),sectionMeaning(s),s.first,s.last,...s.lines.map(l=>l.fr+' '+lineMeaning(l)),...lineWords(s.lines).map(wordMeaning)].join(' ').toLowerCase().includes(q)||scorePages.some(p=>p>=s.first&&p<=s.last&&String(p)===q));$('nav').innerHTML=matched.length?[1,2,3].map(a=>{let ss=matched.filter(s=>s.act===a);return ss.length?'<div class="act-title">'+safe(t().acts[a])+'</div>'+ss.map(s=>'<button class="nav-item '+(view==='study'&&s.id===current?'active':'')+'" data-section="'+s.id+'" '+(view==='study'&&s.id===current?'aria-current="page"':'')+'><div class="nav-info"><strong lang="fr">'+safe(s.title)+'</strong><small>'+safe(sectionTitle(s))+' · p. '+s.first+(s.last!==s.first?'–'+s.last:'')+'</small></div>'+'</button>').join(''):''}).join(''):'<div class="search-summary">'+safe(t().noResults)+'</div>';$('nav').insertAdjacentHTML('beforeend','<div class="act-title">'+safe(glossaryCopy[lang].section)+'</div><button class="nav-item '+(view==='glossary'?'active':'')+'" id="glossaryNav" '+(view==='glossary'?'aria-current="page"':'')+'><div class="nav-info"><strong>'+safe(glossaryCopy[lang].title)+'</strong><small>'+allWords.length+' '+safe(glossaryCopy[lang].words)+'</small></div></button>');}
function buildJump(){$('jump').innerHTML=[1,2,3].map(a=>'<optgroup label="'+safe(t().acts[a])+'">'+sections.filter(s=>s.act===a).map(s=>'<option value="'+s.id+'">'+safe(sectionTitle(s))+' · '+safe(s.title)+' (p. '+s.first+')</option>').join('')+'</optgroup>').join('')+'<option value="glossary">'+safe(glossaryCopy[lang].title)+'</option>';$('jump').value=view==='glossary'?'glossary':current}
// A single readable French line is also the piano's syllable display. Align
// letters only, leaving hyphens, apostrophes and ordinary punctuation in place.
function lyricHTML(row){
 const cues=[];
 for(const phrase of row.group){
  const notes=parsePart(phrase.parts[selectedVoice()]).filter(n=>n.word);
  for(const [i,n] of notes.entries()){
   const ref={phrase:phrase.index,cue:n.cue};
   let unit=n.word;
   // The two printed syllables bru-ir have a final silent e in speech.
   if(unit==='ir'&&i&&notes[i-1].word==='bru-')unit+='e';
   for(const c of unit)if(c.toLowerCase()!==c.toUpperCase())cues.push(ref);
  }
 }
 let at=0;
 return safeTextWithWords(row.line.fr,row.id,w=>{
  let out='',prev=null;
  for(const c of w){
   const ref=c.toLowerCase()!==c.toUpperCase()?cues[at++]:prev;
   if(ref!==prev){
    if(prev)out+='</span>';
    if(ref)out+='<span class="score-syllable" data-lyric-phrase="'+ref.phrase+'" data-lyric-cue="'+ref.cue+'">';
    prev=ref;
   }
   out+=safe(c);
  }
  return out+(prev?'</span>':'');
 });
}
function safeTextWithWords(fr,idx,renderWord){
 let result='',pos=0,m;
 const re=wordPattern();
 while((m=re.exec(fr))!==null){
  result+=safe(fr.slice(pos,m.index));
  const k=key(m[0]),chosen=selected&&selected.line===idx&&selected.key===k;
  result+='<button type="button" class="word'+(chosen?' selected':'')+'" data-word="'+safe(k)+'" data-line="'+idx+'" title="'+safe(wordMeaning(k))+'">'+renderWord(m[0])+'</button>';
  pos=m.index+m[0].length;
 }
 return result+safe(fr.slice(pos));
}
function practiceRow(row){
 const {id,line,start,end}=row;
 const role=row.group[0].role==='grands'?'<small class="entry-role">'+safe({zh:'西班牙贵族',fr:'Grands d’Espagne',en:'Spanish grandees'}[lang])+'</small>':'';
 const detail=selected&&selected.line===id?wordDetail(selected.key):'';
 return '<article class="lyric-card" data-phrase="'+start+'" data-last="'+end+'">'+
  '<div class="lyric-copy">'+role+'<p class="french score-phrase" lang="fr">'+lyricHTML(row)+'</p>'+
  (showIPA?'<div class="ipa">/'+safe(line.ipa)+'/</div>':'')+
  '<p class="translation">'+safe(lineMeaning(line))+'</p></div>'+
  lineMusicButtons(row)+detail+'</article>';
}
function wordDetail(k){let d=lookupWord(k);return '<div class="word-detail"><div><strong lang="fr">'+safe(k)+'</strong><p class="ipa">/'+safe(d.ipa)+'/</p><p>'+safe(wordMeaning(k))+'</p></div><div class="word-actions"><button data-play="selected" data-say="'+safe(k)+'">▶ '+safe(t().listen)+'</button></div></div>'}
function vocabCard(k){let d=lookupWord(k);return '<div class="vocab-card"><div class="wordname" lang="fr">'+safe(k)+'</div><div class="ipa">/'+safe(d.ipa)+'/</div><div class="zh">'+safe(wordMeaning(k))+'</div><div class="vocab-actions"><button data-play="word-'+safe(k)+'" data-say="'+safe(k)+'" aria-label="'+safe(t().listen)+' '+safe(k)+'">▶</button></div></div>'}
function speedControl(){
 const choices=wordMode?practiceRates:[.6,.75,1];
 return '<label class="speed">'+safe(t().speed)+' <select id="rate">'+choices.map(speed=>
  '<option value="'+speed+'">'+speed+'×'+(speed===1?' '+safe(t().normal):speed===choices[0]?' '+safe(t().slow):'')+'</option>'
 ).join('')+'</select></label>';
}
function speedHandler(){
 const control=$('rate');
 control.value=String(wordMode?practiceRate:rate);
 control.onchange=()=>{
  const next=Number(control.value);
  if(wordMode){practiceRate=next;write('practice-rate',next)}
  else{rate=next;write('rate',rate)}
  if(wholeSpeech&&wholeSpeech.recording){
   // Retain the media element, the current word and the paused/playing state.
   const source=wholeSpeech.recording;
   wholeSpeech.speed=recordingRate(source);
   if(source.media)setRecordingRate(source.media,wholeSpeech.speed);
  }else if(shortPlayer&&shortPlayer.media){
   setRecordingRate(shortPlayer.media,recordingRate(shortPlayer.list));
  }else if(wholeSpeech){
   const previous=wholeSpeech,running=previous.running,position=speechPosition(previous);
   halt();wholeSpeech=newWholeSpeech();
   wholeSpeech.position=clampTime(position*previous.speed/rate,wholeSpeech.timeline.total);
   if(running)startWholeSpeech();
  }else if(playing)halt();
  paintTransport();
 };
}
function renderStudy(){
 const s=sections[current],ui=t(),rows=practiceRows();
 const vocab=[...new Set(lineWords(rows.map(row=>row.line)))];
 $('jump').value=current;
$('content').innerHTML='<div class="crumb">'+safe(ui.acts[s.act])+'<span>'+safe(ui.score)+' p. '+s.first+(s.last===s.first?'':'–'+s.last)+'</span></div><div class="heading"><div><h1 lang="fr">'+safe(s.title)+'</h1><p>'+safe(sectionTitle(s))+'</p></div></div><p class="context">'+safe(sectionContext(s))+'</p><div class="meaning"><h2>'+safe(ui.passage)+'</h2><p>'+safe(sectionMeaning(s))+'</p></div>'+musicPanel() +
 '<div class="practice-head"><h2>'+safe(ui.lineStudy)+'</h2><span class="count">'+safe(ui.lineCount(rows.length))+'</span><button id="ipaToggle" class="ghost '+(showIPA?'active-toggle':'')+'" aria-pressed="'+showIPA+'">IPA '+safe(showIPA?ui.shown:ui.hidden)+'</button></div>'+
 '<div id="lines">'+rows.map(practiceRow).join('')+'</div>'+
 '<div class="hint"><strong>'+safe(ui.hint)+'</strong>'+safe(sectionHint(s))+'</div><div class="subhead"><h2>'+safe(ui.vocab)+'</h2><span>'+safe(ui.vocabCount(vocab.length))+'</span></div><div class="vocab-grid">'+vocab.map(vocabCard).join('')+'</div><div class="bottom-nav"><button class="ghost" id="prev" '+(current===0?'disabled':'')+'>'+safe(ui.prev)+'</button><button class="primary" id="next">'+safe(current===sections.length-1?glossaryCopy[lang].title:ui.next)+'</button></div>';
wireMusic();speedHandler();paintPlaying();wireAudioTools();}
const glossaryCopy={
 zh:{title:'完整词汇表',section:'词汇',words:'个词',intro:'汇总所有唱段出现的法语单词，按字母排列。点击朗读复习发音。',search:'搜索法语、中文或国际音标',french:'法语',ipa:'国际音标',meaning:'中文释义',listen:'朗读',none:'没有符合的单词。',back:'返回唱段'},
 en:{title:'Complete vocabulary',section:'Vocabulary',words:'words',intro:'All French words from the chorus passages, sorted alphabetically. Listen to each word to review its pronunciation.',search:'Search French, English or IPA',french:'French',ipa:'IPA',meaning:'English meaning',listen:'Listen',none:'No matching words.',back:'Back to passage'},
 fr:{title:'Vocabulaire complet',section:'Vocabulaire',words:'mots',intro:'Tous les mots français des passages, classés par ordre alphabétique. Écoutez chaque mot pour réviser sa prononciation.',search:'Rechercher un mot, un sens ou l’API',french:'Français',ipa:'API',meaning:'Sens en français',listen:'Écouter',none:'Aucun mot trouvé.',back:'Retour au passage'}
};
const allWords=[...new Set([].concat.apply([],sections.map(s=>lineWords(s.lines))))].filter(k=>dict[k]).sort((a,b)=>a.localeCompare(b,'fr'));
function renderGlossaryRows(){
 const g=glossaryCopy[lang],q=$('glossarySearch').value.trim().toLocaleLowerCase(),list=allWords.filter(k=>!q||[k,dict[k].ipa,wordMeaning(k)].join(' ').toLocaleLowerCase().includes(q));
 $('glossaryCount').textContent=list.length+' / '+allWords.length+' '+g.words;
 $('glossaryRows').innerHTML=list.length?list.map(k=>'<tr><td class="glossary-word" lang="fr">'+safe(k)+'</td><td class="ipa">/'+safe(dict[k].ipa)+'/</td><td>'+safe(wordMeaning(k))+'</td><td><button class="glossary-play" data-play="word-'+safe(k)+'" data-say="'+safe(k)+'" aria-label="'+safe(g.listen+' '+k)+'">▶</button></td></tr>').join(''):'<tr><td colspan="4">'+safe(g.none)+'</td></tr>';
 paintPlaying();
}
function renderGlossary(){
 const g=glossaryCopy[lang];$('jump').value='glossary';
 $('content').innerHTML='<div class="crumb">'+safe(g.section)+'</div><h1 class="glossary-heading">'+safe(g.title)+'</h1><p class="glossary-intro">'+safe(g.intro)+'</p><div class="glossary-tools"><label class="search"><span aria-hidden="true">⌕</span><input id="glossarySearch" type="search" placeholder="'+safe(g.search)+'" aria-label="'+safe(g.search)+'"></label>'+speedControl()+'<span id="glossaryCount" class="glossary-count"></span></div>'+audioTools(false)+'<div class="glossary-wrap"><table class="glossary-table"><thead><tr><th>'+safe(g.french)+'</th><th>'+safe(g.ipa)+'</th><th>'+safe(g.meaning)+'</th><th><span class="sr-only">'+safe(g.listen)+'</span></th></tr></thead><tbody id="glossaryRows"></tbody></table></div><div class="bottom-nav"><button class="ghost" id="backStudy">'+safe(g.back)+'</button></div>';
 $('glossarySearch').value='';$('glossarySearch').oninput=renderGlossaryRows;speedHandler();renderGlossaryRows();wireAudioTools();
}
function openGlossary(){halt();view='glossary';selected=null;render();window.scrollTo(0,0)}
function render(){renderNav();view==='glossary'?renderGlossary():renderStudy()}
function selectSection(i){if(!sections[i])return;halt();current=i;view='study';selected=null;write('current',current);render();window.scrollTo(0,0);}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{if(lang===b.dataset.lang)return;halt();lang=b.dataset.lang;write('lang',lang);$('search').value='';renderShell();render()});
$('search').addEventListener('input',renderNav);
$('jump').onchange=()=>{$('jump').value==='glossary'?openGlossary():selectSection(Number($('jump').value))};
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-section]');if(b)selectSection(Number(b.dataset.section));else if(e.target.closest('#glossaryNav'))openGlossary()});
$('content').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.music!==undefined){playMusic(Number(b.dataset.music));return}
if(b.dataset.play){let txt=b.dataset.play==='all'?wholeScoreText():b.dataset.say;speak(txt,b.dataset.play);return}
if(b.dataset.word){let k=b.dataset.word,line=Number(b.dataset.line);selected=selected&&selected.line===line&&selected.key===k?null:{key:k,line};renderStudy();return}
switch(b.id){case 'ipaToggle':showIPA=!showIPA;write('ipa',showIPA);renderStudy();break;case 'prev':selectSection(current-1);break;case 'next':current===sections.length-1?openGlossary():selectSection(current+1);break;case 'backStudy':halt();view='study';render();window.scrollTo(0,0);break;}});
document.addEventListener('DOMContentLoaded',()=>{
 renderShell();render();
 document.documentElement.classList.add('ready');
 watchVoices();
 enableOffline();
});
