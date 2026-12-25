// Check every recording reference and the decoded PCM for both voice sets.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file));
const context=vm.createContext({current:0,read:(k,d)=>d,lang:'fr',Blob});
const run=s=>vm.runInContext(s,context);
for(const file of ['data','music-data','score-repeats','playback','word-index','word-player','music'])run(read(file+'.js').toString());
(async()=>{
 for(const name of ['single','words']){
  const solo=context.solo=name==='single';
  const mp3=read('audio/'+name+'.mp3'),wav=read('audio/'+name+'.wav');
  const index=run('oneSpeaker=solo;selectedIndex()');
  assert.equal(mp3.length,run('oneSpeaker?soloSize:wordBankSize'));
  assert.equal(wav.length,44+6*mp3.length);
  for(const [term,[at,size]] of Object.entries(index)){
   assert(at>=0&&size>0&&at+size<=mp3.length&&at%192===0&&size%192===0,term);
   for(let n=at;n<at+size;n+=192)assert.equal(mp3.readUInt16BE(n),0xfff3);
   const data=wav.subarray(44+6*at,44+6*(at+size));
   let voiced=0;
   for(let i=0;i<data.length;i+=2)if(Math.abs(data.readInt16LE(i))>300)voiced++;
   if(term==='_pause')assert.equal(voiced,0);
   else assert(voiced>150,term);
  }
  if(solo){
   const [start,len]=index.bonjour;
   assert.deepEqual(mp3.subarray(start,start+len),read('audio/bonjour.mp3'));
   const sources=read('audio/credits.html').toString().split('</details>')[0];
   assert.equal((sources.match(/ · Vion Nicolas · /g)||[]).length,Object.keys(index).length-2);
  }
  const {lines,all}=run(`(() => {
   let lines=[],all=Object.keys(dict).map(w=>clipList(w));
   for(current=0;current<sections.length;current++)for(musicVoice of voiceOptions()){
    const texts=[wholeScoreText(),...sections[current].lines.map((l,i)=>lineScoreText(current,i))];
    lines.push(...texts.map((s,i)=>({list:clipList(s),whole:i===0})));
   }
   return {lines,all};
  })()`);
  assert.equal(all.length,157);
  assert.equal(all.filter(t=>!t.cues[0].gap).length,solo?106:155);
  assert.equal(all.filter(t=>!!t.cues[0].base).length,solo?0:2);
  assert.equal(lines.length,258);
  assert(lines.every(t=>!t.whole||t.list.cues.some(c=>!c.gap)));
  for(const ext of ['mp3','wav']){
   context.ext=ext;context.bytes=new Uint8Array(ext==='mp3'?mp3:wav);
   const make=run('pronunciation=ext;wordBank=bytes;clipFile');
   for(const {list} of lines){
    const b=Buffer.from(await make(list).arrayBuffer());
    assert(list.cues.length&&list.oneSpeaker===solo);
    assert(Math.abs((ext==='wav'?(b.length-44)/48000:b.length/8000)-list.duration)<.00001);
    if(ext==='wav'){
     assert.equal(b.readUInt32LE(40),b.length-44);
     assert.equal(b.readUInt32LE(24),24000);
     assert.equal(b.subarray(44).some(x=>x!==0),list.cues.some(x=>!x.gap));
    }else{
     assert.equal(b.length%192,0);
     for(let k=0;k<b.length;k+=192)assert.equal(b.readUInt16BE(k),0xfff3);
    }
   }
  }
  console.log('PASS:',name,'MP3 and WAV. All glossary entries and',lines.length,'passage and line variants checked.');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
