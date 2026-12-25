"""Find short existing French dictionary examples in CC BY 4.0 LibriVox speech.
Use the publicly released French transcript, speaker and timing indexes only.
"""
import json,re,collections,urllib.request,time,urllib.parse, pathlib
root="https://huggingface.co/datasets/facebook/multilingual_librispeech/resolve/main/data/mls_french/"
out=pathlib.Path('vocabulary')
out.mkdir(exist_ok=True)
def fetch(p):
 q=urllib.request.Request(root+p,headers={"User-Agent":"ChorusVocabulary/1.0 (https://github.com/lengning/don-carlos-chorus-study)"})
 with urllib.request.urlopen(q,timeout=60) as r:b=r.read(68000000)
 print(p,len(b))
 return b.decode("utf8").splitlines()
lic=fetch('LICENSE')
print('license',' '.join(lic)[:350])
assert any('4.0' in t for t in lic)
meta=fetch("metainfo.txt")
for a in meta[:4]:print("speaker",a[:160])
print('Format',fetch('train/audio_filenames.txt')[:2])
terms=set("éboli eboli d'allégresse l'accompagne entourant l'éternité l'enfant souveraine charmante l'infant allégresse l'ombre d'ombre d'un qu'il s'adresse l'abri offense".split())
r=re.compile(r"(?<!\w)("+'|'.join(re.escape(term) for term in sorted(terms))+r")(?!\w)")
males={}
for row in meta:
 v=[s.strip() for s in row.split('|')]
 if len(v)>2 and v[0].isdigit() and 'M' in v:males[v[0]]=row
results=collections.defaultdict(list)
for row in fetch('train/transcripts.txt'):
 v=row.lower().replace("’","'").split(maxsplit=1)
 if len(v)!=2:continue
 key,txt=v
 if not re.fullmatch(r'\d+_\d+_\d+',key):continue
 for m in r.finditer(txt):
  w=m.group(0)
  results[w].append([key,txt,key.split('_')[0] in males])
print('Found',[(k,len(v),len([i for i in v if i[2]])) for k,v in results.items()])
keys=set(k for arr in results.values() for k,t,b in arr)
segments=fetch('train/segments.txt')
print('Format',segments[0][:130])
matches={v.split()[0]:v for v in segments if v.split()[0] in keys}
print('Matching segments',len(matches))
subset={k:[] for k in results}
for k,v in results.items():
 for key,txt,ism in v:
  if len(subset[k])>=600:break
  if key not in matches:continue
  if not ism and len(v)>160 and males:continue
  subset[k].append(dict(id=key,txt=txt,male=ism,segment=matches[key]))
(out/'examples.json').write_text(json.dumps(subset,ensure_ascii=False))
