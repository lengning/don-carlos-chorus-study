// Piano playback follows manually transcribed practice phrases, in original pitch.
// The complete score is not included. Practice tempo is independent of spoken speed.
const musicCopy={
zh:{title:'整段练习',part:'演唱声部',one:'Soprano I',two:'Soprano II',tempo:'钢琴速度',speech:'朗读',piano:'钢琴',stop:'停止',whole:'钢琴 · 整段',available:(n,m)=>'钢琴 · 已录入 '+n+'/'+m+' 句',repeat:'循环钢琴',missing:'旋律待录入',partial:'入句节选',coverage:(n,m)=>'已补齐 '+n+'/'+m+' 句。未补齐的乐句清楚标注，不以猜测音符代替。',description:'钢琴示范按原谱逐句录入（重复句作学习性合并），并以练习速度播放独立声部；手工录入初稿，请以原谱为准。',error:'钢琴音频无法播放，请再试一次。',loading:'正在加载…'},
en:{title:'Passage rehearsal',part:'Voice part',one:'Soprano I',two:'Soprano II',tempo:'Piano speed',speech:'Speech',piano:'Piano',stop:'Stop',whole:'Piano · whole passage',available:(n,m)=>'Piano · '+n+'/'+m+' lines available',repeat:'Loop piano',missing:'Notes pending',partial:'Entrance excerpt',coverage:(n,m)=>n+'/'+m+' lines complete. Missing or incomplete phrases are marked; no guessed melodies are substituted.',description:'Draft individual parts transcribed from the score at a practice tempo. Repeated lyrics may be condensed; consult your score for exact performance details.',error:'Piano playback failed. Please try again.',loading:'Loading…'},
fr:{title:'Répétition du passage',part:'Pupitre',one:'Soprano I',two:'Soprano II',tempo:'Vitesse du piano',speech:'Parlé',piano:'Piano',stop:'Arrêter',whole:'Piano · passage entier',available:(n,m)=>'Piano · '+n+'/'+m+' vers disponibles',repeat:'Piano en boucle',missing:'Notes à transcrire',partial:'Extrait initial',coverage:(n,m)=>n+'/'+m+' vers complets. Les extraits incomplets ou manquants sont signalés.',description:'Transcription provisoire des pupitres, au tempo de travail. Les répétitions peuvent être condensées ; consultez votre partition.',error:'Lecture impossible. Réessayez.',loading:'Chargement…'}
};
const scoreCopy={
 zh:{full:'钢琴 · 原谱顺序',excerpts:'钢琴 · 已有节选',available:'已录入的原谱重复、延音和休止均保留。独唱间奏略去；速度为练习速度。',pending:'此唱段尚未完成原谱重复顺序与音节复核；现有钢琴仅为节选，不是完整唱段。',allLines:'每句都有钢琴练习。略过部分间奏和休止，复杂的重复和分声部仍待核对。',partialLine:'已有钢琴 · 重复待复核',repeat:n=>'第 '+n+' 次',noCue:'本句的音节时间尚未校对。'},
 en:{full:'Piano · score order',excerpts:'Piano · available excerpts',available:'Written repetitions, ties and rests are retained in the transcribed chorus phrases. Solo-only interludes are omitted; tempo is for practice.',pending:'Score-order repetitions and syllable timing are not yet fully checked for this passage. Existing piano audio is excerpts only.',allLines:'All lines have piano excerpts. Some interludes and rests are omitted. Complex repeats and divisi remain provisional.',partialLine:'Piano available · repeats pending',repeat:n=>'Occurrence '+n,noCue:'Syllable timing is not yet checked for this line.'},
 fr:{full:'Piano · ordre de la partition',excerpts:'Piano · extraits disponibles',available:'Les répétitions, liaisons de durée et silences transcrits sont conservés. Les intermèdes solistes sont omis ; tempo de travail.',pending:'Les répétitions et le minutage des syllabes de ce passage restent à vérifier. Le piano ne joue que les extraits disponibles.',allLines:'Chaque vers a un extrait au piano. Certains intermèdes et silences sont omis. Les reprises complexes et les divisi restent à vérifier.',partialLine:'Piano disponible · reprises à vérifier',repeat:n=>'Occurrence '+n,noCue:'Minutage des syllabes à vérifier.'}
};
function scoreVersion(section=current){return scoreRehearsal[section]||null}
function parsePart(part){
 let cue=-1;
 return part.trim().split(/\s+/).map(x=>{const [event,syllable]=x.split('~');const word=syllable&&syllable.replace(/_/g,' ');const [pitch,d]=event.split(':');if(word)cue++;return {pitch,duration:beats(d),word,cue:pitch==='r'?-1:cue}});
}
function phrasesFor(section,id,voice=selectedVoice(section)){
 let score=scoreVersion(section);
 if(score)return score.rows.map((r,index)=>Object.assign({},r,{index})).filter(r=>r.parts[voice]&&(id===-1||r.line===id));
 return musicLines[section].map((r,i)=>r?Object.assign({},r,{line:i,index:i}):null).filter(r=>r&&r.parts[voice]&&(id===-1||r.line===id));
}
// Keep a stable translation ID across voices and use the selected part’s
// actual entries for line study, including staggered and divided phrases.
const partLyrics={
 10:{
  2:{2:null,3:null},
  4:{
   2:{fr:'Traînant sa chaîne,',ipa:'tʁɛnɑ̃ sa ʃɛn',zh:'拖着锁链，',en:'Dragging their chains,',frExplanation:'Traînant ses chaînes,'},
   3:{fr:'À la mort condamné !',ipa:'a la mɔʁ kɔ̃dane',zh:'被判处死刑！',en:'Condemned to death!',frExplanation:'Condamné à mourir !'}
  }
 },
 14:{0:{
  0:{fr:'Ce jour, ah !',ipa:'sə ʒuʁ a',zh:'这一天，啊！',en:'This day, ah!',frExplanation:'Ce jour, ah !'},
  2:{fr:'Le vœu, ah !',ipa:'lə vø a',zh:'这心愿，啊！',en:'The wish, ah!',frExplanation:'Le souhait, ah !'}
 }}
};
function partLine(section,id,voice=selectedVoice(section)){
 const change=partLyrics[section]&&partLyrics[section][voice];
 return change&&Object.prototype.hasOwnProperty.call(change,id)?change[id]:sections[section].lines[id];
}
function studyLines(section=current,voice=selectedVoice(section)){
 const sounding=new Set(phrasesFor(section,-1,voice).map(r=>r.line));
 return sections[section].lines.map((_,id)=>({id,line:partLine(section,id,voice)})).filter(r=>r.line&&sounding.has(r.id));
}
function sungText(rows,voice){
 // Read bru-ir (p. 34) as bruire. The phrase Honneur au Roi (p. 140) crosses a row boundary.
 return rows.map(r=>parsePart(r.parts[voice]).filter(n=>n.word).map(n=>n.word).join(' ').replace(/\bbru- ir\b/gi,'bruire').replace(/- +/g,'')).join(', ').replace(/\bau, Roi\b/g,'au Roi');
}
function lineScoreText(section,id){
 const line=partLine(section,id);
 if(!line)return '';
 const phrases=phrasesFor(section,id);
 if(!scoreVersion(section))return line.fr;
 if(!phrases.length)return '';
 return sungText(phrases,selectedVoice(section));
}
const speechTextCache=new Map();
function wholeScoreText(){
 const k=current+'|'+selectedVoice();
 if(!speechTextCache.has(k))speechTextCache.set(k,buildSpeechText());
 return speechTextCache.get(k);
}
function buildSpeechText(){
 const score=scoreVersion();
 if(!score||!(score.complete||score.speechInOrder))return studyLines().map(r=>r.line.fr).join(' ');
 return sungText(phrasesFor(current,-1),selectedVoice());
}
// Some sung phrases repeat or omit words from the source line. Keep the
// printed line's spelling for punctuation-only differences and hyphenation.
const practiceSpelling=s=>s.toLowerCase().replace(/[^a-zà-öø-ÿœ]/g,'');
const practiceVariants=new Map([
 ["Jamais, jamais amour plus mérité, jamais, jamais, non !","ʒamɛ ʒamɛ amuʁ ply meʁite ʒamɛ ʒamɛ nɔ̃","从未，从未有人更值得这份爱，从未，从未，绝无！","Never, never was love more deserved, never, never, no!","Jamais, jamais un amour ne fut plus mérité, jamais, jamais, non !"],
 ["Jamais, jamais amour, jamais amour plus mérité !","ʒamɛ ʒamɛ amuʁ ʒamɛ amuʁ ply meʁite","从未，从未有过这样的爱，从未有人更值得这份爱！","Never, never was love, never was love more deserved!","Jamais, jamais un amour, jamais un amour ne fut plus mérité !"],
 ["Il vivra, il vivra dans l’éternité !","il vivʁa il vivʁa dɑ̃ leteʁnite","他将永存，他将永远流传！","He will live, he will live for all eternity!","Il vivra, il vivra pour toujours !"],
 ["Il vivra, vivra dans l’éternité !","il vivʁa vivʁa dɑ̃ leteʁnite","他将流传，永远流传！","He will live, live for all eternity!","Il vivra, vivra pour toujours !"],
 ["Son nom vivra, vivra dans l’éternité !","sɔ̃ nɔ̃ vivʁa vivʁa dɑ̃ leteʁnite","他的名字将流传，永远流传！","His name will live, live for all eternity!","Son nom vivra, vivra à jamais !"],
 ["Vivra dans l’éternité !","vivʁa dɑ̃ leteʁnite","将永远流传！","Will live for all eternity!","Vivra à jamais !"],
 ["Ah ! Sire, pitié !","a siʁ pitje","啊！陛下，开恩吧！","Ah! Sire, have mercy!","Ah ! Majesté, ayez pitié !"],
 ["Pitié !","pitje","开恩吧！","Mercy!","Ayez pitié !"],
 ["Ah ! Sire, prenez pitié d’un peuple infortuné,","a siʁ pʁəne pitje dœ̃ pœpl ɛ̃fɔʁtyne","啊！陛下，请怜悯这个不幸的民族，","Ah! Sire, have pity on an unfortunate people,","Ah ! Majesté, ayez compassion de ce peuple malheureux,"],
 ["D’un peuple infortuné,","dœ̃ pœpl ɛ̃fɔʁtyne","怜悯这个不幸的民族，","On an unfortunate people,","De ce peuple malheureux,"],
 ["Prenez pitié d’un peuple infortuné,","pʁəne pitje dœ̃ pœpl ɛ̃fɔʁtyne","请怜悯这个不幸的民族，","Have pity on an unfortunate people,","Ayez compassion de ce peuple malheureux,"],
 ["Qui va, sanglant, traînant, traînant sa chaîne,","ki va sɑ̃ɡlɑ̃ tʁɛnɑ̃ tʁɛnɑ̃ sa ʃɛn","他们浑身是血，拖着，拖着锁链前行，","Who goes on bleeding, dragging, dragging its chain,","Qui avance en sang, traînant, traînant ses chaînes,"],
 ["Qui va, sanglant, traînant sa chaîne,","ki va sɑ̃ɡlɑ̃ tʁɛnɑ̃ sa ʃɛn","他们浑身是血，拖着锁链前行，","Who goes on bleeding, dragging its chain,","Qui avance en sang, traînant ses chaînes,"],
 ["Pitié, ah ! pitié, pitié !","pitje a pitje pitje","开恩吧，啊！开恩，开恩吧！","Mercy, ah! Mercy, mercy!","Ayez pitié, ah ! Pitié, pitié !"],
 ['Et l’éclat…','e lekla','还有那耀眼的光芒……','And the glare…','Et la lumière éclatante…'],
 ['Et l’éclat de ce ciel…','e lekla də sə sjɛl','还有这天空的耀眼光芒……','And the glare of this sky…','Et la lumière éclatante de ce ciel…'],
 ['Parmi l’ombre…','paʁmi lɔ̃bʁ','在树荫中……','Amid the shade…','À l’ombre…'],
 ['Parmi l’ombre et les fleurs !','paʁmi lɔ̃bʁ e le flœʁ','在树荫和花丛间！','Amid the shade and flowers!','À l’ombre, au milieu des fleurs !'],
 ['Ah ! C’est son innocence,','a sɛ sɔ̃ ninɔsɑ̃s','啊！正是她的清白，','Ah! It is her innocence,','Ah ! C’est sa pureté,'],
 ['Son innocence,','sɔ̃ ninɔsɑ̃s','她的清白，','Her innocence,','Sa pureté,'],
 ['Qui brille dans ses yeux.','ki bʁij dɑ̃ se zjø','在她眼中闪耀。','That shines in her eyes.','Qui se voit dans son regard.'],
 ['Qui brille dans ses yeux, dans ses yeux, dans ses yeux !','ki bʁij dɑ̃ se zjø dɑ̃ se zjø dɑ̃ se zjø','在她眼中闪耀，在她眼中，在她眼中！','That shines in her eyes, in her eyes, in her eyes!','Qui se voit dans son regard, dans ses yeux, dans ses yeux !'],
 ['Le vœu, le vœu du monde à lui s’adresse,','lə vø lə vø dy mɔ̃d a lɥi sadʁɛs','心愿，世人的心愿都向他诉说，','The wish, the wish of all the world is addressed to him,','Le souhait, le souhait du monde entier lui est adressé,'],
 ['Notre amour partout l’accompagne, l’accompagne,','nɔtʁ amuʁ paʁtu lakɔ̃paɲ lakɔ̃paɲ','我们的爱处处伴随他，伴随他，','Our love goes with him everywhere, goes with him,','Notre amour le suit partout, le suit,'],
 ['Notre amour partout, partout l’accompagne,','nɔtʁ amuʁ paʁtu paʁtu lakɔ̃paɲ','我们的爱处处，处处伴随他，','Our love goes with him everywhere, everywhere,','Notre amour le suit partout, partout,'],
 ['Jamais amour plus mérité, jamais, jamais !','ʒamɛ amuʁ ply meʁite ʒamɛ ʒamɛ','从未有人更值得这份爱，从未，从未！','Never was love more deserved, never, never!','Jamais un amour ne fut plus mérité, jamais, jamais !'],
 ['Jamais amour plus mérité, jamais, jamais, non !','ʒamɛ amuʁ ply meʁite ʒamɛ ʒamɛ nɔ̃','从未有人更值得这份爱，从未，从未，绝无！','Never was love more deserved, never, never, no!','Jamais un amour ne fut plus mérité, jamais, jamais, non !'],
 ['Honneur !','ɔnœʁ','荣耀！','Honour!','Gloire !'],
 ['Honneur au Roi ! Honneur au Roi !','ɔnœʁ o ʁwa ɔnœʁ o ʁwa','荣耀归于国王！荣耀归于国王！','Honour to the King! Honour to the King!','Gloire au Roi ! Gloire au Roi !'],
 ['Honneur au Roi ! Honneur au Roi ! Honneur au Roi ! Honneur au Roi !','ɔnœʁ o ʁwa ɔnœʁ o ʁwa ɔnœʁ o ʁwa ɔnœʁ o ʁwa','荣耀归于国王！荣耀归于国王！荣耀归于国王！荣耀归于国王！','Honour to the King! Honour to the King! Honour to the King! Honour to the King!','Gloire au Roi ! Gloire au Roi ! Gloire au Roi ! Gloire au Roi !'],
 ['Honneur, honneur, honneur au Roi ! Honneur au Roi ! Honneur au Roi ! Honneur, honneur au Roi ! Honneur !','ɔnœʁ ɔnœʁ ɔnœʁ o ʁwa ɔnœʁ o ʁwa ɔnœʁ o ʁwa ɔnœʁ ɔnœʁ o ʁwa ɔnœʁ','荣耀，荣耀，荣耀归于国王！荣耀归于国王！荣耀归于国王！荣耀，荣耀归于国王！荣耀！','Honour, honour, honour to the King! Honour to the King! Honour to the King! Honour, honour to the King! Honour!','Gloire, gloire, gloire au Roi ! Gloire au Roi ! Gloire au Roi ! Gloire, gloire au Roi ! Gloire !'],
 ['À la mort condamné !','a la mɔʁ kɔ̃dane','被判处死刑！','Condemned to death!','Condamné à mourir !'],
 ['Prenez pitié !','pʁəne pitje','请开恩！','Have mercy!','Ayez pitié !'],
 ['Prenez, prenez pitié !','pʁəne pʁəne pitje','求您，求您开恩！','Have, have mercy!','Ayez, ayez pitié !']
].map(([fr,ipa,zh,en,frExplanation])=>[practiceSpelling(fr),{fr,ipa,zh,en,frExplanation}]));
function practiceLine(base,spoken){
 const spelling=practiceSpelling(spoken);
 if(spelling===practiceSpelling(base.fr))return base;
 return practiceVariants.get(spelling)||base;
}
// An on-screen row represents one entry in the chosen voice's score order.
// Keep the original line number for translations and the phrase index for timing.
const practiceCache=new Map();
function practiceRows(section=current,voice=selectedVoice(section)){
 const cacheKey=section+'|'+voice;
 if(practiceCache.has(cacheKey))return practiceCache.get(cacheKey);
 const phrases=phrasesFor(section,-1,voice),rows=[];
 for(let i=0;i<phrases.length;i++){
  const first=phrases[i],group=[first];
  // The p. 140 system break splits the Soprano I words "Honneur au Roi".
  if(section===7&&voice===0&&first.index===14&&phrases[i+1]&&phrases[i+1].index===17)group.push(phrases[++i]);
  const spoken=sungText(group,voice);
  const line=practiceLine(partLine(section,first.line,voice),spoken);
  rows.push({id:rows.length,group,spoken,line,start:first.index,end:group[group.length-1].index});
 }
 practiceCache.set(cacheKey,rows);
 return rows;
}
function currentLyric(phrase){
 const row=practiceRows().find(r=>r.start<=phrase&&phrase<=r.end);
 return row?row.line.fr:'';
}
let musicVoice=Number(read('music-voice',0));if(![0,1,2,3,4,5,6,7].includes(musicVoice))musicVoice=0;
const maleCopy={
 zh:{t:'Tenor · 男高音',b:'Bass · 男低音'},
 en:{t:'Tenor',b:'Bass'},
 fr:{t:'Ténor',b:'Basse'}
};
function voiceOptions(section=current){const score=scoreVersion(section);return score&&score.voices||[0,1]}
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
function voiceSelect(){
 const v=selectedVoice();
 return voiceOptions().map(i=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+safe(voiceLabel(i))+'</option>').join('');
}
const pianoRates=[.6,.75,1,1.25,1.5];
let musicRate=Number(read('music-rate',.75));
if(!pianoRates.includes(musicRate))musicRate=.75;
let musicLoop=Boolean(read('music-loop',false));
let activeMusic=null,ctx=null,bufferPromise=null,sources=[],musicTimer=null;
const anchors=[{midi:60,name:'C4'},{midi:67,name:'G4'},{midi:74,name:'D5'},{midi:81,name:'A5'}];
function coverage(){const rows=phrasesFor(current,-1),total=studyLines().length;return {available:new Set(rows.map(r=>r.line)).size,total}}
function wholeLabel(){const c=scoreCopy[lang];return scoreVersion()&&scoreVersion().complete?c.full:c.excerpts}
function passageNote(){
 const v=selectedVoice();
 let note='';
 if(current===7)note={
  zh:'民众合唱，按各声部的进拍和反复演奏。男声中段有长休止，女高音 I 结尾分声部时取上方声部。略过修士合唱和纯器乐间奏。',
  en:'The people’s chorus follows each part’s entries and repeats. Some male parts have long rests. Soprano I takes the upper line at the closing split. The monks and orchestral interludes are omitted.',
  fr:'Chœur du peuple, avec les entrées et les reprises de chaque pupitre. Certaines voix masculines ont de longs silences. Soprano I suit la ligne supérieure à la fin. Moines et interludes orchestraux omis.'
 }[lang];
 if(current===10)note={
  zh:'第 157–168 页民众合唱。保留各声部不同的唱词和反复，缩短重唱间的长休止。六位使节和六位修士另列于原谱。',
  en:'Chorus of the people, pp. 157–168, with part-specific text and repeats. Long waits between entries are shortened. The six deputies and six monks have separate staves in the score.',
  fr:'Chœur du peuple, p. 157–168. Paroles et reprises propres à chaque pupitre, longs silences abrégés. Les six députés et les six moines ont leurs propres portées.'
 }[lang];
 if(current===16&&v>=2&&v<=5)note={
  zh:'含民众合唱及第 251、253 页西班牙贵族的两次应答。长间奏已缩短。',
  en:'People’s chorus and the two responses by the Spanish grandees on pp. 251 and 253. Long interludes are shortened.',
  fr:'Chœur du peuple et deux interventions des Grands d’Espagne, p. 251 et 253. Les longs interludes sont abrégés.'
 }[lang];
 if(note)return note;
 const c=scoreCopy[lang];
 return scoreVersion().complete?c.available:c.pending;
}
function musicPanel(){
 const m=musicCopy[lang],c=coverage(),review=scoreVersion();
 return '<section class="music-panel" aria-label="'+safe(m.title)+'"><div class="music-heading"><h2>'+safe(m.title)+'</h2><label class="music-loop"><input id="musicLoop" type="checkbox" '+(musicLoop?'checked':'')+'> '+safe(m.repeat)+'</label></div><div class="passage-actions"><div class="passage-track"><button class="primary" data-play="all">▶ '+safe(t().playAll)+'</button>'+inlineTransport('speech')+'</div><div class="passage-track"><button class="music-play" data-music="-1" '+(!c.available?'disabled':'')+'>♫ '+safe(wholeLabel())+'</button>'+inlineTransport('piano')+'</div></div><div class="music-controls">'+speedControl()+'<label>'+safe(m.part)+' <select id="musicVoice">'+voiceSelect()+'</select></label><label>'+safe(m.tempo)+' <select id="musicRate">'+pianoRates.map(r=>'<option value="'+r+'" '+(musicRate===r?'selected':'')+'>'+r+'×</option>').join('')+'</select></label></div><p class="'+(review&&review.complete?'music-note':'music-coverage')+'">'+safe(passageNote()+recordedNote())+'</p>'+audioTools(true)+'</section>';
}
// Keep both controls the same size during playback and loading.
const lineGlyphs={
 piano:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 5v14m5-14v14m5-14v14"/><path stroke-width="3.1" d="M7 5v8m5-8v8m5-8v8"/>',
 speech:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>',
 pause:'<path stroke-width="3.5" d="M8 6v12M16 6v12"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 resume:'<path fill="currentColor" d="M7 4l12 8-12 8z"/>'
};
function lineIcon(name){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+lineGlyphs[name]+'</svg>';
}
function lineMusicButtons({id,spoken}){
 const m=musicCopy[lang];
 function action(type,attrs,title,label){
  return '<button type="button" class="'+type+'" '+attrs+' data-icon="'+(type==='line-piano'?'piano':'speech')+'" data-label="'+safe(title)+'" aria-label="'+safe(title)+'" title="'+safe(title)+'">'+
   lineIcon(type==='line-piano'?'piano':'speech')+'<span>'+safe(label)+'</span></button>';
 }
 return '<div class="line-actions">'+
  action('line-piano','data-music="'+id+'"',m.piano+' · '+(id+1),m.piano)+
  action('line-play','data-play="line-'+id+'" data-say="'+safe(spoken)+'"',t().listenLine(id+1),m.speech)+'</div>';
}
function paintLineAction(button,icon,label){
 if(button.dataset.icon===icon)return;
 button.dataset.icon=icon;
 const text=button.dataset.label+(label?' · '+label:'');
 button.setAttribute('aria-label',text);button.title=text;
 const svg=button.querySelector('svg');
 if(svg)svg.outerHTML=lineIcon(icon);
}
// Follow only whole-passage piano. Manual scrolling suspends following.
const followLabels={
 zh:['跟随歌词','跟随中','停止跟随歌词'],
 en:['Follow lyrics','Following','Stop following lyrics'],
 fr:['Suivre les paroles','Suivi actif','Arrêter le suivi des paroles']
};
let followFrame=0;
function canFollow(key){
 return key&&key===activeMusic&&key.section===current&&key.id===-1&&key.follow&&key.running&&!key.loading&&!document.hidden;
}
function stopFollowFrame(){
 if(followFrame)window.cancelAnimationFrame(followFrame);
 followFrame=0;
}
function paintFollow(key){
 const btn=$('floatingFollow');
 if(!btn)return;
 btn.hidden=!key||key.id!==-1;
 if(btn.hidden)return;
 const [start,on,stop]=followLabels[lang];
 btn.textContent=key.follow?on:start;
 btn.title=key.follow?stop:start;
 btn.setAttribute('aria-label',start);
 btn.setAttribute('aria-pressed',String(key.follow));
}
function followDistance(){
 const card=document.querySelector('.lyric-card.piano-playing');
 if(!card)return 0;
 const viewport=window.visualViewport;
 const offset=viewport?viewport.offsetTop:0;
 const header=document.querySelector('.top'),player=$('floatingTransport');
 const fixed=header&&/^(sticky|fixed)$/.test(window.getComputedStyle(header).position);
 const top=Math.max(offset,fixed?header.getBoundingClientRect().bottom:0)+12;
 const bottom=Math.min(offset+(viewport?viewport.height:window.innerHeight),
  player&&!player.hidden?player.getBoundingClientRect().top:Infinity)-12;
 const height=bottom-top;
 if(height<32)return 0;
 // Leave visible lines still. Slide only far enough for the current text
 // and a little space below it, without re-centring on every new line.
 let target=card.getBoundingClientRect();
 const phrase=card.querySelector('.score-phrase');
 if(target.height>height*.7&&phrase){
  target=phrase.getBoundingClientRect();
  if(target.height>height*.7){
   const syllable=phrase.querySelector('.syllable-playing');
   if(!syllable)return 0;
   target=syllable.getBoundingClientRect();
  }
 }
 if(target.top>=top-1&&target.bottom<=bottom+1)return 0;
 const room=Math.max(0,height-target.height);
 const margin=Math.min(90,room*.34);
 return target.top<top?target.top-top-margin:target.bottom-bottom+margin;
}
function followLyrics(key){
 if(!canFollow(key)){stopFollowFrame();return}
 if(followFrame||!window.requestAnimationFrame)return;
 followFrame=window.requestAnimationFrame(start=>{
  followFrame=0;
  if(!canFollow(key))return;
  const delta=followDistance();
  if(Math.abs(delta)<1)return;
  const origin=window.scrollY,phrase=key.phrase,cue=key.cue;
  // Skip the flyover when entering playback, looping or seeking a long way.
  const instant=Math.abs(delta)>window.innerHeight*.55||
    (window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(instant){window.scrollTo(window.scrollX,origin+delta);return}
  const duration=Math.min(900,480+Math.abs(delta)*1.6);
  const step=now=>{
   followFrame=0;
   if(!canFollow(key))return;
   const t=Math.min(1,(now-start)/duration);
   window.scrollTo(window.scrollX,origin+delta*t*t*(3-2*t));
   if(t<1)followFrame=window.requestAnimationFrame(step);
   else if(phrase!==key.phrase||cue!==key.cue)followLyrics(key);
  };
  followFrame=window.requestAnimationFrame(step);
 });
}
function wireFollow(){
 const btn=$('floatingFollow');
 if(!btn)return;
 const setFollow=enabled=>{
  const key=activeMusic;
  if(!key||key.id!==-1)return;
  key.follow=enabled;paintFollow(key);followLyrics(key);
 };
 btn.onclick=()=>{if(activeMusic)setFollow(!activeMusic.follow)};
 // Manual browsing releases the page until the singer taps Follow again.
 // Scroll events themselves also fire during our own animation.
 const manual=e=>{
  if(!canFollow(activeMusic)||e.ctrlKey||e.metaKey)return;
  if(e.target.closest&&e.target.closest('.sidebar,#floatingTransport,input,select,textarea'))return;
  if(e.type==='wheel'&&!e.deltaY)return;
  if(e.type==='keydown'&&(!['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key)
    ||(e.key===' '&&e.target.closest&&e.target.closest('button'))))return;
  setFollow(false);
 };
 for(const name of ['wheel','touchmove','keydown'])window.addEventListener(name,manual,{passive:true});
 window.addEventListener('resize',()=>followLyrics(activeMusic));
}
function paintMusic(){
 const m=musicCopy[lang],copy=transportCopy[lang],key=(activeMusic&&activeMusic.section===current)?activeMusic:null;
 document.querySelectorAll('[data-music]').forEach(btn=>{
  const id=Number(btn.dataset.music),active=!!(key&&key.id===id),running=active&&(key.running||key.loading);
  const paused=active&&!running&&key.position>0&&key.position<key.timeline.total;
  btn.classList.toggle('is-playing',Boolean(running));
  btn.setAttribute('aria-pressed',String(Boolean(running)));
  if(id===-1){
   btn.textContent=running?(key.loading?m.loading:'Ⅱ '+copy.pause):paused?'▶ '+copy.resume:'♫ '+wholeLabel();
  }else{
   paintLineAction(btn,running?'pause':paused?'resume':'piano',running?copy.pause:paused?copy.resume:'');
   const row=btn.closest('.lyric-card');
   if(row)row.classList.toggle('piano-playing',!!(active&&key.loading||key&&key.phrase>=Number(row.dataset.phrase)&&key.phrase<=Number(row.dataset.last)));
  }
 });
 document.querySelectorAll('[data-lyric-cue]').forEach(el=>{
   const active=!!(key&&key.phrase===Number(el.dataset.lyricPhrase)&&key.cue===Number(el.dataset.lyricCue));
   el.classList.toggle('syllable-playing',active);
   if(active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
 });
 paintTransport();paintFollow(key);followLyrics(key);
}
function cancelMusicSchedule(){
 clearTimeout(musicTimer);musicTimer=null;
 for(const s of sources)try{s.stop()}catch(e){}
 sources=[];
}
function stopMusic(){
 if(activeMusic){
  activeMusic.generation++;
  if(activeMusic.media)disposeMedia(activeMusic.media);
 }
 activeMusic=null;cancelMusicSchedule();paintMusic();
}
function midi(note){const m=note.match(/^([A-G])(#{0,2}|b{1,2})(\d)$/);if(!m)throw new Error('Invalid note '+note);return (Number(m[3])+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+({'#':1,'##':2,b:-1,bb:-2,'':0}[m[2]])}
function beats(s){return s.endsWith('t')?Number(s.slice(0,-1)||1)/3:Number(s)}
function readSample(name,ext){
 const url='audio/piano-'+name+'.'+ext;
 if(typeof fetch==='function')return fetch(url).then(res=>{
  if(!res.ok)throw Error('Missing piano sample');
  return res.arrayBuffer();
 });
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();xhr.open('GET',url,true);
  xhr.responseType='arraybuffer';xhr.timeout=9000;xhr.onerror=xhr.ontimeout=reject;
  xhr.onload=()=>xhr.status===200?resolve(xhr.response):reject(Error('Missing piano sample'));
  xhr.send();
 });
}
function decodeSample(data){
 // Some Safari versions expose only the original callback interface.
 return new Promise((resolve,reject)=>{
  const pending=ctx.decodeAudioData(data,resolve,reject);
  if(pending&&pending.then)pending.then(resolve,reject);
 });
}
function loadSamples(){
 if(!bufferPromise)bufferPromise=Promise.all(anchors.map(a=>
  readSample(a.name,'mp3').then(decodeSample).then(buffer=>({midi:a.midi,buffer}))
 )).catch(e=>{bufferPromise=null;throw e});
 return bufferPromise;
}
function sampleFor(samples,pitch){
 const n=midi(pitch),anchor=samples.reduce((best,x)=>Math.abs(x.midi-n)<Math.abs(best.midi-n)?x:best);
 return {anchor,ratio:Math.pow(2,(n-anchor.midi)/12)};
}
function noteOn(samples,p,when,len){
 const clip=sampleFor(samples,p);
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=clip.anchor.buffer;s.playbackRate.value=clip.ratio;s.connect(g);g.connect(ctx.destination);
 const end=when+len,release=Math.min(.16,Math.max(.035,len*.18));g.gain.setValueAtTime(.65,when);g.gain.setValueAtTime(.65,Math.max(when,end-release));g.gain.linearRampToValueAtTime(0,end+.035);
 s.start(when);s.stop(end+.05);sources.push(s);
}
// Rehearsal timeline is independent of Web Audio's clock; a seek uses the same
// absolute note data, tempo changes, written rests, and lyric cues as playback.
const pianoTimelines=new Map();
function pianoTimeline(section,id,voice,speed){
 const cacheKey=[section,id,voice,speed].join(':');
 if(pianoTimelines.has(cacheKey))return pianoTimelines.get(cacheKey);
 let elapsed=0;const spans=[];
 const row=id===-1?null:practiceRows(section,voice)[id];
 const chosen=id===-1?phrasesFor(section,-1,voice):row?row.group:[],review=scoreVersion(section);
 for(const phrase of chosen){
  // A whole passage includes the lead-in rest between entries. A single
  // line starts on the sung pickup, even when the previous line is long.
  if(id===-1&&phrase.restBefore){
   const start=elapsed;elapsed+=phrase.restBefore*60/phrase.bpm/speed;
   spans.push({line:phrase.line,phrase:phrase.index,cue:-1,pitch:'r',start,end:elapsed});
  }
  let phraseBeat=0;
  for(const item of parsePart(phrase.parts[voice])){
   let bpm=phrase.bpm;
   for(const change of phrase.tempoChanges||[])if(change.beat<=phraseBeat+1e-8)bpm=change.bpm;
   const len=item.duration*60/bpm/speed;
   const start=elapsed;phraseBeat+=item.duration;elapsed+=len;
   spans.push({line:phrase.line,phrase:phrase.index,cue:item.cue,pitch:item.pitch,start,end:elapsed});
  }
  // Scale gaps between excerpts as well, so a rate change stays on the same syllable.
  if(!review&&id===-1)elapsed+=.32/speed;
 }
 const timeline={spans,total:elapsed};pianoTimelines.set(cacheKey,timeline);return timeline;
}
const clampTime=(n,total)=>Math.max(0,Math.min(Number.isFinite(n)?n:0,total));
function musicPosition(key){
 if(!key)return 0;
 if(key.media&&key.running)return clampTime(key.media.currentTime,key.timeline.total);
 return clampTime(key.running&&ctx?key.position+Math.max(0,ctx.currentTime-key.startedAt):key.position,key.timeline.total);
}
function updateMusicCursor(key,position){
 const span=key.timeline.spans.find(s=>position>=s.start&&position<s.end);
 key.restUntil=span&&span.pitch==='r'&&span.end-span.start>=2?span.end:0;
 key.line=span&&span.line;key.phrase=span&&span.phrase;key.cue=span&&span.cue;
}
// Only touch the whole lyric grid when the active syllable actually changes.
function syncMusic(key,position){
 const line=key.line,phrase=key.phrase,cue=key.cue;
 updateMusicCursor(key,position);
 if(line!==key.line||phrase!==key.phrase||cue!==key.cue)paintMusic();
 else paintTransport();
}
function makeMusicKey(id){
 const voice=selectedVoice(),speed=musicRate;
 return {section:current,id,voice,speed,follow:id===-1,timeline:pianoTimeline(current,id,voice,speed),position:0,running:false,loading:false,generation:0};
}
function schedule(key,samples,position=key.position){
 if(activeMusic!==key)return;
 cancelMusicSchedule();
 key.position=clampTime(position,key.timeline.total);key.startedAt=ctx.currentTime+.045;
 key.loading=false;key.running=true;const gen=++key.generation;
 for(const span of key.timeline.spans){
  if(span.pitch==='r'||span.end<=key.position)continue;
  const beginning=Math.max(span.start,key.position);
  noteOn(samples,span.pitch,key.startedAt+beginning-key.position,span.end-beginning);
 }
 paintMusic();
 let lastClock=ctx.currentTime,advanced=performance.now();
 const tick=()=>{
  if(activeMusic!==key||key.generation!==gen||!key.running)return;
  const now=musicPosition(key);
  // A running context can have a frozen clock after output changes.
  if(ctx.currentTime!==lastClock){lastClock=ctx.currentTime;advanced=performance.now()}
  else if(performance.now()-advanced>2100){
   key.position=now;key.running=false;key.loading=true;
   cancelMusicSchedule();useDevicePlayer(key);return;
  }
  syncMusic(key,now);
  if(now>=key.timeline.total-1e-5){
   if(musicLoop&&key.timeline.total>0)schedule(key,samples,0);
   else{key.position=key.timeline.total;key.running=false;cancelMusicSchedule();updateMusicCursor(key,key.position);paintMusic()}
  }else musicTimer=setTimeout(tick,55);
 };
 tick();
}
function pauseMusic(key=activeMusic){
 if(!key||activeMusic!==key)return;
 key.position=musicPosition(key);key.running=false;key.loading=false;key.generation++;
 if(key.media)key.media.pause();
 cancelMusicSchedule();updateMusicCursor(key,key.position);paintMusic();
}
function useDevicePlayer(key){
 preferMedia=true;
 const check=$('devicePiano');if(check)check.checked=true;
 playThroughMedia(key,++key.generation);
}
async function resumeMusic(key=activeMusic){
 if(!key||activeMusic!==key||!key.timeline.total||key.running||key.loading)return;
 if(key.position>=key.timeline.total-.001)key.position=0;
 key.loading=true;const gen=++key.generation;paintMusic();
 const valid=()=>activeMusic===key&&key.generation===gen&&key.loading;
 const fallback=()=>{
  if(!valid())return;
  cancelMusicSchedule();useDevicePlayer(key);
 };
 if(preferMedia||key.media){fallback();return}
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){fallback();return}
  if(!ctx||ctx.state==='closed'){
   ctx=new Audio();bufferPromise=null;
   ctx.onstatechange=()=>{
    if(activeMusic&&activeMusic.running&&!activeMusic.media&&['interrupted','suspended','closed'].includes(ctx.state)){
     const key=activeMusic;
     if(ctx.state==='suspended'&&musicPosition(key)===0&&!document.hidden){
      key.running=false;key.loading=true;cancelMusicSchedule();useDevicePlayer(key);
     }else pauseMusic(key);
    }
   };
  }
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  musicTimer=setTimeout(fallback,5000);
  const resumed=ctx.resume?ctx.resume():Promise.resolve();
  const results=await Promise.all([resumed,loadSamples()]);
  if(!valid())return;
  if(ctx.state&&ctx.state!=='running'){fallback();return}
  schedule(key,results[1],key.position);
 }catch(e){
  if(activeMusic===key&&key.running&&!key.media&&key.generation===gen+1){
   cancelMusicSchedule();key.running=false;key.loading=true;
   useDevicePlayer(key);
  }else fallback();
 }
}
function playMusic(i){
 if(i!==-1&&!practiceRows()[i])return;
 if((activeMusic&&activeMusic.section===current)&&activeMusic.id===i){
  if(activeMusic.running||activeMusic.loading)pauseMusic();else resumeMusic();
  return;
 }
 halt();activeMusic=makeMusicKey(i);resumeMusic();
}
function getPianoForSeek(floating=false){
 if((activeMusic&&activeMusic.section===current)&&(floating||activeMusic.id===-1))return activeMusic;
 halt();activeMusic=makeMusicKey(-1);return activeMusic;
}
function seekPiano(value,keepPlaying=false,floating=false){
 const key=getPianoForSeek(floating);if(!key.timeline.total)return;
 pauseMusic(key);key.position=clampTime(value,key.timeline.total);updateMusicCursor(key,key.position);paintMusic();
 if(keepPlaying&&key.position<key.timeline.total)resumeMusic(key);
}

// Short utterances are queued synchronously in the user's click. Long single
// utterances can stall on mobile or desktop speech engines. Keep references to
// the entire queue, and never cancel an idle engine immediately before speaking.
let wholeSpeech=null,speechTimer=null,speechGeneration=0;
const speechTimelines=new Map();
function speechTimeline(text,speed){
 const cacheKey=speed+'|'+text;if(speechTimelines.has(cacheKey))return speechTimelines.get(cacheKey);
 let elapsed=0;const words=[];
 const pattern=/\S+/g;let m;while((m=pattern.exec(text))!==null){
  const letters=m[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿŒœŸ]/g,'').length;
  const len=(.21+.045*Math.max(1,letters)+(/[.!?;:,]$/.test(m[0]) ? .16 : 0))/Math.max(.1,speed);
  words.push({text:m[0],offset:m.index,start:elapsed,end:elapsed+len});elapsed+=len;
 }
 const track={text,words,total:elapsed};speechTimelines.set(cacheKey,track);return track;
}
function speechChunks(timeline,start){
 const {words,text}=timeline,chunks=[];
 for(let a=start;a<words.length;){
  let b=a+1;
  while(b<words.length){
   if(words[b].end-words[a].start>6.5||words[b].offset+words[b].text.length-words[a].offset>85)break;
   if(b-a>=3&&/[.!?;:,]$/.test(words[b-1].text))break;
   b++;
  }
  chunks.push({first:a,last:b-1,start:words[a].start,end:words[b-1].end,offset:words[a].offset,text:text.slice(words[a].offset,words[b-1].offset+words[b-1].text.length)});
  a=b;
 }
 return chunks;
}
function passageSpeech(){
 const recording=readingSource();
 return recording?{total:recording.duration}:speechTimeline(wholeScoreText(),rate);
}
function newWholeSpeech(){
 const recording=readingSource();
 return {section:current,recording,timeline:passageSpeech(),speed:recording?recordingRate(recording):rate,position:0,running:false,startedMs:null,queue:[],chunk:null,lastSignal:0};
}
function speechPosition(key){
 if(!key)return 0;
 if(key.recording&&key.running)return clampTime(key.recording.media.currentTime,key.timeline.total);
 const elapsed=key.running&&key.startedMs!==null?Math.max(0,performance.now()-key.startedMs)/1000:0;
 return clampTime(key.position+elapsed,key.running&&key.chunk?key.chunk.end:key.timeline.total);
}
function speechWordIndex(timeline,time){
 if(!timeline.words.length)return 0;
 const index=timeline.words.findIndex(w=>time<w.end);
 return index<0?timeline.words.length-1:index;
}
// WebKit can cancel the next utterance if cancel() is called needlessly just
// before speak(). Only cancel a queue that actually exists.
function cancelBrowserSpeech(){
 try{if(synth&&(utterance||synth.speaking||synth.pending||synth.paused))synth.cancel()}catch(e){}
 utterance=null;
}
function stopWholeSpeech(){
 speechGeneration++;clearTimeout(speechTimer);speechTimer=null;
 if(wholeSpeech&&wholeSpeech.recording&&wholeSpeech.recording.media){
  const source=wholeSpeech.recording;
  if(source.clips){releaseClipAudio(source.media);source.media=null}
  else source.media.pause();
 }
 wholeSpeech=null;
}
function pauseWholeSpeech(){
 const key=wholeSpeech;if(!key||!key.running)return;
 key.position=speechPosition(key);key.running=false;key.startedMs=null;key.chunk=null;
 speechGeneration++;clearTimeout(speechTimer);speechTimer=null;
 if(key.recording)key.recording.media.pause();else cancelBrowserSpeech();
 key.queue=[];playing=null;paintPlaying();
}
function startWholeSpeech(key=wholeSpeech){
 if(!key||wholeSpeech!==key||key.running||!key.timeline.total)return;
 if(key.position>=key.timeline.total-.001)key.position=0;
 if(key.recording){startRecording(key);return}
 if(!canSpeak()){showSpeechHelp();return}
 const chunks=speechChunks(key.timeline,speechWordIndex(key.timeline,key.position));
 if(!chunks.length)return;
 key.position=chunks[0].start;key.startedMs=null;key.chunk=chunks[0];key.lastSignal=performance.now();key.running=true;
 const serial=++speechGeneration,v=frenchVoice();
 const valid=()=>wholeSpeech===key&&serial===speechGeneration&&key.running;
 const fail=reason=>{
  if(!valid())return;
  // Resume from the last confirmed chunk if the engine never started it.
  if(key.chunk&&key.startedMs===null)key.position=key.chunk.start;
  pauseWholeSpeech();showSpeechHelp(reason);
 };
 const advanceTo=chunk=>{clearSpeechIssue();key.chunk=chunk;key.position=chunk.start;key.startedMs=performance.now();key.lastSignal=key.startedMs;paintTransport()};
 const finish=()=>{clearTimeout(speechTimer);speechTimer=null;key.position=key.timeline.total;key.running=false;key.startedMs=null;key.chunk=null;key.queue=[];utterance=null;playing=null;paintPlaying()};
 try{
 key.queue=chunks.map((chunk,i)=>{
  let started=null;
  const u=makeUtterance(chunk.text,key.speed,v);
  const currentChunk=()=>valid()&&key.chunk===chunk;
  u.onstart=()=>{if(currentChunk()){utterance=u;advanceTo(chunk);started=key.startedMs}};
  u.onboundary=e=>{
   if(!currentChunk()||!Number.isFinite(e.charIndex))return;
   if(key.startedMs===null)advanceTo(chunk);
   const absolute=chunk.offset+e.charIndex;
   let j=chunk.first;while(j<chunk.last&&key.timeline.words[j+1].offset<=absolute)j++;
   key.position=key.timeline.words[j].start;key.startedMs=performance.now();key.lastSignal=key.startedMs;paintTransport();
  };
  u.onend=()=>{
   if(!currentChunk())return;
   if(speechEndedEarly(chunk,started)){key.startedMs=null;fail('early');return}
   if(i===chunks.length-1){finish();return}
   key.position=chunk.end;key.startedMs=null;key.chunk=chunks[i+1];key.lastSignal=performance.now();utterance=key.queue[i+1];paintTransport();
  };
  u.onerror=event=>{if(valid()&&key.chunk&&chunk.first>=key.chunk.first)fail(event&&event.error)};
  return u;
 });
 }catch(e){fail();return}
 // Queue every short phrase inside the original user gesture. This avoids
 // repeated asynchronous speak() requests being blocked by mobile autoplay.
 playing='all';utterance=key.queue[0];paintPlaying();
 const tick=()=>{
  if(!valid())return;
  // Never display an advancing timer for a silent or stalled speech engine.
  // A missing start/end callback leaves a retryable paused position.
  const idle=performance.now()-key.lastSignal;
  if(key.startedMs===null&&idle>8000||key.startedMs!==null&&idle>Math.max(16000,(key.chunk.end-key.chunk.start)*2500+8000)){fail();return}
  paintTransport();speechTimer=setTimeout(tick,150);
 };
 try{
  startSpeechOutput();
  for(const u of key.queue){if(!valid())break;synth.speak(u)}
  if(valid())tick();
 }catch(e){fail()}
}
function toggleWholeSpeech(){
 if((wholeSpeech&&wholeSpeech.section===current)){
  if(wholeSpeech.running)pauseWholeSpeech();else startWholeSpeech();
 }else{halt();if(!readingSource()&&!canSpeak()){showSpeechHelp();return}wholeSpeech=newWholeSpeech();startWholeSpeech()}
}
function seekSpeech(value,keepPlaying=false){
 if(!wholeSpeech||wholeSpeech.section!==current){halt();wholeSpeech=newWholeSpeech()}
 pauseWholeSpeech();const key=wholeSpeech;
 key.position=clampTime(value,key.timeline.total);paintTransport();
 if(keepPlaying&&key.position<key.timeline.total)startWholeSpeech(key);
}

// Inline and floating controls share the same transport state; there is only
// one live playback clock, so the controls cannot drift apart.
const transportCopy={
 zh:{pause:'暂停',resume:'继续',play:'播放',back:'后退 5 秒',forward:'前进 5 秒',close:'关闭播放器',seek:'播放进度',speech:'法语朗读',piano:'钢琴练习',approx:'朗读时间为估算，拖动按词定位。',floating:'浮动播放器'},
 en:{pause:'Pause',resume:'Resume',play:'Play',back:'Back 5 seconds',forward:'Forward 5 seconds',close:'Close player',seek:'Playback position',speech:'French speech',piano:'Piano rehearsal',approx:'Speech timing is estimated; seeking resumes at a word.',floating:'Floating player'},
 fr:{pause:'Pause',resume:'Reprendre',play:'Écouter',back:'Reculer de 5 secondes',forward:'Avancer de 5 secondes',close:'Fermer le lecteur',seek:'Position de lecture',speech:'Lecture en français',piano:'Répétition au piano',approx:'Durée parlée estimée ; déplacement au début d’un mot.',floating:'Lecteur flottant'}
};
function timeLabel(n){const s=Math.max(0,Math.floor(n||0));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function getTransport(kind,floating=false){
 if(kind==='piano'){
  const active=(activeMusic&&activeMusic.section===current)&&(floating||activeMusic.id===-1)?activeMusic:null;
  return {position:active?musicPosition(active):0,total:active?active.timeline.total:pianoTimeline(current,-1,selectedVoice(),musicRate).total,running:!!(active&&(active.running||active.loading)),line:active?active.line:undefined,loading:!!(active&&active.loading)};
 }
 const key=(wholeSpeech&&wholeSpeech.section===current)?wholeSpeech:null;
 // Media cues use source seconds. Both time bars and ±5 s use listening seconds.
 const source=key?key.recording:readingSource();
 const scale=source?(key?key.speed:recordingRate(source)):1;
 const sourcePosition=key?speechPosition(key):0;
 return {position:sourcePosition/scale,total:(key?key.timeline.total:passageSpeech().total)/scale,
  sourcePosition,scale,running:!!(key&&key.running),recorded:!!source,words:!!(source&&source.clips)};
}
function inlineTransport(kind){
 const v=getTransport(kind),c=transportCopy[lang];
 return '<div class="transport-inline" data-transport="'+kind+'"><input class="transport-range" data-seek="'+kind+'" type="range" min="0" max="'+v.total+'" step="any" value="'+v.position+'" aria-label="'+safe(c[kind]+' · '+c.seek)+'" '+(!v.total?'disabled':'')+'><div class="transport-time"><span data-elapsed>'+timeLabel(v.position)+'</span><span data-duration>'+(kind==='speech'&&!v.recorded?'≈ ':'')+timeLabel(v.total)+'</span></div>'+(kind==='speech'?'<small class="transport-estimate">'+safe(v.words?formatText(wordCopy[lang].mp3):v.recorded?deviceCopy[lang].track:c.approx)+'</small>':'')+'</div>';
}
function floatingKind(){return (activeMusic&&activeMusic.section===current)?'piano':(wholeSpeech&&wholeSpeech.section===current)?'speech':null}
function paintTransport(){
 // Guards keep this safe even when the study panel is being replaced.
 if(typeof document==='undefined')return;
 const c=transportCopy[lang],kind=floatingKind(),float=$('floatingTransport');
 document.querySelectorAll('[data-transport]').forEach(el=>{
  const type=el.dataset.transport;if(type!=='piano'&&type!=='speech')return;
  const v=getTransport(type),input=el.querySelector('input');
  if(input){input.max=String(v.total);input.disabled=!v.total;if(input.dataset.dragging!=='true')input.value=String(v.position);input.setAttribute('aria-valuetext',timeLabel(v.position)+' / '+timeLabel(v.total))}
  el.querySelector('[data-elapsed]').textContent=timeLabel(v.position);
  if(type==='speech')el.querySelector('.transport-estimate').textContent=v.words?formatText(wordCopy[lang].mp3):v.recorded?deviceCopy[lang].track:c.approx;
  el.querySelector('[data-duration]').textContent=(type==='speech'&&!v.recorded?'≈ ':'')+timeLabel(v.total);
 });
 const speechButton=document.querySelector('[data-play="all"]');
 if(speechButton){
  const key=(wholeSpeech&&wholeSpeech.section===current)?wholeSpeech:null,paused=key&&!key.running&&key.position>0&&key.position<key.timeline.total;
  speechButton.textContent=(key&&key.running)?'Ⅱ '+c.pause:paused?'▶ '+c.resume:'▶ '+(currentRecording()?deviceCopy[lang].track:wordMode?recordedLabel():t().playAll);
  speechButton.classList.toggle('is-playing',Boolean((key&&key.running)));speechButton.setAttribute('aria-pressed',String(Boolean((key&&key.running))));
 }
 if(!float)return;float.hidden=!kind;
 document.body.classList.toggle('transport-visible',Boolean(kind));
 if(!kind)return;
 const v=getTransport(kind,true),input=$('floatingSeek');
 const remaining=kind==='piano'?Math.ceil(activeMusic.restUntil-v.position):0;
 const rest=remaining>0?' · '+{zh:'休止 ',en:'Rest ',fr:'Silence '}[lang]+remaining+{zh:' 秒',en:' s',fr:' s'}[lang]:'';
 $('floatingTitle').textContent=sections[current].title+' · '+(v.words?formatText(wordCopy[lang].mp3):v.recorded?deviceCopy[lang].track:c[kind])+rest;
 $('floatingDetail').textContent=kind==='piano'?voiceLabel(selectedVoice())+(v.line!==undefined?' · '+currentLyric(activeMusic.phrase):''):v.words?detailFor(wholeSpeech.recording,v.sourcePosition):v.recorded?currentRecording().name:c.approx;
 $('floatingPlay').textContent=v.running?'Ⅱ':'▶';$('floatingPlay').setAttribute('aria-label',v.running?c.pause:c.resume);
 $('floatingClose').setAttribute('aria-label',c.close);$('floatingBack').setAttribute('aria-label',c.back);$('floatingForward').setAttribute('aria-label',c.forward);
 float.setAttribute('aria-label',c.floating);
 input.max=String(v.total);input.disabled=!v.total;input.setAttribute('aria-label',c[kind]+' · '+c.seek);
 input.setAttribute('aria-valuetext',timeLabel(v.position)+' / '+timeLabel(v.total));
 if(input.dataset.dragging!=='true')input.value=String(v.position);
 $('floatingElapsed').textContent=timeLabel(v.position);$('floatingDuration').textContent=(kind==='speech'&&!v.recorded?'≈ ':'')+timeLabel(v.total);
}
function bindSeek(input,kindResolver,floating=false){
 if(!input)return;
 let info=null;
 input.oninput=()=>{
  const kind=kindResolver();if(!kind)return;
  if(!info){info={kind,wasPlaying:getTransport(kind,floating).running};input.dataset.dragging='true'}
  if(info.kind==='piano')seekPiano(Number(input.value),false,floating);else seekSpeech(Number(input.value)*getTransport('speech',floating).scale,false);
 };
 const finish=()=>{
  if(!info)return;
  const {kind,wasPlaying}=info;info=null;delete input.dataset.dragging;
  const v=getTransport(kind,floating);if(wasPlaying&&v.position<v.total-.001){if(kind==='piano')resumeMusic();else startWholeSpeech()}
  paintTransport();
 };
 input.onchange=finish;input.onblur=finish;input.onpointercancel=finish;
 input.onpointerup=finish;input.ontouchend=finish;input.ontouchcancel=finish;
}
function jumpTransport(delta){
 const kind=floatingKind();if(!kind)return;
 const v=getTransport(kind,true),position=clampTime(v.position+delta,v.total);
 if(kind==='piano')seekPiano(position,v.running,true);else seekSpeech(position*v.scale,v.running);
}
function wireFloating(){
 const float=$('floatingTransport');if(!float||float.dataset.bound)return;float.dataset.bound='true';
 wireFollow();
 $('floatingPlay').onclick=()=>{const kind=floatingKind();if(kind==='piano')playMusic(activeMusic.id);else if(kind==='speech')toggleWholeSpeech()};
 $('floatingBack').onclick=()=>jumpTransport(-5);$('floatingForward').onclick=()=>jumpTransport(5);
 $('floatingClose').onclick=()=>halt();bindSeek($('floatingSeek'),floatingKind,true);
}
function wireMusic(){
 $('musicVoice').onchange=()=>{halt();musicVoice=Number($('musicVoice').value);write('music-voice',musicVoice);selected=null;renderStudy()};
 $('musicRate').onchange=()=>{
  const prev=activeMusic,pos=musicPosition(prev);
  stopMusic();musicRate=Number($('musicRate').value);write('music-rate',musicRate);
  if(prev){
   activeMusic=makeMusicKey(prev.id);
   activeMusic.follow=prev.follow;
   activeMusic.position=clampTime(pos*prev.speed/musicRate,activeMusic.timeline.total);
   updateMusicCursor(activeMusic,activeMusic.position);
   if(prev.running||prev.loading)resumeMusic();
  }
  paintMusic();
 };
 $('musicLoop').onchange=()=>{musicLoop=$('musicLoop').checked;write('music-loop',musicLoop);if(activeMusic&&activeMusic.media)activeMusic.media.loop=musicLoop};
 document.querySelectorAll('[data-seek]').forEach(input=>bindSeek(input,()=>input.dataset.seek));
 wireFloating();paintMusic();
}
