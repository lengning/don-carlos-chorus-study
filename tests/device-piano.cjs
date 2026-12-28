// Check that the device-media player uses the same tuning, duration, rests
// and recorded anchors as the existing Web Audio player.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..'),c=vm.createContext({read:(k,v)=>v,current:0,lang:'en',Blob});
const run=s=>vm.runInContext(s,c);
for(const file of ['data','music-data','score-repeats','playback','piano-media','music'])run(fs.readFileSync(path.join(base,file+'.js'),'utf8'));
const {anchors,mediaRate,parseSample,sampleFor,sampleTrack,voiceOptions,pianoTimeline}=run('({anchors,mediaRate,parseSample,sampleFor,sampleTrack,voiceOptions,pianoTimeline})');
const clips=anchors.map(a=>{
 const wav=fs.readFileSync(path.join(base,'audio','piano-'+a.name+'.wav'));
 return parseSample(wav.buffer.slice(wav.byteOffset,wav.byteOffset+wav.length),a);
});
assert.throws(()=>parseSample(new ArrayBuffer(50),anchors[0]),/Invalid/);
(async()=>{
 let count=0;
 for(let i=0;i<19;i++)for(const voice of voiceOptions(i))for(const rate of run('pianoRates')){
  const timeline=pianoTimeline(i,-1,voice,rate);
  const track=sampleTrack(timeline,clips);
  const data=await track.arrayBuffer();
  const media=parseSample(data,anchors[0]);
  assert(Math.abs(media.pcm.length/mediaRate-timeline.total)<.00005);
  let heard=false;
  for(const span of timeline.spans){
   const frame=Math.round(span.start*mediaRate);
   const end=Math.round(span.end*mediaRate);
   if(span.pitch==='r'){
    const quiet=media.pcm.subarray(frame+Math.ceil(.04*mediaRate),end);
    assert(!quiet.some(x=>x!==0),'Unintended sound during rest');
    continue;
   }
   const a=sampleFor(anchors,span.pitch),b=sampleFor(clips,span.pitch);
   assert.equal(a.anchor.midi,b.anchor.midi);
   assert.equal(a.ratio,b.ratio);
   const block=media.pcm.subarray(frame,Math.min(end,frame+mediaRate/4));
   if(block.some(x=>Math.abs(x)>50))heard=true;
  }
  assert(heard,'Empty piano track '+[i,voice,rate]);
  count++;
 }
 console.log('PASS:',count,'device-player tracks. PCM sample headers, tuning, non-silence, duration and rests.');
})().catch(e=>{console.error(e);process.exitCode=1});
