// Rebuild after lyric or translation edits. The reading edition is static HTML.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const data=['data.js','localized-data.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
const {sections,dict,partLyrics}=vm.runInNewContext(data+'\n;({sections,dict,partLyrics})');
const esc=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const tr=(zh,en,fr)=>'<p lang="zh-CN">'+esc(zh)+'</p><p lang="en">'+esc(en)+'</p><p>'+esc(fr)+'</p>';
let html=`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Don Carlos · Textes et API</title><style>
body{max-width:44rem;font:1rem/1.6 system-ui,sans-serif;background:#f5f1eb;color:#302923;margin:1rem auto;padding:0 1rem 4rem;overflow-wrap:anywhere}
h1,h2,b{font-family:Georgia,serif;font-weight:500}h1{font-size:2.6rem;line-height:1.15;margin:.6em 0}
h2{font-size:1.9rem;margin:.3em 0}p{margin:.3em 0}small,a{color:#7f392b}a{display:inline-block;padding:.5em 0}ol{padding-left:1.5rem}
section{margin-top:2rem;padding-top:1rem;border-top:2px solid #a5876a}
article{background:#fffdf9;border:1px solid #dfd5c8;border-radius:10px;padding:1rem;margin:1rem 0;break-inside:avoid}
b{display:block;font-size:1.4rem}span{display:block;color:#84573f}article p{font-size:.95rem}
@media print{body{background:#fff}nav,a{display:none}}
</style></head><body>
<header id="top"><small>GIUSEPPE VERDI · 1883</small>
<h1>Don Carlos</h1><p>Textes et API · <span lang="en">Lyrics and IPA</span><span lang="zh-CN">歌词与国际音标 · 阅读版</span></p>
<a href="./">← Tableau de bord · Dashboard · 返回练习</a></header>
<nav><ol>`;
for(const s of sections)html+='<li><a href="#s'+s.id+'">'+esc(s.title)+' · p. '+s.first+'</a></li>';
html+='</ol><a href="#words">Vocabulaire · Vocabulary · 词汇表</a></nav>\n';
const back='<a href="#top">↑ Sommaire · Contents · 目录</a>';
for(const s of sections){
 html+='<section id="s'+s.id+'"><small>Acte '+s.act+' · p. '+s.first+(s.first===s.last?'':'–'+s.last)+'</small><h2>'+esc(s.title)+'</h2>'+tr(s.meaning,s.meaningEn,s.meaningFr);
 for(const [id,line] of s.lines.entries()){
  const show=l=>'<b>'+esc(l.fr)+'</b><span>/'+esc(l.ipa)+'/</span>'+tr(l.zh,l.en,l.frExplanation);
  html+='<article>'+show(line);
  for(const [part,overrides] of Object.entries(partLyrics[s.id]||{})){
   if(!Object.hasOwn(overrides,id))continue;
   const label={0:'Soprano I',1:'Soprano II',2:'Tenor I',4:'Bass'}[part];
   html+='<small>'+label+'</small>';
   html+=overrides[id]?show(overrides[id]):tr('休止','Rest','Silence');
  }
  html+='</article>\n';
 }
 html+=back+'</section>\n';
}
html+='<section id="words"><h2>Vocabulaire · Vocabulary · 词汇表</h2>';
for(const k of Object.keys(dict).sort((a,b)=>a.localeCompare(b,'fr'))){
 const d=dict[k];html+='<article><b>'+esc(k)+'</b><span>/'+esc(d.ipa)+'/</span>'+tr(d.zh,d.en,d.fr)+'</article>\n';
}
html+=back+'</section></body></html>\n';
const out=path.join(__dirname,'reader.html');
if(process.argv.includes('--check'))require('node:assert/strict').equal(fs.readFileSync(out,'utf8').replace(/\r\n/g,'\n'),html);
else fs.writeFileSync(out,html);
console.log('Static reader:',sections.length,'passages,',Object.keys(dict).length,'words.');
