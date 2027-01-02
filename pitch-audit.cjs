// Run with node pitch-audit.cjs. Regression checks, not a substitute for reading the score.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const ctx=vm.createContext({read:(key,def)=>def,current:0,lang:'en'});
for(const file of ['data.js','music-data.js','score-repeats.js','music.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),ctx,{filename:file});
const {sections,score,old,parsePart,midi,voiceOptions,phrasesFor,selectedVoice,lineScoreText}=vm.runInContext('({sections,score:scoreRehearsal,old:musicLines,parsePart,midi,voiceOptions,phrasesFor,selectedVoice,lineScoreText})',ctx);
// Key signatures as printed in the Ricordi 1883 reference at the current excerpt pages.
// Accidentals are absolute, never applied again by the player.
const keys=['FCGDA#','FCGDA#','FC#','FCG#','FCG#','BEADb','Bb','FCGD#','','','BEADb','BEADb','','','FCGD#','FCGD#','BEADb','BEADb','BEb'];
const exceptions={
 '7:35':["A#3","A#3"],
 '7:36':["A#2","D4","E#3","A#2","D4","E#3"],
 '7:37':["E#4","A#3","A#3","E#4","A#3","A#3"],
 '7:38':["C4","G3","C4","C4","G3","C4"],
 '7:41':["D4"],
 '7:43':["E#3","F##3"],
 '7:44':["E#4"],
 '7:45':["G3"],
 '7:46':["C4","G4","F4","C4"],
 '7:47':["G4","A#3"],
 '7:48':["D4","D4","A#3"],
 '7:49':["G3","G3","C4"],
 '7:60':["C3","C3"],
 '7:61':["B#3","A#3","F##3","G3","E#3","D3","C3","G3","E#3","D3","C3"],
 '7:62':["B#3"],
 '7:63':["B#3"],
 '10:0':["Gb4","Gb4","Cb5","Gb4","Gb4","Gb3","Gb3","Cb4","Gb3","Gb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb3","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4","Cb4"],
 '10:1':["A4","Cb5","A4","Cb5","Gb5","Cb5","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","A3","Cb4","A3","Cb4","Gb4","Cb4","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3"],
 '10:2':["Cb5","Gb4","Gb4","Gb4","Gb4","Gb4","Cb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4","Gb4"],
 '10:3':["Cb4","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3","Gb3"],
 '10:4':["Cb5","A4","A4","A4","Cb5","A4","A4","A4","Cb4","A3","A3","A3","Cb5","A4","A4","A4"],
 '10:5':["A4","A4","A4","A4","A4","A4","A3","A3","A3","A4","A4","A4"],
 '10:6':["A4","A4","A4","A4","A3","A3","A4","A4"],
 '10:7':["D4","D4"],
 '10:8':["D3","D3"],
 '10:9':["Cb3"],
 '10:10':["Cb3"],
 '10:15':["D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4"],
 '10:19':["D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4","D4"],
 '10:20':["D4","D4","D4"],
 '10:21':["E4"],
 '11:0':["D5","Cb5","Cb5","D4","D4","Cb4","Cb4","A3","B3","D3","E3","D3","A2","B2","D3","E3","D3"],
 '11:1':["A4","E4","D4","Cb4","E4","D4","Cb4","Fb3","Fb3"],
 '11:2':["Fb5","D5","Cb5","Fb5","D5","Cb5","Fb4","D4","Cb4","Fb4","D4","Cb4","Fb3","Fb3"],
 '16:6':["Cb4","Cb4"],
 '16:7':["Cb4","Cb4"],
 '16:8':["Cb4"],
 '16:9':["Cb4","Cb4"],
 '16:10':["Cb4","Cb4","Cb4"],
 '16:11':["Cb4","Fb4","Fb4","Fb4","Cb4","Cb4"],
 '16:12':["Cb4","Cb4"],
 '16:13':["Cb4"],
 '16:14':["Cb4","Cb4"],
 '16:15':["Cb4"],
 '16:16':["Cb4","Fb4"],
 '16:17':["Cb4","Cb4","Cb4","Cb4","Gb3","Gb3","Gb3","Gb3","Gb3","Cb3"],
 '16:18':["Fb4","Fb4","Gb4","Cb4"],
 '16:19':["Cb4","Fb4","Fb4","Cb4","Fb4","Fb4","Cb4","Fb4","Fb4","Cb3","Fb3","Fb3"],
 '16:20':["Gb4","Fb4","Cb4","Fb4"],
 '16:21':["Cb4","Fb3","Gb3","A3","Cb4","Fb3","Fb3","Fb3","Gb3","A3","Cb4","Fb3"],
 '16:22':["Cb4"],
 '16:23':["Cb4","Cb4"],
 '16:24':["Cb4"],
 '16:25':["Cb4","Cb4"],
 '16:26':["Cb4","Cb4","Cb4"],
 '16:27':["Cb4","Fb4","Fb4","Fb4","Cb4","Cb4"],
 '16:28':["Cb4","Cb4"],
 '16:29':["Cb4"],
 '16:30':["Cb4","Cb4"],
 '16:31':["Cb4"],
 '16:32':["Cb4","Fb4"],
 '16:33':["Cb4","Cb4","Cb4","Cb4","Gb3","Gb3","Gb3","Gb3","Gb3","Cb3"],
 '16:34':["Fb4","Fb4","Gb4","Cb4"],
 '16:35':["Cb4","Fb4","Fb4","Cb4","Fb4","Fb4","Cb4","Fb4","Fb4","Cb3","Fb3","Fb3"],
 '16:36':["Gb4","Fb4","Cb4","Fb4"],
 '16:37':["Cb4","Fb3","Gb3","A3","Cb4","Fb3","Fb3","Fb3","Gb3","A3","Cb4","Fb3"],

 '0:2':['C5','G4','G4','G4'],'0:3':['C5','G4','G4'],'0:7':['E#4','E#4'],'0:9':['B#4','G4'],
 '1:2':['C5','G4','G4','G4'],'1:3':['C5','G4','G4'],'1:7':['E#4','E#4'],'1:9':['B#4','G4'],
 '2:0':['C5','C5','F4'],'2:1':['C5','C5','F4'],
 '3:2':['D#4'],'3:6':['D#4'],
 '5:0':['E4','E4','E4','E4','E4'],
 '7:4':['A#4','F##4','E#4'],'7:5':['A#3','E#4','G4','G4'],'7:6':['G5','G4','A#4','A#4'],'7:7':['G4','C5','G4','G4'],
 '7:13':['E#4','F##4','A#4','B#4'],'7:14':['B#4','A#5','E#5','A#4','G5'],'7:16':['D5','F5','A#4'],'7:25':['C5','C5'],'7:27':['B#4','A#4','F##4'],
 '8:0':['G#4','G#3'],'8:1':['G#3'],
 '9:0':['Eb5','Eb5','Bb4','Bb4','Bb4','Bb4','Eb4','Eb4','Bb3','Bb3','Bb3','Bb3','Bb2','Bb2','Eb3','Eb3'],
 '9:1':['Eb5','Bb4','Eb4','Bb3','Ab3','Ab3','Eb3'],
 '10:0':['Gb4','Gb4','Cb5','Gb4','Gb4','Gb3','Gb3','Cb4','Gb3','Gb3',...Array(13).fill('Cb3'),...Array(13).fill('Cb4')],
 '10:1':['A4','Cb5','A4','Cb5','Gb5','Cb5',...Array(12).fill('Gb4'),'A3','Cb4','A3','Cb4','Gb4','Cb4',...Array(12).fill('Gb3')],
 '10:2':['Cb5',...Array(5).fill('Gb4'),'Cb4',...Array(11).fill('Gb4')],
 '10:3':['Cb4',...Array(11).fill('Gb3')],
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
assert.deepEqual(Array.from(phrasesFor(10,-1,2),r=>r.line),[0,1,1,1,1,1,1]);
assert.equal(parsePart(phrasesFor(10,1,0)[0].parts[0]).find(n=>n.word==='d’un').pitch,'Gb5');
// Check corrections against the printed pages, including in-key pitches which
// a key-signature audit alone cannot detect. Attack times are zero-based.
const timeline=vm.runInContext('pianoTimeline',ctx);
const notes=(section,row,voice)=>Array.from(parsePart(score[section].rows[row].parts[voice]));
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b);
for(const v of [0,1]){
 const phrase=notes(1,1,v);
 assert.deepEqual(phrase.slice(3,5).map(n=>n.word),['bru-','ir']);
 for(const row of [2,6]){
  const stars=notes(3,row,v);
  assert.deepEqual(stars.slice(1,6).map(n=>n.word),['lueurs',undefined,'des','é-','toi-']);
  assert.deepEqual(stars.map(n=>n.duration),[1,.5,.5,1,1,.625,.125,.125,.125,.5]);
 }
 for(const i of [0,19]){
  assert.equal(notes(7,i,v).find(n=>n.word==='d’al-').pitch,'B4');
  assert.equal(notes(7,i+2,v).find(n=>n.word==='de à').pitch,'C#5');
 }
 for(const [section,row] of [[7,1],[7,20],[14,1]]){
  const praise=notes(section,row,v);
  assert.deepEqual(praise.filter(n=>['neur','au','plus'].includes(n.word)).map(n=>n.pitch),v?['E4','E4','E4']:['E5','C#5','B4']);
  const world=notes(section,row+2,v).filter(n=>['de est','cour-'].includes(n.word));
  if(v)assert.deepEqual(world.map(n=>n.duration),[.75,.25]);
  else assert.deepEqual(world.map(n=>n.pitch),['A4','F#4']);
 }
 const royal=timeline(7,-1,v,1).spans.filter(n=>n.phrase===22);
 near(royal.at(-2).end-royal.at(-2).start,.5); // lois at 120 from beat 5
 const plea=timeline(11,-1,v,1);
 near(plea.total*86/60,56.5);
 const cries=plea.spans.filter(n=>n.line===2&&n.pitch!=='r');
 near(cries[0].start*86/60,29);
 near(cries[cries.length/2].start*86/60,37);
 near(plea.spans.find(n=>n.line===3&&n.pitch!=='r').start*86/60,50);
 near(timeline(11,2,v,1).total*86/60,11.5);
}
for(const rate of vm.runInContext("pianoRates",ctx)){
 near(timeline(7,-1,0,rate).total,timeline(7,-1,1,rate).total);
 near(timeline(11,-1,0,rate).total,timeline(11,-1,1,rate).total);
}
const notre=notes(7,5,1);
assert.deepEqual([1,12,16,17].map(i=>notre[i].pitch),['D#4','E4','G4','G4']);
assert.equal(notes(7,7,1)[0].pitch,'G4');
assert.equal(notes(7,6,0).find(n=>n.word==='ri-').pitch,'G4');
assert.equal(notes(7,13,1).find(n=>n.word==='mé-').pitch,'A#4');
assert.equal(notes(7,16,1).find(n=>n.word==='vi-').pitch,'F5');
assert.equal(notes(7,14,0).find(n=>n.pitch==='A5').word,'au');
const tied=[...notes(7,26,1).slice(-2),...notes(7,27,1).slice(0,10)];
assert.deepEqual(tied.filter(n=>n.duration===1.5).map(n=>n.word),['té','Il','vi-','vra','dans','l’é-']);
for(const v of voiceOptions(10)){
 const gap=timeline(10,-1,v,1).spans.find(n=>n.phrase===1&&n.pitch==='r');
 near(gap.end-gap.start,2.5);
}
assert.deepEqual(notes(10,3,4).slice(-6).map(n=>n.pitch),[...Array(5).fill('Gb3'),'Ab3']);
assert.deepEqual(notes(11,1,1).slice(-3).map(n=>[n.pitch,n.duration]),[['G4',1],['G4',1],['Ab4',.5]]);
for(const [v,pitch] of ['Db5','Bb4','Db4','Db4','Bb3','Bb3'].entries()){
 assert.deepEqual(notes(17,1,v).slice(0,5).map(n=>n.pitch),Array(5).fill(pitch));
}
// New voice parts checked against the printed chorus staves, at sounding pitch.
for(const [id,count] of [[6,5],[7,6],[10,6],[11,6],[14,5],[16,6]]){
 const voices=voiceOptions(id);
 assert.equal(voices.length,count);
 assert(voices.includes(2)&&voices.includes(4));
 for(const part of voices){
  const base=(id===16&&part>=2)?2:0;
  near(timeline(id,-1,part,1).total,timeline(id,-1,base,1).total);
 }
}
for(const v of [2,3]){
 assert.deepEqual(notes(11,1,v).slice(0,3).map(n=>n.pitch),['E4','F4','D4']);
 assert.equal(notes(11,2,v).filter(n=>n.word==='Si-').length,2);
}
for(const v of [0,1,3,7]){
 assert.equal(notes(10,4,v).at(-1).pitch,v===3?'A3':'A4');
 assert.equal(notes(10,5,v)[0].word,'Au');
}
assert.equal(notes(10,21,2)[1].pitch,'E4');
assert.equal(notes(14,2,4).filter(n=>n.word==='vœu').length,2);
assert.equal(notes(6,0,2)[0].pitch,'C4');
assert.equal(notes(6,0,4)[0].pitch,'F3');
for(const v of [2,3,4,5]){
 const rows=phrasesFor(16,-1,v);
 assert.equal(rows.filter(r=>r.role==='grands').length,2);
 const mercy=rows.find(r=>r.line===(v<4?6:7));
 assert.equal(parsePart(mercy.parts[v]).some(n=>n.word==='et'),v>3);
 const royal=phrasesFor(7,-1,v);
 assert.equal(royal.filter(r=>r.page===140).length,1);
 assert.equal(royal.at(-1).page,149);
}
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
  const ids=Array.from(displayed,r=>r.id);
  const sounded=new Set(phrasesFor(section,-1,voice).filter(r=>parsePart(r.parts[voice]).some(n=>n.pitch!=='r')).map(r=>r.line));
  assert.deepEqual(ids,[...sounded].sort((a,b)=>a-b),'Lyrics and piano differ for '+[section,voice]);
  for(let i=0;i<sections[section].lines.length;i++)assert.equal(!!lineScoreText(section,i),sounded.has(i),'Line speech mismatch');
 }
}
console.log('PASS: '+sections.length+' passages, '+rows+' piano rows, '+parts+' voice phrases, '+events+' pitched events. Accidentals, enharmonics, available-part alignment and fallback coverage checked.');
