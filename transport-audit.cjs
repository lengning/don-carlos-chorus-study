// State-machine and timing tests. Web Audio / browser speech are stubbed,
// so these run without installing a browser or requiring live audio output.
require('./tests/follow.cjs');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let clock=0,seq=0;const timers=new Map(),scheduled=[],utterances=[];
let speechQueue=[],cancelCount=0,speechErrors=[],autoStart=true;
const fakeDom={querySelectorAll:()=>[],querySelector:()=>null,body:{classList:{toggle(){}}}};
class Audio {
 constructor(){this.destination={};}
 get currentTime(){return clock}
 resume(){return Promise.resolve()}
 decodeAudioData(){return Promise.resolve({duration:3})}
 createBufferSource(){const x={playbackRate:{value:1},connect(){},start(when){x.when=when},stop(end){x.end=end;if(end===undefined)x.canceled=true}};scheduled.push(x);return x}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}}
}
class Speech {constructor(text){this.text=text}}
const synth={
 get speaking(){return !!speechQueue.length},get pending(){return speechQueue.length>1},
 cancel(){cancelCount++;const old=speechQueue;speechQueue=[];for(const u of old)u.onerror?.({error:'canceled'})},
 speak(u){assert(u.text.length<=85,'avoid long mobile utterances');utterances.push(u);speechQueue.push(u);if(speechQueue.length===1&&autoStart)u.onstart?.()}
};
function completeSpeech(){const u=speechQueue.shift();if(!u)return;clock+=.25;u.onend?.();speechQueue[0]?.onstart?.()}

const context=vm.createContext({read:(k,d)=>d,current:7,lang:'en',rate:.75,document:fakeDom,$:()=>null,window:{AudioContext:Audio,SpeechSynthesisUtterance:Speech},SpeechSynthesisUtterance:Speech,synth,voices:[],utterance:null,playing:null,loadVoices(){},paintPlaying(){},notify(s){speechErrors.push(s)},t:()=>({playAll:'Speech',noVoice:'no voice',voiceError:'voice error'}),
 performance:{now:()=>clock*1000},setTimeout(fn){const id=++seq;timers.set(id,fn);return id},clearTimeout(id){timers.delete(id)},fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
const run=s=>vm.runInContext(s,context);
for(const path of ['data.js','music-data.js','score-repeats.js','playback.js','word-index.js','word-player.js','music.js'])run(fs.readFileSync(__dirname+'/'+path,'utf8'));
run('wordMode=false;function halt(){stopWholeSpeech();stopMusic();playing=null;cancelBrowserSpeech()}');
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
const advance=n=>{clock+=n;const tasks=[...timers];timers.clear();for(const[,fn]of tasks)fn()};
(async()=>{
 const pianoSpeeds=Array.from(run('pianoRates'));
 assert.deepEqual(pianoSpeeds,[.6,.75,1,1.25,1.5]);
 const timelineFor=run('pianoTimeline');
 let count=0;
 for(let section=0;section<19;section++){
  for(const voice of run('voiceOptions('+section+')')){
   const whole=timelineFor(section,-1,voice,1);
   const rows=run('practiceRows')(section,voice);
   const normalize=run('practiceSpelling');
   const ids=[-1,...rows.map(row=>row.id)];
   assert.deepEqual(Array.from(rows,r=>r.group.map(p=>p.index)).flat(),Array.from(new Set(whole.spans.map(s=>s.phrase))));
   for(const row of rows){
    assert.equal(normalize(row.line.fr),normalize(row.spoken),'display and pronunciation must match');
    const single=timelineFor(section,row.id,voice,1);
    assert.deepEqual(Array.from(new Set(single.spans.map(s=>s.phrase))),Array.from(row.group,p=>p.index));
   }
   for(const id of ids){
    const normal=timelineFor(section,id,voice,1);
    for(const speed of pianoSpeeds){
     const timeline=timelineFor(section,id,voice,speed);
     assert(timeline.total>0);
     assert(Math.abs(timeline.total*speed-normal.total)<1e-6);
     assert.equal(timeline.spans.length,normal.spans.length);
     timeline.spans.forEach((span,i)=>{
      const reference=normal.spans[i];
      assert(span.end>span.start&&(!i||span.start>=timeline.spans[i-1].end-1e-8));
      assert(Math.abs(span.start*speed-reference.start)<1e-6);
      assert(Math.abs(span.end*speed-reference.end)<1e-6);
      for(const k of ['line','pitch','cue','phrase'])assert.equal(span[k],reference[k]);
     });
     count++;
    }
   }
  }
 }
 run('playMusic(-1)');await settle();assert.equal(run('activeMusic.running'),true);
 advance(9);const p=run('musicPosition(activeMusic)');assert(Math.abs(p-8.955)<1e-6);
 run('pauseMusic()');assert.equal(run('activeMusic.running'),false);advance(5);assert.equal(run('musicPosition(activeMusic)'),p);
 assert(scheduled.every(x=>x.canceled),'pause must stop all scheduled notes');
 run('seekPiano(3,false,true)');assert.equal(run('activeMusic.position'),3);assert(Number.isInteger(run('activeMusic.phrase')));
 run('resumeMusic()');await settle();assert.equal(run('activeMusic.running'),true);
 advance(1);assert.equal(run('musicPosition(activeMusic)')>3.9,true);
 run('seekPiano(6,true,true)');await settle();assert.equal(run('activeMusic.running'),true);assert.equal(run('activeMusic.position'),6);
 run('seekPiano(activeMusic.timeline.total,false,true)');assert.equal(run('activeMusic.position'),run('activeMusic.timeline.total'));assert(!run('activeMusic.running'));
 run('resumeMusic()');await settle();assert.equal(run('activeMusic.position'),0);
 advance(1e4);assert.equal(run('activeMusic.position'),run('activeMusic.timeline.total'));assert(!run('activeMusic.running'));
 run('halt();playMusic(4)');await settle();assert.equal(run('activeMusic.id'),4);
 run('seekPiano(1,false,false)');assert.equal(run('activeMusic.id'),-1);
 // All available passage and voice variants: chunking must preserve every word.
 let speechVariants=0;
 for(let section=0;section<19;section++){
  run('current='+section);
  for(const voice of run('voiceOptions()'))for(const speed of [.6,.75,1]){
   run('musicVoice='+voice+';rate='+speed);
   const timeline=run('speechTimeline(wholeScoreText(),rate)');
   const chunks=run('speechChunks(speechTimeline(wholeScoreText(),rate),0)');
   assert.equal(chunks.map(c=>c.text).join(' ').trim().replace(/\s+/g,' '),timeline.text.trim().replace(/\s+/g,' '));
   assert(chunks.every(c=>c.text.length<=85&&c.end>c.start));
   speechVariants++;
  }
 }
 run('current=7;musicVoice=0;rate=.75;halt()');
 const idleCancels=cancelCount;
 run('toggleWholeSpeech()');assert(run('wholeSpeech.running'));assert.equal(cancelCount,idleCancels,'do not cancel an idle synthesis engine');
 assert(speechQueue.length>1,'all short phrases queued from the initial gesture');
 const originalStart=speechQueue[0].text;
 advance(2);completeSpeech();assert(run('wholeSpeech.running'),'first chunk must advance, not end the passage');
 assert(run('wholeSpeech.position')>0);advance(2);
 run('pauseWholeSpeech()');const pos=run('wholeSpeech.position');advance(4);assert.equal(run('speechPosition(wholeSpeech)'),pos);
 assert.equal(speechQueue.length,0,'pause clears scheduled phrases');
 run('seekSpeech(12,false)');assert.equal(run('wholeSpeech.position'),12);run('toggleWholeSpeech()');assert(run('wholeSpeech.running'));
 assert.notEqual(speechQueue[0].text,originalStart,'seek should restart at the selected word');
 while(speechQueue.length)completeSpeech();assert.equal(run('wholeSpeech.position'),run('wholeSpeech.timeline.total'));
 run('toggleWholeSpeech()');assert.equal(run('wholeSpeech.position'),0,'replay restarts from beginning');run('halt()');assert.equal(run('floatingKind()'),null);
 // Silent engine: the clock must not move and the watchdog must report the issue.
 autoStart=false;run('toggleWholeSpeech()');advance(5);assert.equal(run('speechPosition(wholeSpeech)'),0);
 advance(8);assert(!run('wholeSpeech.running'));assert.match(speechErrors.pop(),/MP3.*WAV/);
 assert.equal(speechQueue.length,0);
 autoStart=true;run('toggleWholeSpeech()');assert(run('wholeSpeech.running'));
 const faulty=speechQueue[0];faulty.onerror({error:'synthesis-failed'});assert(!run('wholeSpeech.running'));assert.match(speechErrors.pop(),/MP3.*WAV/);
 run('halt()');assert.equal(run('floatingKind()'),null);
 assert.equal(speechErrors.length,0);
 // A sole network voice must not send users looking for a nonexistent alternative.
 for(const locale of ['zh','en','fr']){
  run('lang='+JSON.stringify(locale));
  assert(run("voiceIssue=true;speechProblem(deviceCopy[lang],[{localService:false}])===deviceCopy[lang].remote"));
  assert(run("speechProblem(deviceCopy[lang],[{localService:true}])===deviceCopy[lang].single"));
  assert(run("voiceIssue='not-allowed';speechProblem(deviceCopy[lang],[])===deviceCopy[lang].denied"));
  assert(run("voiceIssue=false;speechProblem(deviceCopy[lang],[])===''"));
 }

 console.log('PASS: '+count+' voice/tempo timelines; piano pause, seek, resume, replay, line-to-passage switching, lyric cursor, end; speech: '+speechVariants+' passage/voice/speed variants; queue, pause, seek, resume, replay, full completion, silent-engine detection and close.');
})().catch(e=>{console.error(e);process.exitCode=1});
