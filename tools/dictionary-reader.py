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
terms=['arbres', 'ardente', 'ardentes', 'boli', 'brille', 'bruire', 'brûlante', 'brûlantes', 'chantons', 'charmante', 'charmantes', 'condamné', 'courbé', "d'allégresse", "d'ombre", "d'un", 'délire', 'eboli', 'ebolie', 'entourant', 'fait', 'frappons', 'infortuné', 'infortunée', 'innocence', 'inquisiteur', "l'abri", "l'accompagne", "l'enfant", "l'infant", "l'ombre", "l'éternité", 'lente', 'maison', 'offense', 'ouvre', 'ouvre-toi', 'ouvrez', 'ouvrez-vous', 'peut', 'philippe', 'plu', 'plus', 'posa', 'prenez', "qu'il", 'quand', 'qui', 'rempart', 'remparts', 'rendez', 'rendez-nous', "s'adresse", 'sire', 'souveraine', 'souveraines', 'suivrons', 'sur', 'traînant', 'va', 'vengeur', 'vivra', 'votre', 'é boli', 'éboli', 'ébolie', 'ébolis', 'étendez']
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
 if not key.startswith("1840_") and "boli" not in txt:continue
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
 def priority(x):
  tx=x[1]
  pos=tx.find(k)
  if pos<0:return 500
  is_end=tx.rstrip().endswith(k)
  is_start=pos==0
  return (0 if is_end else 25 if is_start else 100)+ (200 if pos>0 and tx[pos-1]=="'" else 0)+abs(len(tx)-178)/40
 for key,txt,ism in sorted(v,key=priority):
  if len(subset[k])>=22:break
  if key not in matches:continue
  if not ism and len(v)>160 and males:continue
  subset[k].append(dict(id=key,txt=txt,male=ism,segment=matches[key]))
(out/'examples.json').write_text(json.dumps(subset,ensure_ascii=False))
from urllib.error import HTTPError,URLError
def sample(item,label):
 key,source,a,b=item['segment'].split()
 url=source.replace('http://www.archive.org/','https://archive.org/')
 if not re.fullmatch('https://archive[.]org/download/[a-zA-Z0-9._%-]+/[a-zA-Z0-9._%+-]+_64kb[.]mp3',url):return
 start=max(0,int((float(a)-.6)*8000))
 end=int((float(b)+1.4)*8000)
 q=urllib.request.Request(url,headers={"Range":f"bytes={start}-{end}","User-Agent":"ChorusVocabulary/1.0 (https://github.com/lengning/don-carlos-chorus-study)"})
 with urllib.request.urlopen(q,timeout=16) as response:
  assert response.status==206
  b=response.read(260000)
  if b[:5]==b'<html':return
  (out/label).write_bytes(b)
 print("Found a reading of",key,"bytes",len(b))
for n,word in enumerate(["entourant","l'accompagne","d'allégresse","l'éternité","charmante","souveraine"]):
 for x in subset.get(word,[])[:1]:
  try:sample(x,f'sample{n}.mp3')
  except (OSError,ValueError,AssertionError) as e:print(word,'Example unavailable',type(e).__name__,getattr(e,'code',''))
  time.sleep(.65)
