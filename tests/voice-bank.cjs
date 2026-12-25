// Check every recording reference and the decoded PCM for all three voice settings.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file));
const fetch=async url=>{
 const file=url.split('?')[0];assert(/^audio\/(?:words|single|additions)\.(?:wav|mp3)$/.test(file));
 return new Response(read(file));
};
const context=vm.createContext({current:0,read:(k,d)=>d,lang:'fr',Blob,fetch});
const run=s=>vm.runInContext(s,context);
for(const file of ['data','music-data','score-repeats','playback','word-index','word-player','music'])run(read(file+'.js').toString());
(async()=>{
 for(const name of ['male','solo','mixed']){
  const solo=name==='solo',mixed=name==='mixed';
  context.setting=name;
  const index=run('voiceSet=setting;selectedIndex()');
  const mp3=Buffer.from(await run("fetchWordBank('mp3',setting)"));
  const wav=Buffer.from(await run("fetchWordBank('wav',setting)"));
  assert.equal(mp3.length,run("voiceSet==='mixed'?wordBankSize:maleSize"));
  assert.equal(wav.readUInt32LE(4),wav.length-8);
  assert.equal(wav.readUInt32LE(40),wav.length-44);
  if(!mixed){
   assert.deepEqual(mp3,Buffer.concat([read('audio/single.mp3'),read('audio/additions.mp3')]));
   assert.equal(run("Object.keys(readerIndex).length"),44);
   assert(run("Object.keys(readerIndex).every(k=>!soloIndex[k])"));
   const sources=read('audio/credits.html').toString();
   assert.equal((sources.match(/ · Bernard · /g)||[]).length,44);
  }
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
  assert.equal(all.filter(t=>!t.cues[0].gap).length,solo?112:mixed?155:156);
  assert.equal(all.filter(t=>!!t.cues[0].base).length,mixed?2:0);
  assert.equal(lines.length,258);
  if(name==='male'){
   assert.deepEqual(Array.from(all.filter(x=>x.cues[0].gap),x=>x.cues[0].term),['éboli']);
   const cues=lines.filter(x=>x.whole).flatMap(x=>x.list.cues);
   assert.equal(cues.length,1015);
   assert.equal(cues.filter(c=>!c.gap).length,1013);
   assert(lines.every(t=>t.list.cues.some(c=>!c.gap)));
  }
  assert(lines.every(t=>!t.whole||t.list.cues.some(c=>!c.gap)));
  for(const ext of ['mp3','wav']){
   context.ext=ext;context.bytes=new Uint8Array(ext==='mp3'?mp3:wav);
   const make=run('pronunciation=ext;wordBank=bytes;clipFile');
   for(const {list} of lines){
    const b=Buffer.from(await make(list).arrayBuffer());
    assert(list.cues.length&&list.voiceSet===name);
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
