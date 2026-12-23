// Play the existing recorded piano samples on devices without Web Audio.
// WAV copies use a standard 44-byte PCM header and need no codec or decoder API.
// Both players share the same timing, pitch, rests, voice selection and highlighting.
const mediaRate=22050;
let mediaSamples=null,mediaRequest=null;
function parseSample(data,anchor){
 const h=new DataView(data);
 if(h.byteLength<46||h.getUint32(0)!==0x52494646||h.getUint32(8)!==0x57415645||
    h.getUint16(20,true)!==1||h.getUint16(22,true)!==1||h.getUint32(24,true)!==mediaRate||
    h.getUint16(34,true)!==16||h.getUint32(36)!==0x64617461||h.getUint32(40,true)!==data.byteLength-44)
  throw Error('Invalid piano recording');
 return {midi:anchor.midi,pcm:new Int16Array(data,44),header:data.slice(0,44)};
}
function requestSamples(){
 if(!mediaRequest){
  const load=anchors.map(a=>readSample(a.name,'wav').then(data=>parseSample(data,a)));
  mediaRequest=Promise.all(load).then(items=>{mediaSamples=items;return items}).catch(e=>{mediaRequest=null;throw e});
 }
 return mediaRequest;
}
function warmMedia(){try{requestSamples().catch(()=>{})}catch(e){}}
function sampleTrack(timeline,samples){
 const {floor,round,min,max}=Math;
 const frames=Math.ceil(timeline.total*mediaRate);
 const pcm=new Int16Array(frames);
 for(const span of timeline.spans){
  if(span.pitch==='r')continue;
  const clip=sampleFor(samples,span.pitch);
  const source=clip.anchor.pcm,ratio=clip.ratio;
  const from=Math.round(span.start*mediaRate),to=Math.round(span.end*mediaRate);
  const release=Math.min(.16,Math.max(.035,(span.end-span.start)*.18));
  const fade=Math.max(from,to-Math.round(release*mediaRate));
  const end=Math.min(frames,to+Math.round(.035*mediaRate));
  for(let i=from;i<end;i++){
   const pos=(i-from)*ratio,j=floor(pos);
   if(j+1>=source.length)break;
   const value=source[j]+(source[j+1]-source[j])*(pos-j);
   const gain=i<=fade ? .65 : .65*(end-i)/(end-fade);
   pcm[i]=max(-32768,min(32767,round(pcm[i]+gain*value)));
  }
 }
 const header=samples[0].header.slice(0),view=new DataView(header);
 view.setUint32(4,36+pcm.byteLength,true);view.setUint32(40,pcm.byteLength,true);
 return new Blob([header,pcm],{type:'audio/wav'});
}
function playThroughMedia(key,gen){
 const valid=()=>activeMusic===key&&key.generation===gen;
 const fail=err=>{
  if(!valid())return;
  pauseMusic(key);
  if(err&&err.name==='NotAllowedError'){notify(deviceCopy[lang].ready);return}
  stopMusic();notify(musicCopy[lang].error);
 };
 const start=items=>{
  if(!valid())return;
  try{
   if(!key.media){
    const media=new Audio();key.media=media;
    media.preload='auto';media.setAttribute('playsinline','');
    media.src=URL.createObjectURL(sampleTrack(key.timeline,items));
   }
   const media=key.media;
   let clock=media.currentTime,advanced=performance.now();
   const tick=()=>{
    if(!valid()||!key.running)return;
    if(clock!==media.currentTime){clock=media.currentTime;advanced=performance.now()}
    else if(performance.now()-advanced>3500){fail();return}
    syncMusic(key,musicPosition(key));
    musicTimer=setTimeout(tick,55);
   };
   media.onplaying=()=>{
    if(!valid()||key.running)return;
    clearTimeout(musicTimer);key.loading=false;key.running=true;advanced=performance.now();
    paintMusic();tick();
   };
   media.onerror=fail;
   media.onpause=()=>{if(valid()&&key.running&&media.paused&&!media.ended)pauseMusic(key)};
   media.onended=()=>{
    if(!valid())return;
    clearTimeout(musicTimer);key.running=false;key.loading=false;
    key.position=key.timeline.total;updateMusicCursor(key,key.position);paintMusic();
   };
   media.loop=musicLoop;
   if(key.position||media.currentTime)media.currentTime=key.position;
   const pending=media.play();
   if(pending&&pending.catch)pending.catch(fail);
  }catch(e){fail(e)}
 };
 musicTimer=setTimeout(fail,12000);
 // Keep play() in the tap when the samples are already cached.
 if(key.media||mediaSamples)start(mediaSamples);
 else try{requestSamples().then(start,fail)}catch(e){fail(e)}
}
