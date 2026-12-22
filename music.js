// Standalone sectional practice audio. Piano is sampled from a GM soundfont.
const musicCopy = {
 zh:{title:'钢琴跟唱',part:'声部',one:'第一女高音 · Soprano I',two:'第二女高音 · Soprano II',tempo:'练习速度',play:'播放钢琴',stop:'停止钢琴',repeat:'循环',excerpt:'谱面入句节选',shared:'此处两个声部同音',description:'独立声部示范，按节选谱面录入音高与节奏；不含整段伴奏。速度用于练习，未模拟指挥的速度变化。音符为手工录入初稿，请以原谱为准。',error:'钢琴音频无法播放，请再点一次播放。',ready:'',paused:'已停止'},
 en:{title:'Piano rehearsal',part:'Voice',one:'Soprano I',two:'Soprano II',tempo:'Practice speed',play:'Play piano',stop:'Stop piano',repeat:'Loop',excerpt:'Score excerpt · entrance',shared:'Both voices sing in unison here',description:'Individual voice parts, with pitches and rhythms transcribed from the indicated score excerpt. Not a full accompaniment; expressive tempo changes are not reproduced. Draft transcription; consult the score.',error:'Audio could not play. Please tap play again.',ready:'',paused:'Stopped'},
 fr:{title:'Répétition au piano',part:'Pupitre',one:'Soprano I',two:'Soprano II',tempo:'Vitesse de travail',play:'Écouter le piano',stop:'Arrêter le piano',repeat:'Boucle',excerpt:'Extrait de la partition · entrée',shared:'Les deux voix sont à l’unisson ici',description:'Pupitres séparés, hauteurs et rythmes transcrits de l’extrait indiqué. Ce n’est pas un accompagnement complet ; les variations expressives de tempo ne sont pas reproduites. Transcription provisoire ; se reporter à la partition.',error:'Lecture impossible. Réessayez.',ready:'',paused:'Arrêté'}
};
let musicVoice=Number(read('music-voice',0))===1?1:0;
let musicRate=Number(read('music-rate',0.75));if(![0.6,0.75,1].includes(musicRate))musicRate=.75;
let musicLoop=Boolean(read('music-loop',false));
let activeMusic=null;
const player=new Audio();
player.preload='none';
player.preservesPitch=true;player.webkitPreservesPitch=true;
function musicPanel(){
 const m=musicCopy[lang], clips=musicClips[current];
 if(!clips?.length)return '';
 return '<section class="music-panel" aria-label="'+safe(m.title)+'"><div class="music-heading"><div><h2><span aria-hidden="true">♫</span> '+safe(m.title)+'</h2><p>'+safe(m.excerpt)+'</p></div><label class="music-loop"><input id="musicLoop" type="checkbox" '+(musicLoop?'checked':'')+'> '+safe(m.repeat)+'</label></div><div class="music-controls"><label>'+safe(m.part)+' <select id="musicVoice"><option value="0" '+(musicVoice===0?'selected':'')+'>'+safe(m.one)+'</option><option value="1" '+(musicVoice===1?'selected':'')+'>'+safe(m.two)+'</option></select></label><label>'+safe(m.tempo)+' <select id="musicRate">'+[.6,.75,1].map(r=>'<option value="'+r+'" '+(musicRate===r?'selected':'')+'>'+r+'×</option>').join('')+'</select></label></div><div class="music-clips">'+clips.map((cl,i)=>'<div class="music-clip"><div class="music-clip-copy"><strong lang="fr">'+safe(cl.label)+'</strong><small>p. '+safe(cl.page)+(cl.shared?' · '+safe(m.shared):'')+'</small></div><button type="button" class="music-play" data-music="'+i+'">▶ '+safe(m.play)+'</button><div class="music-track" aria-hidden="true"><div data-music-progress="'+i+'"></div></div></div>').join('')+'</div><p class="music-note">'+safe(m.description)+'</p></section>';
}
function paintMusic(){
 const m=musicCopy[lang];
 document.querySelectorAll('[data-music]').forEach(btn=>{
   const isActive=activeMusic?.section===current&&activeMusic?.clip===Number(btn.dataset.music);
   btn.classList.toggle('is-playing',isActive);btn.textContent=isActive?'■ '+m.stop:'▶ '+m.play;
   btn.setAttribute('aria-pressed',String(isActive));
 });
 document.querySelectorAll('[data-music-progress]').forEach(bar=>{
   const isActive=activeMusic?.section===current&&activeMusic?.clip===Number(bar.dataset.musicProgress);
   bar.style.width=isActive&&Number.isFinite(player.duration)?Math.min(100,100*player.currentTime/player.duration)+'%':'0%';
 });
}
function stopMusic(){
 activeMusic=null;player.pause();try{player.currentTime=0}catch{}paintMusic();
}
function playMusic(i){
 const clip=musicClips[current]?.[i];if(!clip)return;
 if(activeMusic?.section===current&&activeMusic?.clip===i){stopMusic();return}
 halt();
 const key={section:current,clip:i,voice:musicVoice};
 activeMusic=key;player.src=clip.files[musicVoice];player.playbackRate=musicRate;player.defaultPlaybackRate=musicRate;player.loop=musicLoop;player.preservesPitch=true;player.webkitPreservesPitch=true;
 paintMusic();
 player.play().catch(()=>{if(activeMusic===key){stopMusic();notify(musicCopy[lang].error)}});
}
player.addEventListener('ended',stopMusic);
player.addEventListener('timeupdate',paintMusic);
player.addEventListener('error',()=>{if(activeMusic){stopMusic();notify(musicCopy[lang].error)}});
function wireMusic(){
 $('musicVoice').onchange=()=>{stopMusic();musicVoice=Number($('musicVoice').value);write('music-voice',musicVoice)};
 $('musicRate').onchange=()=>{musicRate=Number($('musicRate').value);write('music-rate',musicRate);player.playbackRate=musicRate;player.defaultPlaybackRate=musicRate};
 $('musicLoop').onchange=()=>{musicLoop=$('musicLoop').checked;write('music-loop',musicLoop);player.loop=musicLoop};
 paintMusic();
}
