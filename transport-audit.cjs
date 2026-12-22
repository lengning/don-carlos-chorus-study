// State-machine and timing tests. Web Audio / browser speech are stubbed,
// so these run without installing a browser or requiring live audio output.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let clock=0,seq=0;const timers=new Map(),scheduled=[],utterances=[];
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
const synth={cancel(){},speak(u){utterances.push(u);u.onstart?.()}};
const context=vm.createContext({read:(k,d)=>d,current:7,lang:'en',rate:.75,document:fakeDom,$:()=>null,window:{AudioContext:Audio,SpeechSynthesisUtterance:Speech},SpeechSynthesisUtterance:Speech,synth,voices:[],utterance:null,playing:null,loadVoices(){},paintPlaying(){},notify(s){throw Error(s)},t:()=>({playAll:'Speech',noVoice:'no voice',voiceError:'voice error'}),
 performance:{now:()=>clock*1000},setTimeout(fn){const id=++seq;timers.set(id,fn);return id},clearTimeout(id){timers.delete(id)},fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
const run=s=>vm.runInContext(s,context);
for(const path of ['data.js','music-data.js','score-repeats.js','music.js'])run(fs.readFileSync(__dirname+'/'+path,'utf8'));
run('function halt(){stopWholeSpeech();stopMusic();playing=null;synth.cancel()}');
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
const advance=n=>{clock+=n;const tasks=[...timers];timers.clear();for(const[,fn]of tasks)fn()};
(async()=>{
 let count=0;
 for(let section=0;section<19;section++){
  for(const voice of run('voiceOptions('+section+')'))for(const speed of [.6,.75,1]){
   const timeline=run('pianoTimeline('+section+',-1,'+voice+','+speed+')');
   assert(timeline.total>0);assert(timeline.spans.every(x=>x.end>x.start));
   assert(timeline.spans.every((x,i)=>!i||x.start>=timeline.spans[i-1].end-1e-8));count++;
  }
 }
 assert(Math.abs(run('pianoTimeline(7,-1,0,.75).total*.75-pianoTimeline(7,-1,0,1).total'))<1e-6);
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
 run('halt();toggleWholeSpeech()');assert(run('wholeSpeech.running'));advance(5);run('pauseWholeSpeech()');const s=run('wholeSpeech.position');advance(4);assert.equal(run('speechPosition(wholeSpeech)'),s);
 run('seekSpeech(6,false)');assert.equal(run('wholeSpeech.position'),6);run('toggleWholeSpeech()');assert(run('wholeSpeech.running'));
 assert(utterances.at(-1).text.length<utterances[0].text.length,'speech should restart at the selected word');
 utterances.at(-1).onend();assert.equal(run('wholeSpeech.position'),run('wholeSpeech.timeline.total'));
 run('halt()');assert.equal(run('floatingKind()'),null);
 console.log('PASS: '+count+' voice/tempo timelines; piano pause, seek, resume, replay, line-to-passage switching, lyric cursor, end; speech pause, seek, resume and close.');
})().catch(e=>{console.error(e);process.exitCode=1});
