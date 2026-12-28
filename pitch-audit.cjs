// Run with node pitch-audit.cjs. Regression checks, not a substitute for reading the score.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const ctx=vm.createContext({read:(key,def)=>def,current:0,lang:'en'});
for(const file of ['data.js','music-data.js','score-repeats.js','music.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),ctx,{filename:file});
const {sections,score,old,parsePart,midi,voiceOptions,phrasesFor,selectedVoice,lineScoreText}=vm.runInContext('({sections,score:scoreRehearsal,old:musicLines,parsePart,midi,voiceOptions,phrasesFor,selectedVoice,lineScoreText})',ctx);
// Key signatures as printed in the Ricordi 1883 reference at the current excerpt pages.
// Accidentals are absolute, never applied again by the player.
const keys=['FCGDA#','FCGDA#','FC#','FCG#','FCG#','BEADb','Bb','FCGD#','','','BEADb','BEADb','','','FCGD#','FCGD#','BEADb','BEADb','BEb'];
const exceptions={
 '0:2':['C5','G4','G4','G4'],'0:3':['C5','G4','G4'],'0:7':['E#4','E#4'],'0:9':['B#4','G4'],
 '1:2':['C5','G4','G4','G4'],'1:3':['C5','G4','G4'],'1:7':['E#4','E#4'],'1:9':['B#4','G4'],
 '2:0':['C5','C5','F4'],'2:1':['C5','C5','F4'],
 '3:2':['D#4'],'3:6':['D#4'],
 '5:0':['E4','E4','E4','E4','E4'],
 '7:4':['A#4','F##4','E#4'],'7:5':['A#3','E#4','G4','G4'],'7:6':['G5','G4','A#4','A#4'],'7:7':['G4','C5','G4','G4'],
 '7:13':['E#4','F##4','B#4'],'7:14':['B#4','A#5','E#5','A#4','G5'],'7:16':['D5','F5','A#4'],'7:25':['C5','C5'],'7:27':['B#4','A#4','F##4'],
 '8:0':['G#4','G#3'],'8:1':['G#3'],
 '9:0':['Eb5','Eb5','Bb4','Bb4','Bb4','Bb4','Eb4','Eb4','Bb3','Bb3','Bb3','Bb3','Bb2','Bb2','Eb3','Eb3'],
 '9:1':['Eb5','Bb4','Eb4','Bb3','Ab3','Ab3','Eb3'],
 '10:0':['Gb4','Gb4','Cb5','Gb4','Gb4','Gb3','Gb3','Cb4','Gb3','Gb3',...Array(13).fill('Cb3'),...Array(13).fill('Cb4')],
 '10:1':['A4','Cb5','A4','Cb5','Gb5','Cb5',...Array(12).fill('Gb4'),'A3','Cb4','A3','Cb4','Gb4','Cb4',...Array(12).fill('Gb3')],
 '10:2':['Cb5',...Array(5).fill('Gb4'),'Cb4',...Array(11).fill('Gb4')],
 '10:3':['Cb4',...Array(11).fill('Gb3')],
 '10:4':['Cb5','A4','A4','Cb5','A4','A4','Cb4','A3','A3','Cb5','A4','A4'],
 '10:5':[...Array(8).fill('A4'),...Array(4).fill('A3'),...Array(4).fill('A4')],
 '10:6':['A4','A4','A4','A4','A3','A3','A4','A4'],
 '10:7':['D4','D4'],'10:8':['D3','D3'],'10:9':['Cb3'],'10:10':['Cb3'],
 '11:0':['D5','Cb5','Cb5'],'11:1':['A4'],'11:2':['Fb5','D5','Cb5'],'11:3':['Fb5','D5','Cb5'],
 '12:0':['F#4','D#4','F#4','D#4','F#3','D#3','F#3','D#3'],
 '12:1':['F#4','D#4','F#4','D#4','F#3','D#3','F#3','D#3'],
 '16:1':['Gb5','Gb4'],'16:2':['Gb5','Cb5','Fb5','Fb5','Cb5'],
 '16:4':['Gb5','Gb4'],'16:5':['Gb5','Cb5','Fb5','Cb5','Fb5','Cb5'],
 '17:1':['Gb5','Gb4','A3'],'18:0':['E5','B4','B4','B4','B4','E4','B3','B3','B3','B3']
};
// Enharmonics and octave crossings must map to the same sounding pitch.
for(const [a,b] of [['Cb5','B4'],['B#4','C5'],['Fb5','E5'],['E#4','F4'],['Gb4','F#4'],['Ab4','G#4'],['F##4','G4'],['B##4','C#5'],['Dbb5','C5']])assert.equal(midi(a),midi(b),a);
assert.equal(midi('A#4'),70);assert.equal(midi('A4'),69);assert.equal(midi('C4'),60);
// Visually checked pitch anchors that previous transcriptions got wrong.
// pp.31 and 35, first soprano of the repeat: final note after the system break is C#5.
for (const [section,word] of [[0,'Dieu'],[1,'pleurs']]) {
 const repeats=score[section].rows.filter(r=>r.line===2);
 assert.equal(parsePart(repeats[1].parts[0]).find(n=>n.word===word).pitch,'C#5');
}
// pp.44,48,49: the last note of "filles" and "brille" is B4, not C#5.
for (const r of score[3].rows.filter(r=>r.line===0||r.line===1)) {
 const phrase=parsePart(r.parts[0]);
 assert.equal(phrase[4].pitch,'B4');
}
// p.40: both Thibault and the first chorus staff show an explicit C-natural.
assert.deepEqual(Array.from(parsePart(score[2].rows[1].parts[0]).slice(-3), n=>n.pitch),['B4','D5','C5']);
assert.deepEqual(Array.from(parsePart(score[2].rows[2].parts[0]), n=>n.pitch),['B4','E4']);
assert.deepEqual(Array.from(parsePart(score[2].rows[2].parts[1]), n=>n.pitch),['B4','E4']);
// p.133: second l’accompagne starts a whole tone lower; the middle note
// is E-sharp, not F-sharp. The first occurrence has a double sharp instead.
const accom = parsePart(score[7].rows[4].parts[0]);
const starts = accom.map((n,i)=>n.word==='l’ac-'?i:-1).filter(i=>i>=0);
assert.equal(starts.length,2);
assert.deepEqual(Array.from(accom.slice(starts[0],starts[0]+3),n=>n.pitch),['G#4','F##4','G#4']);
assert.deepEqual(Array.from(accom.slice(starts[1],starts[1]+3),n=>n.pitch),['F#4','E#4','F#4']);
// The longer royal chorus contains independently entered phrases for each soprano.
for (const v of [0,1]) assert.equal(new Set(score[7].rows.filter(r=>r.parts[v]).map(r=>r.line)).size,10);
// pp.252–253 and 256: the top note on "peu-" changes on the repeat.
assert.deepEqual(Array.from(phrasesFor(16,3,0),r=>parsePart(r.parts[0]).find(n=>n.word==='peu-').pitch),['Eb5','Cb5']);
assert.deepEqual(Array.from(phrasesFor(16,-1,0),r=>r.line),[0,1,3,0,2,3]);
assert.deepEqual(Array.from(phrasesFor(10,-1,2),r=>r.line),[0,1,1,1]);
assert.equal(parsePart(phrasesFor(10,1,0)[0].parts[0]).find(n=>n.word==='d’un').pitch,'Gb5');
// Ricordi page references. Check the notes as sung by the selected part.
function phrase(section,row,part){
 return Array.from(parsePart(score[section].rows[row].parts[part]));
}
const notes=(...args)=>phrase(...args).map(n=>n.pitch);
for(const row of [2,6])for(const part of [0,1]){
 assert.deepEqual(phrase(3,row,part).slice(0,5).map(n=>n.word),['aux','lu-','eurs','des','é-']);
}
assert.deepEqual(Array.from(voiceOptions(5)),[0,1,2,3,4]);
assert.deepEqual(notes(5,0,2).slice(-2),['Bb3','Bb3']); // p.78
assert.deepEqual(notes(5,0,3).slice(-2),['G3','G3']);
assert.deepEqual(notes(7,5,1).slice(-7),['F#4','E4','D#4','F#4','A4','G4','G4']);
assert.equal(notes(7,7,1)[0],'G4'); // same bar on p.133
assert.deepEqual(notes(7,16,1).slice(0,4),['B4','D5','F5','E5']); // p.139
assert.equal(phrase(7,14,0).find(n=>n.pitch==='A5').word,'au');
for(const part of [4,5])assert.deepEqual(notes(8,1,part).slice(2),['F3','D3','D3','E3','F3','F3','E3']); // p.150
assert.deepEqual(notes(10,3,4),[...Array(11).fill('Gb3'),'Ab3']); // p.159
assert.deepEqual(notes(11,1,1).slice(-3),['G4','G4','Ab4']); // pp.171–172
for(const part of [0,1]){
 assert.deepEqual(Array.from(phrasesFor(11,2,part),row=>row.page),['172–173','173–174']);
 assert.equal(phrase(11,2,part).find(n=>n.word==='Si-').duration,part===0?1.5:1);
}
for(const [part,note] of ['Db5','Bb4','Db4','Db4'].entries()){
 assert.deepEqual(notes(17,1,part).slice(0,5),Array(5).fill(note)); // p.257
}
// Count the beats up to each common entry, including staggered entrances
// and pickups split across two rows. Line-only playback omits lead-in rests.
function beatsBefore(section,part,index){
 return phrasesFor(section,-1,part).filter(r=>r.index<index).reduce((sum,r)=>
  sum+(r.restBefore||0)+phrase(section,r.index,part).reduce((a,n)=>a+n.duration,0),0);
}
for(const [index,beats] of [[8,68],[19,146.5],[31,279]]){
 for(const part of [0,1])assert(Math.abs(beatsBefore(7,part,index)-beats)<1e-7);
}
for(const part of [0,1,7,3,4]){
 assert(Math.abs(beatsBefore(10,part,9)-39.5)<1e-7);
 assert(Math.abs(beatsBefore(10,part,12)-47.5)<1e-7);
}
const {words,key,dict}=vm.runInContext('({words,key,dict})',ctx);
const glossary=new Set();
function vocabulary(text){return [...new Set(words(text).map(key))].sort()}
let rows=0,events=0,parts=0;
for(let section=0;section<sections.length;section++){
 const spec=keys[section],letters=spec.slice(0,-1),acc=spec.slice(-1);
 const chosen=score[section]?.rows||phrasesFor(section,-1);
 assert(chosen.length>0);
 if(score[section])assert.equal(old[section].length,0,'Remove duplicate stale fallback');
 if(score[section]?.complete)assert.equal(new Set(chosen.map(r=>r.line)).size,sections[section].lines.length);
 chosen.forEach((r,index)=>{
  const deviations=[],lengths=[];
  for(let v=0;v<r.parts.length;v++){
   if(!r.parts[v])continue;
   assert(voiceOptions(section).includes(v));
   parts++;let beat=0;
   for(const n of parsePart(r.parts[v])){
    assert(n.duration>0 && Number.isFinite(n.duration));beat+=n.duration;
    if(n.pitch==='r')continue;
    events++;assert(Number.isInteger(midi(n.pitch)));
    const expected=letters.includes(n.pitch[0])?acc:'';
    if(n.pitch.slice(1,-1)!==expected)deviations.push(n.pitch);
   }
   lengths.push(beat);
  }
  assert.deepEqual(deviations,exceptions[section+':'+index]||[], 'Key/accidental audit at section '+section+', page '+r.page);
  if(score[section])assert(Math.max(...lengths)-Math.min(...lengths)<1e-7,'Part length mismatch');
  rows++;
 });
 for(const voice of voiceOptions(section)){
  ctx.current=section;
  vm.runInContext('musicVoice='+voice,ctx);
  const displayed=vm.runInContext('studyLines()',ctx);
  // Match speech to the complete sequence, including part-specific repetitions.
  const speech=vm.runInContext('wholeScoreText()',ctx);
  const sequence=vm.runInContext('sungText(phrasesFor(current,-1),selectedVoice())',ctx);
  assert.equal(speech,sequence,'Whole text out of order for '+[section,voice]);
  if(section===7)assert.doesNotMatch(speech,/honneur Roi|par tout/i);
  if(section===8)assert.match(speech,/Ouvrez-vous.*ouvre-toi.*rendez-nous/i);
  if(section===11)assert.match(speech,/Sire, pitié, Sire, pitié, Pitié$/i);
  if(section===18)assert.equal(speech.match(/pardonnez-nous/gi).length,3);
  for(const {id,line} of displayed){
   const terms=vocabulary(line.fr);
   assert.deepEqual(terms,vocabulary(lineScoreText(section,id)),'Line words differ for '+[section,voice,id]);
   for(const w of terms)glossary.add(w);
  }
  const ids=Array.from(displayed,r=>r.id);
  const sounded=new Set(phrasesFor(section,-1,voice).filter(r=>parsePart(r.parts[voice]).some(n=>n.pitch!=='r')).map(r=>r.line));
  assert.deepEqual(ids,[...sounded].sort((a,b)=>a-b),'Lyrics and piano differ for '+[section,voice]);
  for(let i=0;i<sections[section].lines.length;i++)assert.equal(!!lineScoreText(section,i),sounded.has(i),'Line speech mismatch');
 }
}
assert.deepEqual([...glossary].sort(),Object.keys(dict).sort(),'Vocabulary differs from the available parts');
console.log('PASS: '+sections.length+' passages, '+rows+' piano rows, '+parts+' voice phrases, '+events+' pitched events. Accidentals, enharmonics, available-part alignment and fallback coverage checked.');
