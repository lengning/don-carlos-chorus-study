// Simulate actual viewport measurements and the two piano players' shared
// cursor without starting an audio output device.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let clock=0,frameId=0,offset=0,header=72,floatingTop=520,sticky=true,reduced=false;
let cardY=900,cardH=320,phraseY=1040,phraseH=50,cueY=1050;
const listeners={},frames=new Map(),positions=[];
const rect=(y,h)=>({top:y-offset,bottom:y-offset+h,height:h});
const card={querySelector:()=>phrase,getBoundingClientRect:()=>rect(cardY,cardH)};
const syllable={getBoundingClientRect:()=>rect(cueY,22)};
const phrase={closest:()=>card,querySelector:()=>syllable,getBoundingClientRect:()=>rect(phraseY,phraseH)};
const nodes={
 floatingFollow:{setAttribute(k,v){this[k]=v}},
 floatingTransport:{getBoundingClientRect:()=>({top:floatingTop})}
};
const document={hidden:false,querySelector:s=>s==='.top'?{getBoundingClientRect:()=>({bottom:header})}:card};
const window={get scrollY(){return offset},scrollX:0,innerHeight:690,
 getComputedStyle:()=>({position:sticky?'sticky':'static'}),
 requestAnimationFrame(fn){frames.set(++frameId,fn);return frameId},
 cancelAnimationFrame(id){frames.delete(id)},
 matchMedia:()=>({matches:reduced}),
 addEventListener(name,fn){listeners[name]=fn},
 scrollTo(x,y){offset=Math.max(0,Math.round(y));positions.push(offset)}
};
const ctx=vm.createContext({window,document,$:s=>nodes[s],read:(k,d)=>d,current:0,lang:'zh'});
const run=s=>vm.runInContext(s,ctx);
run(fs.readFileSync(__dirname+'/../music.js','utf8'));
const key=run('wireFollow();activeMusic={section:0,id:-1,follow:true,phrase:0,cue:0,running:true}');
const repaint=()=>run('paintFollow(activeMusic);followLyrics(activeMusic)');
function tick(){
 clock+=16;
 const pending=Array.from(frames.values());frames.clear();
 for(const cb of pending)cb(clock);
}
function finish(){for(let i=0;i<60&&frames.size;i++)tick();assert(!frames.size)}
const follow=()=>{repaint();finish()};
const inView=el=>{
 const box=el.getBoundingClientRect();
 assert(box.top>=(sticky?header:0)&&box.bottom<=floatingTop,JSON.stringify(box));
};
follow();inView(phrase);assert.equal(positions.length,1,'no long animated flyover');
cardH=110;cardY=offset+445;key.phrase=1;follow();inView(card);
assert(positions.length>15,'gentle short scroll');
assert(positions.every((p,i)=>!i||p>=positions[i-1]),'no backward movement between lines');
const writes=positions.length;
for(let n=0;n<12;n++){key.cue=n;follow()}
assert.equal(positions.length,writes,'no movement for syllables already in view');
cardH=1280;phraseY=1970;key.phrase=3;follow();inView(phrase);
const late=offset;
phraseY=1040;key.phrase=1;follow();inView(phrase);assert(offset<late,'return to reprise');
sticky=false;floatingTop=192;phraseH=310;cueY=1310;listeners.resize();finish();inView(syllable);
reduced=true;cueY=1100;const start=positions.length;follow();inView(syllable);
assert.equal(positions.length,start+1,'reduced motion');
reduced=false;cueY=1300;repaint();tick();tick();
const touch={type:'touchmove',target:{closest:()=>null}};
listeners.touchmove(touch);const manual=offset;finish();follow();assert.equal(offset,manual);
assert.equal(nodes.floatingFollow['aria-pressed'],'false');
nodes.floatingFollow.onclick();finish();inView(syllable);
assert.equal(nodes.floatingFollow['aria-pressed'],'true');
listeners.touchmove({...touch,target:{closest:()=>true}});assert(key.follow,'transport gesture');
cueY=1060;repaint();tick();key.running=false;const paused=offset;follow();assert.equal(offset,paused);
key.running=true;key.id=2;follow();assert.equal(offset,paused);assert(nodes.floatingFollow.hidden);
key.id=-1;key.section=1;follow();assert.equal(offset,paused);
key.section=0;repaint();tick();run('activeMusic=null');finish();assert.equal(offset,paused);
console.log('PASS: whole-passage follow, repeated lines, small screens, reduced motion, manual override and stop.');
