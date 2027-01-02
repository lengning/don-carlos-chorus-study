// Exercise both playback styles and examine actual PCM over every word cue.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file));
const fetch=async url=>{
 const file=url.split('?')[0];assert(/^audio\/(?:bernard|uprising)\.(?:wav|mp3)$/.test(file));
 return new Response(read(file));
};
const context=vm.createContext({current:0,read:(k,d)=>d,lang:'fr',Blob,fetch});
const run=s=>vm.runInContext(s,context);
for(const file of ['data','music-data','score-repeats','playback','word-index','word-player','music'])run(read(file+'.js').toString());
function checkAudio(bytes,term){
 let voiced=0,quiet=0,longest=0;
 for(let k=0;k<bytes.length-1;k+=2){
  if(Math.abs(bytes.readInt16LE(k))>300){voiced++;quiet=0}
  else {quiet++;longest=Math.max(quiet,longest)}
 }
 assert(voiced>90,term+' is silent');
 return longest/24000;
}
(async()=>{
 const mp3=Buffer.from(await run("fetchWordBank('mp3')"));
 const wav=Buffer.from(await run("fetchWordBank('wav')"));
 assert.equal(run('voiceSet'),'flow');
 assert.equal(mp3.length,run('wordBankSize'));
 assert.equal(wav.length,44+6*mp3.length);
 assert.equal(wav.readUInt32LE(4),wav.length-8);
 assert.equal(wav.readUInt32LE(40),wav.length-44);
 const [start,len]=run('wordIndex.bonjour');
 assert.deepEqual(mp3.subarray(start,start+len),read('audio/bonjour.mp3'));
 const sources=read('audio/credits.html').toString().split('<hr>')[0];
 const index=run('wordIndex'),phrases=run('joinedIndex'),uprising=run('uprisingIndex');
 assert.equal(Object.keys(uprising).length,21);
 for(const w of Object.keys(index))assert(sources.includes('<b>'+w+'</b> · Bernard · '),w);
 assert(!sources.includes('Vion Nicolas'));
 const [space,bytes]=run('breath');
 for(let i=44+6*space;i<44+6*(space+bytes);i+=2)assert(Math.abs(wav.readInt16LE(i))<300,'Punctuation spacer contains speech');
 let longest=0;
 for(const [term,[at,size,marks=[]]] of [...Object.entries(index),...Object.entries(phrases),...Object.entries(uprising)]){
  assert(at>=0&&size>0&&at+size<=mp3.length&&at%192===0&&size%192===0,term);
  for(let n=at;n<at+size;n+=192)assert.equal(mp3.readUInt16BE(n),0xfff3);
  assert.equal(marks.length,term.split(' ').length-1);
  const data=wav.subarray(44+6*at,44+6*(at+size));
  const gap=checkAudio(data,term);
  assert(gap<.30,term+' has an unexpected pause of '+gap+' s');
  longest=Math.max(longest,gap);
 }
 console.log('PASS: both diction banks,',Object.keys(phrases).length,'timed phrases. Longest quiet interval inside a clip (ms):',Math.round(longest*1000));
 for(const style of ['flow','study']){
  context.style=style;
  const {lines,all}=run(`(() => {
   voiceSet=style;
   let lines=[],all=Object.keys(dict).map(w=>clipList(w));
   for(current=0;current<sections.length;current++)for(musicVoice of voiceOptions()){
    if(!studyLines().every(({id})=>phrasesFor(current,id).length))throw Error('Missing piano on a visible line');
    if(current===10&&musicVoice===2&&/traînant|désespoir|condamné/i.test(wholeScoreText()))throw Error('Tenor I is reading another part');
    const skipped=practiceRows().filter(r=>!hasRecording(r.spoken));
    const gap=current===10&&[0,1,7,4].includes(musicVoice);
    if(skipped.length!==(gap?1:0)||skipped.some(r=>!r.spoken.includes('sanglant')))throw Error('Unexpected missing diction');
    const texts=[wordPassage().text,...practiceRows().map(r=>r.spoken).filter(hasRecording)];
    if(!gap&&texts[0]!==wholeScoreText())throw Error('Audio text differs from part');
    if(current===16&&musicVoice>=2&&wordPassage().clips.some(([offset])=>offset!==breath[0]&&offset<bernardSize))throw Error('Voice switched inside male part');
    if(current===1&&!texts[0].includes('bruire'))throw Error('Spoken spelling at p. 34');
    if(current===7&&musicVoice===0&&!/au Roi! honneur au Roi! Honneur au Roi/.test(texts[0]))throw Error('Missing au at p. 140');
    if(current===7&&musicVoice===1&&!texts[0].includes('partout partout'))throw Error('Repeated partout at p. 133');
    if(current===11)for(const text of [texts[0],texts[3]]){
     if((text.match(/Sire/g)||[]).length!==2)throw Error('Missing Sire at pp. 172–173');
    }
    lines.push(...texts.map((s,i)=>({section:current,part:musicVoice,list:clipList(s),whole:i===0,terms:words(s).map(key).map(w=>wordParts[w]||w)})));
   }
   return {lines,all};
  })()`);
  assert.equal(all.length,164);
  assert(all.every(t=>t.clips.length===1&&t.cues.length===1&&t.clips[0][0]!==space));
  assert.equal(lines.length,585);
  assert.equal(lines.filter(x=>x.whole).length,85);
  const full=lines.filter(x=>x.whole),cues=full.flatMap(x=>x.list.cues);
  assert.equal(cues.length,2305);
  assert.equal(cues.filter(c=>c.term==='éboli').length,2);
  const seen=new Set();
  for(const {list,terms,section,part} of lines){
   assert.deepEqual(Array.from(list.cues,c=>c.term),Array.from(terms));
   assert.equal(list.cues.at(-1).end,list.duration);
   assert.equal(list.voiceSet,style);
   const spoken=list.clips.filter(([at])=>at!==space);
   if(style==='study')assert.equal(spoken.length,terms.length);
   else{
    // New divisi variants may need several consecutive recorded groups.
    if(!([7,10,14,16].includes(section)))assert.equal(spoken.length,list.text.split(/[,;:!?.…]+/).filter(s=>s.trim()).length,list.text);
    assert(spoken.length<=terms.length);
    spoken.forEach(([at,length])=>seen.add(at+':'+length));
   }
  }
  if(style==='flow')assert(Object.values(phrases).every(([offset,length])=>seen.has(offset+':'+length)));
  for(const ext of ['mp3','wav']){
   context.ext=ext;context.bytes=new Uint8Array(ext==='mp3'?mp3:wav);
   const make=run('pronunciation=ext;wordBank=bytes;clipFile');
   for(const list of [...lines.map(item=>item.list),...all]){
    const b=Buffer.from(await make(list).arrayBuffer());
    assert(Math.abs((ext==='wav'?(b.length-44)/48000:b.length/8000)-list.duration)<.00001);
    if(ext==='wav'){
     assert.equal(b.readUInt32LE(40),b.length-44);
     assert.equal(b.readUInt32LE(24),24000);
     let pos=44;
     for(const {term,end} of list.cues){
      const next=44+2*Math.round(end*24000);
      assert(next>pos);
      checkAudio(b.subarray(pos,next),term);
      pos=next;
     }
    }else{
     assert.equal(b.length%192,0);
     for(let k=0;k<b.length;k+=192)assert.equal(b.readUInt16BE(k),0xfff3);
    }
   }
  }
  console.log('PASS:',style,'MP3 and WAV,',all.length,'glossary words,',full.length,'passage and',lines.length-full.length,'line variants,',cues.length,'passage cues. No silent words.');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
