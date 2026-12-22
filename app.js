const $=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('dc-'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('dc-'+k,JSON.stringify(v))}catch{}};
let current=Number(read('current',0));if(!sections[current])current=0;
let showIPA=read('ipa',true),rate=Number(read('rate',0.75)),view='study',selected=null,playing=null,toastTimer,utterance=null,token=0;
let lang=read('lang',null);
if(!languages[lang]){
  let hasExisting=read('current',null)!==null;
  let detected=(navigator.language||'').slice(0,2);
  lang=hasExisting?'zh':languages[detected]?detected:'en';
}
const t=()=>languages[lang];
try{localStorage.removeItem('dc-done');localStorage.removeItem('dc-favorites')}catch{}
const sectionTitle=s=>lang==='zh'?s.zh:lang==='en'?s.en:s.frTitle;
const sectionContext=s=>lang==='zh'?s.context:lang==='en'?s.contextEn:s.contextFr;
const sectionMeaning=s=>lang==='zh'?s.meaning:lang==='en'?s.meaningEn:s.meaningFr;
const sectionHint=s=>lang==='zh'?s.hint:lang==='en'?s.hintEn:s.hintFr;
const lineMeaning=l=>lang==='zh'?l.zh:lang==='en'?l.en:l.frExplanation;
const wordMeaning=k=>dict[k]?.[lang]||t().definition;
const synth=window.speechSynthesis;let voices=[];function loadVoices(){voices=synth?.getVoices()||[];}loadVoices();if(synth)synth.onvoiceschanged=loadVoices;
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4500)}
function halt(){stopWholeSpeech();stopMusic();token++;synth?.cancel();utterance=null;playing=null;paintPlaying()}
function speak(txt,which){if(which==='all'){toggleWholeSpeech();return}if(!synth||!window.SpeechSynthesisUtterance){notify(t().noVoice);return}
if(playing===which){halt();return}halt();const n=++token; const u=new SpeechSynthesisUtterance(txt);u.lang='fr-FR';u.rate=rate;u.pitch=1;loadVoices();let v=voices.find(x=>x.lang.replace('_','-').toLowerCase()==='fr-fr'&&x.localService)||voices.find(x=>x.lang.replace('_','-').toLowerCase()==='fr-fr')||voices.find(x=>x.lang.toLowerCase().startsWith('fr'));if(v)u.voice=v;
utterance=u;playing=which;paintPlaying();u.onend=()=>{if(n===token){utterance=null;playing=null;paintPlaying()}};u.onerror=e=>{if(n===token){playing=null;paintPlaying();if(!['canceled','interrupted'].includes(e.error))notify(t().voiceError)}};synth.speak(u);}
function paintPlaying(){document.querySelectorAll('[data-play]').forEach(b=>{const active=b.dataset.play===playing;b.classList.toggle('is-playing',active);if(b.classList.contains('line-play')){b.textContent=(active?'■ '+musicCopy[lang].stop:'▶ '+musicCopy[lang].speech);b.closest('.lyric-card')?.classList.toggle('playing',active)}else if(b.dataset.play==='all')b.textContent=active?'■ '+t().stopAll:'▶ '+t().playAll;else if(b.dataset.play.startsWith('word-'))b.textContent=active?'■':'▶';else if(b.dataset.play==='selected')b.textContent=active?'■ '+t().stop:'▶ '+t().listen;});paintTransport();}
function renderShell(){
 document.documentElement.lang=lang==='zh'?'zh-CN':lang;document.title='Don Carlos · '+t().brand;
 $('brandSub').textContent=t().brand;$('edition').textContent=t().edition;$('directoryTitle').textContent=t().directory;$('search').placeholder=t().search;$('search').setAttribute('aria-label',t().search);$('nav').setAttribute('aria-label',t().directory);$('jumpLabel').textContent=t().jump;$('footer').textContent=t().footer;
 document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});buildJump();
}
function renderNav(){let q=$('search').value.trim().toLowerCase();let matched=sections.filter(s=>!q||[s.title,sectionTitle(s),sectionContext(s),sectionMeaning(s),s.first,s.last,...s.lines.map(l=>l.fr+' '+lineMeaning(l)),...s.lines.flatMap(l=>words(l.fr).map(w=>wordMeaning(key(w))))].join(' ').toLowerCase().includes(q)||scorePages.some(p=>p>=s.first&&p<=s.last&&String(p)===q));$('nav').innerHTML=matched.length?[1,2,3].map(a=>{let ss=matched.filter(s=>s.act===a);return ss.length?'<div class="act-title">'+safe(t().acts[a])+'</div>'+ss.map(s=>'<button class="nav-item '+(view==='study'&&s.id===current?'active':'')+'" data-section="'+s.id+'" '+(view==='study'&&s.id===current?'aria-current="page"':'')+'><div class="nav-info"><strong lang="fr">'+safe(s.title)+'</strong><small>'+safe(sectionTitle(s))+' · p. '+s.first+(s.last!==s.first?'–'+s.last:'')+'</small></div>'+'</button>').join(''):''}).join(''):'<div class="search-summary">'+safe(t().noResults)+'</div>';$('nav').insertAdjacentHTML('beforeend','<div class="act-title">'+safe(glossaryCopy[lang].section)+'</div><button class="nav-item '+(view==='glossary'?'active':'')+'" id="glossaryNav" '+(view==='glossary'?'aria-current="page"':'')+'><div class="nav-info"><strong>'+safe(glossaryCopy[lang].title)+'</strong><small>'+allWords.length+' '+safe(glossaryCopy[lang].words)+'</small></div></button>');}
function buildJump(){$('jump').innerHTML=[1,2,3].map(a=>'<optgroup label="'+safe(t().acts[a])+'">'+sections.filter(s=>s.act===a).map(s=>'<option value="'+s.id+'">'+safe(sectionTitle(s))+' · '+safe(s.title)+' (p. '+s.first+')</option>').join('')+'</optgroup>').join('')+'<option value="glossary">'+safe(glossaryCopy[lang].title)+'</option>';$('jump').value=view==='glossary'?'glossary':current}
function tokenize(fr,idx){let result='',pos=0;const re=/[\p{L}]+(?:[’'-][\p{L}]+)*/gu;for(let m of fr.matchAll(re)){result+=safe(fr.slice(pos,m.index));const k=key(m[0]);result+='<button class="word '+(selected?.line===idx&&selected?.key===k?'selected':'')+'" data-word="'+safe(k)+'" data-line="'+idx+'" title="'+safe(wordMeaning(k))+'">'+safe(m[0])+'</button>';pos=m.index+m[0].length}return result+safe(fr.slice(pos))}
function wordDetail(k){let d=dict[k];return '<div class="word-detail"><div><strong lang="fr">'+safe(k)+'</strong><p class="ipa">/'+safe(d.ipa)+'/</p><p>'+safe(wordMeaning(k))+'</p></div><div class="word-actions"><button data-play="selected" data-say="'+safe(k)+'">▶ '+safe(t().listen)+'</button></div></div>'}
function vocabCard(k){let d=dict[k];return '<div class="vocab-card"><div class="wordname" lang="fr">'+safe(k)+'</div><div class="ipa">/'+safe(d.ipa)+'/</div><div class="zh">'+safe(wordMeaning(k))+'</div><div class="vocab-actions"><button data-play="word-'+safe(k)+'" data-say="'+safe(k)+'" aria-label="'+safe(t().listen)+' '+safe(k)+'">▶</button></div></div>'}
function speedControl(){return '<label class="speed">'+safe(t().speed)+' <select id="rate"><option value="0.6">0.6× '+safe(t().slow)+'</option><option value="0.75">0.75×</option><option value="1">1× '+safe(t().normal)+'</option></select></label>'}
function speedHandler(){$('rate').value=String(rate);$('rate').onchange=()=>{rate=Number($('rate').value);write('rate',rate);if(playing||wholeSpeech)halt();else paintTransport()}}
function renderStudy(){const s=sections[current],ui=t();const vocab=[...new Set(s.lines.flatMap(l=>words(l.fr).map(key)))];$('jump').value=current;
$('content').innerHTML='<div class="crumb">'+safe(ui.acts[s.act])+'<span>'+safe(ui.score)+' p. '+s.first+(s.last===s.first?'':'–'+s.last)+'</span></div><div class="heading"><div><h1 lang="fr">'+safe(s.title)+'</h1><p>'+safe(sectionTitle(s))+'</p></div></div><p class="context">'+safe(sectionContext(s))+'</p><div class="meaning"><h2>'+safe(ui.passage)+'</h2><p>'+safe(sectionMeaning(s))+'</p></div>'+musicPanel()+'<div class="toolbox"><div class="toolbox-right"><button id="ipaToggle" class="ghost '+(showIPA?'active-toggle':'')+'" aria-pressed="'+showIPA+'">IPA '+safe(showIPA?ui.shown:ui.hidden)+'</button></div></div><p class="audio-note">'+safe(ui.audioNote)+'</p><div class="subhead"><h2>'+safe(ui.lineStudy)+'</h2><span>'+safe(ui.lineCount(s.lines.length))+'</span></div><div id="lines">'+s.lines.map((l,i)=>'<article class="lyric-card"><div class="line-top"><p class="french" lang="fr">'+tokenize(l.fr,i)+'</p></div>'+lineMusicButtons(i,l)+(showIPA?'<div class="ipa">/'+safe(l.ipa)+'/</div>':'')+'<p class="translation">'+safe(lineMeaning(l))+'</p>'+(selected?.line===i?wordDetail(selected.key):'')+'</article>').join('')+'</div><div class="hint"><strong>'+safe(ui.hint)+'</strong>'+safe(sectionHint(s))+'</div><div class="subhead"><h2>'+safe(ui.vocab)+'</h2><span>'+safe(ui.vocabCount(vocab.length))+'</span></div><div class="vocab-grid">'+vocab.map(vocabCard).join('')+'</div><div class="bottom-nav"><button class="ghost" id="prev" '+(current===0?'disabled':'')+'>'+safe(ui.prev)+'</button><button class="primary" id="next">'+safe(current===sections.length-1?glossaryCopy[lang].title:ui.next)+'</button></div>';
wireMusic();speedHandler();paintPlaying();}
const glossaryCopy={
 zh:{title:'完整词汇表',section:'词汇',words:'个词',intro:'汇总所有唱段出现的法语单词，按字母排列。点击朗读复习发音。',search:'搜索法语、中文或国际音标',french:'法语',ipa:'国际音标',meaning:'中文释义',listen:'朗读',none:'没有符合的单词。',back:'返回唱段'},
 en:{title:'Complete vocabulary',section:'Vocabulary',words:'words',intro:'All French words from the chorus passages, sorted alphabetically. Listen to each word to review its pronunciation.',search:'Search French, English or IPA',french:'French',ipa:'IPA',meaning:'English meaning',listen:'Listen',none:'No matching words.',back:'Back to passage'},
 fr:{title:'Vocabulaire complet',section:'Vocabulaire',words:'mots',intro:'Tous les mots français des passages, classés par ordre alphabétique. Écoutez chaque mot pour réviser sa prononciation.',search:'Rechercher un mot, un sens ou l’API',french:'Français',ipa:'API',meaning:'Sens en français',listen:'Écouter',none:'Aucun mot trouvé.',back:'Retour au passage'}
};
const allWords=[...new Set(sections.flatMap(s=>s.lines.flatMap(l=>words(l.fr).map(key))))].filter(k=>dict[k]).sort((a,b)=>a.localeCompare(b,'fr'));
function renderGlossaryRows(){
 const g=glossaryCopy[lang],q=$('glossarySearch').value.trim().toLocaleLowerCase(),list=allWords.filter(k=>!q||[k,dict[k].ipa,wordMeaning(k)].join(' ').toLocaleLowerCase().includes(q));
 $('glossaryCount').textContent=list.length+' / '+allWords.length+' '+g.words;
 $('glossaryRows').innerHTML=list.length?list.map(k=>'<tr><td class="glossary-word" lang="fr">'+safe(k)+'</td><td class="ipa">/'+safe(dict[k].ipa)+'/</td><td>'+safe(wordMeaning(k))+'</td><td><button class="glossary-play" data-play="word-'+safe(k)+'" data-say="'+safe(k)+'" aria-label="'+safe(g.listen+' '+k)+'">▶</button></td></tr>').join(''):'<tr><td colspan="4">'+safe(g.none)+'</td></tr>';
 paintPlaying();
}
function renderGlossary(){
 const g=glossaryCopy[lang];$('jump').value='glossary';
 $('content').innerHTML='<div class="crumb">'+safe(g.section)+'</div><h1 class="glossary-heading">'+safe(g.title)+'</h1><p class="glossary-intro">'+safe(g.intro)+'</p><div class="glossary-tools"><label class="search"><span aria-hidden="true">⌕</span><input id="glossarySearch" type="search" placeholder="'+safe(g.search)+'" aria-label="'+safe(g.search)+'"></label>'+speedControl()+'<span id="glossaryCount" class="glossary-count"></span></div><div class="glossary-wrap"><table class="glossary-table"><thead><tr><th>'+safe(g.french)+'</th><th>'+safe(g.ipa)+'</th><th>'+safe(g.meaning)+'</th><th><span class="sr-only">'+safe(g.listen)+'</span></th></tr></thead><tbody id="glossaryRows"></tbody></table></div><div class="bottom-nav"><button class="ghost" id="backStudy">'+safe(g.back)+'</button></div>';
 $('glossarySearch').value='';$('glossarySearch').oninput=renderGlossaryRows;speedHandler();renderGlossaryRows();
}
function openGlossary(){halt();view='glossary';selected=null;render();window.scrollTo({top:0,behavior:'instant'})}
function render(){renderNav();view==='glossary'?renderGlossary():renderStudy()}
function selectSection(i){if(!sections[i])return;halt();current=i;view='study';selected=null;write('current',current);render();window.scrollTo({top:0,behavior:'instant'});}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{if(lang===b.dataset.lang)return;halt();lang=b.dataset.lang;write('lang',lang);$('search').value='';renderShell();render()});
$('search').addEventListener('input',renderNav);
$('jump').onchange=()=>{$('jump').value==='glossary'?openGlossary():selectSection(Number($('jump').value))};
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-section]');if(b)selectSection(Number(b.dataset.section));else if(e.target.closest('#glossaryNav'))openGlossary()});
$('content').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.music!==undefined){playMusic(Number(b.dataset.music));return}
if(b.dataset.play){let txt=b.dataset.play==='all'?wholeScoreText():b.dataset.say;speak(txt,b.dataset.play);return}
if(b.dataset.word){let k=b.dataset.word,line=Number(b.dataset.line);selected=selected?.line===line&&selected?.key===k?null:{key:k,line};renderStudy();return}
switch(b.id){case 'ipaToggle':showIPA=!showIPA;write('ipa',showIPA);renderStudy();break;case 'prev':selectSection(current-1);break;case 'next':current===sections.length-1?openGlossary():selectSection(current+1);break;case 'backStudy':halt();view='study';render();window.scrollTo({top:0,behavior:'instant'});break;}});
document.addEventListener("DOMContentLoaded",()=>{renderShell();render()});
