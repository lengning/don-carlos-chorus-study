// Piano playback follows manually transcribed practice phrases, in original pitch.
// The complete score is not included. Practice tempo is independent of spoken speed.
const musicCopy={
zh:{title:'整段练习',part:'演唱声部',one:'Soprano I',two:'Soprano II',tempo:'钢琴速度',speech:'朗读',piano:'钢琴',stop:'停止',whole:'钢琴 · 整段',available:(n,m)=>'钢琴 · 已录入 '+n+'/'+m+' 句',repeat:'循环钢琴',missing:'旋律待录入',partial:'入句节选',coverage:(n,m)=>'已补齐 '+n+'/'+m+' 句。未补齐的乐句清楚标注，不以猜测音符代替。',description:'钢琴示范按原谱逐句录入（重复句作学习性合并），并以练习速度播放独立声部；手工录入初稿，请以原谱为准。',error:'钢琴音频无法播放，请再试一次。',loading:'正在加载…'},
en:{title:'Passage rehearsal',part:'Voice part',one:'Soprano I',two:'Soprano II',tempo:'Piano speed',speech:'Speech',piano:'Piano',stop:'Stop',whole:'Piano · whole passage',available:(n,m)=>'Piano · '+n+'/'+m+' lines available',repeat:'Loop piano',missing:'Notes pending',partial:'Entrance excerpt',coverage:(n,m)=>n+'/'+m+' lines complete. Missing or incomplete phrases are marked; no guessed melodies are substituted.',description:'Draft individual parts transcribed from the score at a practice tempo. Repeated lyrics may be condensed; consult your score for exact performance details.',error:'Piano playback failed. Please try again.',loading:'Loading…'},
fr:{title:'Répétition du passage',part:'Pupitre',one:'Soprano I',two:'Soprano II',tempo:'Vitesse du piano',speech:'Parlé',piano:'Piano',stop:'Arrêter',whole:'Piano · passage entier',available:(n,m)=>'Piano · '+n+'/'+m+' vers disponibles',repeat:'Piano en boucle',missing:'Notes à transcrire',partial:'Extrait initial',coverage:(n,m)=>n+'/'+m+' vers complets. Les extraits incomplets ou manquants sont signalés.',description:'Transcription provisoire des pupitres, au tempo de travail. Les répétitions peuvent être condensées ; consultez votre partition.',error:'Lecture impossible. Réessayez.',loading:'Chargement…'}
};
const scoreCopy={
 zh:{full:'钢琴 · 原谱顺序',excerpts:'钢琴 · 已有节选',scoreLyrics:'跟唱提示 · 按钢琴音节高亮',available:'已录入的原谱重复、延音和休止均保留。独唱间奏略去；速度为练习速度。',pending:'此唱段尚未完成原谱重复顺序与音节复核；现有钢琴仅为节选，不是完整唱段。',allLines:'所有歌词行均已录入钢琴；原谱中较复杂的重复和分部仍需进一步校对。',partialLine:'已有钢琴 · 重复待复核',repeat:n=>'第 '+n+' 次',noCue:'本句的音节时间尚未校对。'},
 en:{full:'Piano · score order',excerpts:'Piano · available excerpts',scoreLyrics:'Sing along · syllables follow the piano',available:'Written repetitions, ties and rests are retained in the transcribed chorus phrases. Solo-only interludes are omitted; tempo is for practice.',pending:'Score-order repetitions and syllable timing are not yet fully checked for this passage. Existing piano audio is excerpts only.',allLines:'All lyric lines have piano rehearsal audio; complex repetitions and divisi are still provisional.',partialLine:'Piano available · repeats pending',repeat:n=>'Occurrence '+n,noCue:'Syllable timing is not yet checked for this line.'},
 fr:{full:'Piano · ordre de la partition',excerpts:'Piano · extraits disponibles',scoreLyrics:'Chanter avec le piano · syllabes synchronisées',available:'Les répétitions, liaisons de durée et silences transcrits sont conservés. Les intermèdes solistes sont omis ; tempo de travail.',pending:'Les répétitions et le minutage des syllabes de ce passage restent à vérifier. Le piano ne joue que les extraits disponibles.',allLines:'Tous les vers ont un extrait au piano ; les reprises complexes et les divisi restent à vérifier.',partialLine:'Piano disponible · reprises à vérifier',repeat:n=>'Occurrence '+n,noCue:'Minutage des syllabes à vérifier.'}
};
function scoreVersion(section=current){return scoreRehearsal[section]||null}
function parsePart(part){
 let cue=-1;
 return part.trim().split(/\s+/).map(x=>{const [event,syllable]=x.split('~');const word=syllable?.replace(/_/g,' ');const [pitch,d]=event.split(':');if(word)cue++;return {pitch,duration:beats(d),word,cue:pitch==='r'?-1:cue}});
}
function phrasesFor(section,id){
 let score=scoreVersion(section);
 if(score)return score.rows.map((r,index)=>({...r,index})).filter(r=>r.parts[selectedVoice(section)]&&(id===-1||r.line===id));
 return musicLines[section].map((r,i)=>r?{...r,line:i,index:i}:null).filter(r=>r&&(id===-1||r.line===id));
}
function lineScoreText(section,id){
 const phrases=phrasesFor(section,id);
 if(!scoreVersion(section)||!phrases.length)return sections[section].lines[id].fr;
 return phrases.map(r=>parsePart(r.parts[selectedVoice(section)]).filter(n=>n.word).map(n=>n.word).join(' ').replace(/- +/g,'')).join(', ');
}
function wholeScoreText(){
 const score=scoreVersion();
 if(!score?.complete)return sections[current].lines.map(l=>l.fr).join(' ');
 return phrasesFor(current,-1).map(r=>parsePart(r.parts[selectedVoice()]).filter(n=>n.word).map(n=>n.word).join(' ').replace(/- +/g,'')).join(', ');
}
function karaokeLine(i){
 const copy=scoreCopy[lang],score=scoreVersion();if(!score)return '';
 const rows=phrasesFor(current,i);
 if(!rows.length)return '';
 return '<div class="score-karaoke"><div class="score-karaoke-heading">'+safe(copy.scoreLyrics)+'</div>'+rows.map((r,j)=>{
  const tokens=parsePart(r.parts[selectedVoice()]).filter(n=>n.word);
  if(!tokens.length)return '';
  return '<div class="score-phrase" data-phrase="'+r.index+'">'+(rows.length>1?'<span class="phrase-occurrence">'+safe(copy.repeat(j+1))+' · </span>':'')+'<span class="phrase-words">'+tokens.map(n=>'<span class="score-syllable" data-lyric-phrase="'+r.index+'" data-lyric-cue="'+n.cue+'">'+safe(n.word)+'</span>').join(' ')+'</span></div>';
 }).join('')+'</div>';
}
let musicVoice=Number(read('music-voice',0));if(![0,1,2,3,4,5,6,7].includes(musicVoice))musicVoice=0;
const mixedChorus=new Set([5,6,7,8,9,10,11,12,13,14,15,16,17,18]);
const maleCopy={
 zh:{pending:'男声谱尚待逐音复核。',t:'Tenor · 男高音',b:'Bass · 男低音',unavailable:'待录入'},
 en:{pending:'Male parts for this passage are still awaiting score verification.',t:'Tenor',b:'Bass',unavailable:'Pending'},
 fr:{pending:'Les voix masculines restent à vérifier sur la partition.',t:'Ténor',b:'Basse',unavailable:'À transcrire'}
};
function voiceOptions(section=current){return scoreVersion(section)?.voices||[0,1]}
function selectedVoice(section=current){const options=voiceOptions(section);if(options.includes(musicVoice))return musicVoice;if([3,6].includes(musicVoice)&&options.includes(2))return 2;if(musicVoice===5&&options.includes(4))return 4;return 0}
function voiceLabel(v,section=current){const opts=voiceOptions(section),m=musicCopy[lang],male=maleCopy[lang];const n=opts.includes(6)?3:2;
 if(v===0)return m.one;if(v===1)return m.two;if(v===7)return 'Soprano III';
 if(v===2)return male.t+(opts.includes(3)?' I':'');
 if(v===3)return male.t+(n===3?' III':' II');
 if(v===6)return male.t+' II';
 if(v===4)return male.b+(opts.includes(5)?' I':'');
 if(v===5)return male.b+' II';
 return '';
}
function voiceSelect(){const opts=voiceOptions(),v=selectedVoice(),copy=maleCopy[lang];let h=opts.map(i=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+safe(voiceLabel(i))+'</option>').join('');if(mixedChorus.has(current)&&!opts.includes(2))h+='<option disabled>'+safe(copy.t+' · '+copy.unavailable)+'</option><option disabled>'+safe(copy.b+' · '+copy.unavailable)+'</option>';return h}

let musicRate=Number(read('music-rate',.75));if(![.6,.75,1].includes(musicRate))musicRate=.75;
let musicLoop=Boolean(read('music-loop',false));
let activeMusic=null,ctx=null,bufferPromise=null,sources=[],musicTimer=null;
const anchors=[{midi:60,name:'C4'},{midi:67,name:'G4'},{midi:74,name:'D5'},{midi:81,name:'A5'}];
function coverage(){const rows=phrasesFor(current,-1),total=sections[current].lines.length;return {available:new Set(rows.map(r=>r.line)).size,total}}
function wholeLabel(){const c=scoreCopy[lang],n=coverage();return scoreVersion()?.complete?c.full:n.available===n.total?musicCopy[lang].available(n.available,n.total):c.excerpts}
function musicPanel(){
 const m=musicCopy[lang],c=coverage(),review=scoreVersion(),copy=scoreCopy[lang];
 return '<section class="music-panel" aria-label="'+safe(m.title)+'"><div class="music-heading"><h2>'+safe(m.title)+'</h2><label class="music-loop"><input id="musicLoop" type="checkbox" '+(musicLoop?'checked':'')+'> '+safe(m.repeat)+'</label></div><div class="passage-actions"><button class="primary" data-play="all">▶ '+safe(t().playAll)+'</button><button class="music-play" data-music="-1" '+(!c.available?'disabled':'')+'>♫ '+safe(wholeLabel())+'</button></div><div class="music-controls">'+speedControl()+'<label>'+safe(m.part)+' <select id="musicVoice">'+voiceSelect()+'</select></label><label>'+safe(m.tempo)+' <select id="musicRate">'+[.6,.75,1].map(r=>'<option value="'+r+'" '+(musicRate===r?'selected':'')+'>'+r+'×</option>').join('')+'</select></label></div><p class="'+(review?.complete?'music-note':'music-coverage')+'">'+safe(review?.complete?copy.available:c.available===c.total?copy.allLines:copy.pending)+'</p>'+(mixedChorus.has(current)&&!voiceOptions().includes(2)?'<p class="music-coverage">'+safe(maleCopy[lang].pending)+'</p>':'')+'</section>';
}
function lineMusicButtons(i,l){
 const m=musicCopy[lang],copy=scoreCopy[lang],rows=phrasesFor(current,i),review=scoreVersion(),status=!rows.length?m.missing:review?.complete?'':copy.partialLine;
 return '<div class="line-actions"><button class="line-play" data-play="line-'+i+'" data-say="'+safe(lineScoreText(current,i))+'" aria-label="'+safe(t().listenLine(i+1))+'">▶ '+safe(m.speech)+'</button><button class="line-piano" data-music="'+i+'" '+(!rows.length?'disabled':'')+' aria-label="'+safe(m.piano+' '+(i+1))+'" title="'+safe(status||m.piano)+'">♫ '+safe(m.piano)+'</button>'+(status?'<small class="line-status">'+safe(status)+'</small>':'')+'</div>'+karaokeLine(i);
}
function paintMusic(){
 const m=musicCopy[lang],key=activeMusic?.section===current?activeMusic:null;
 document.querySelectorAll('[data-music]').forEach(btn=>{
  const id=Number(btn.dataset.music),active=key?.id===id;
  btn.classList.toggle('is-playing',active);
  btn.textContent=active?(key.loading?m.loading:'■ '+m.stop):'♫ '+(id===-1?wholeLabel():m.piano);
  btn.setAttribute('aria-pressed',String(active));
  if(id>=0)btn.closest('.lyric-card')?.classList.toggle('piano-playing',key?.line===id||(active&&key.loading));
 });
 document.querySelectorAll('[data-phrase]').forEach(el=>el.classList.toggle('phrase-playing',key?.phrase===Number(el.dataset.phrase)));
 document.querySelectorAll('[data-lyric-cue]').forEach(el=>{
   const active=key?.phrase===Number(el.dataset.lyricPhrase)&&key?.cue===Number(el.dataset.lyricCue);
   el.classList.toggle('syllable-playing',active);
   if(active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
 });
}
function stopMusic(){
 activeMusic=null;clearTimeout(musicTimer);
 for(const s of sources)try{s.stop()}catch{}
 sources=[];paintMusic();
}
function midi(note){const m=note.match(/^([A-G])(#{0,2}|b{1,2})(\d)$/);if(!m)throw new Error('Invalid note '+note);return (Number(m[3])+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+({'#':1,'##':2,b:-1,bb:-2,'':0}[m[2]])}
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
 let when=ctx.currentTime+.075;
 const spans=[];sources=[];
 const chosen=phrasesFor(key.section,key.id),review=scoreVersion(key.section);
 for(const phrase of chosen){
  let phraseBeat=0;
  for(const item of parsePart(phrase.parts[key.voice])){
   const bpm=(phrase.tempoChanges||[]).filter(c=>c.beat<=phraseBeat+1e-8).at(-1)?.bpm||phrase.bpm;
   const len=item.duration*60/bpm/key.speed,start=when;phraseBeat+=item.duration;
   if(item.pitch!=='r')noteOn(samples,item.pitch,when,len);
   when+=len;
   spans.push({line:phrase.line,phrase:phrase.index,cue:item.cue,start,end:when});
  }
  // Real score timing includes encoded rests; old review clips still need a short separator.
  if(!review&&key.id===-1)when+=.32;
 }
 key.loading=false;paintMusic();
 const tick=()=>{
  if(activeMusic!==key)return;let now=ctx.currentTime;
  const span=spans.find(s=>now>=s.start&&now<s.end);
  key.line=span?.line;key.phrase=span?.phrase;key.cue=span?.cue;
  paintMusic();if(now>=when+.1){if(musicLoop)schedule(key,samples);else stopMusic()}else musicTimer=setTimeout(tick,35);
 };
 tick();
}
async function playMusic(i){
 if(!phrasesFor(current,i).length)return;
 if(activeMusic?.section===current&&activeMusic?.id===i){stopMusic();return}
 halt();
 const key={section:current,id:i,voice:selectedVoice(),speed:musicRate,loading:true};activeMusic=key;paintMusic();
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio unavailable');
  if(!ctx)ctx=new Audio();await ctx.resume();const samples=await loadSamples();
  if(activeMusic===key)schedule(key,samples);
 }catch(e){if(activeMusic===key){stopMusic();notify(musicCopy[lang].error)}}
}
function wireMusic(){
 $('musicVoice').onchange=()=>{stopMusic();musicVoice=Number($('musicVoice').value);write('music-voice',musicVoice);renderStudy()};
 $('musicRate').onchange=()=>{stopMusic();musicRate=Number($('musicRate').value);write('music-rate',musicRate)};
 $('musicLoop').onchange=()=>{musicLoop=$('musicLoop').checked;write('music-loop',musicLoop)};
 paintMusic();
}
