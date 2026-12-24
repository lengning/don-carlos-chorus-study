"""Look up a few missing pronunciation examples in CC licensed French speech."""
import bz2, pathlib, re, time, urllib.request,json,collections
folder=pathlib.Path('vocabulary')
folder.mkdir(exist_ok=True)
def get(url,n=25000000):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ChorusVocabulary/1.0 (https://github.com/lengning/don-carlos-chorus-study; educational French dictionary)'}),timeout=50) as r:
  return r.read(n)
def rows(name):
 raw=get("https://downloads.tatoeba.org/exports/per_language/fra/fra_sentences"+name+".tsv.bz2")
 return [line.split('\t') for line in bz2.decompress(raw).decode().splitlines()]
audio=rows('_with_audio')
print('License types',collections.Counter(row[3] for row in audio).most_common(10))
a={r[0]:r[1:] for r in audio if re.fullmatch('CC[ -]?(BY([ -]SA)?|0)( [1-4].0)?',r[3],re.I)}
print('Open recordings',len(a))
entries={}
for i,lg,s in rows(''):
 if i not in a:continue
 for w in ['entourant','éboli','eboli','l’accompagne','d’allégresse','l’enfant','entourants','en tourant','main','feuillage']:
  if not re.search(r'(?<!\w)'+w+r'(?!\w)',s.lower().replace("'",'’')):continue
  entries.setdefault(w,[]).append((s,i))
out={}
for w,l in entries.items():
 for s,i in sorted(l,key=lambda x:len(x[0]))[:2]:
  num,user,lic,credit=a[i]
  url='https://tatoeba.org/audio/download/'+str(int(num))
  if not lic or not user:continue
  try:
   b=get(url,2000000)
   if not (b[:3]==b'ID3' or b[:1]==b'\xff'):continue
   name=str(int(num))+'.mp3'
   (folder/name).write_bytes(b)
   out[name]=[w,s,i,num,user,lic,credit]
  except OSError as e:print('Missing',w,e)
  time.sleep(1)
print('Found',[(k,len(v)) for k,v in entries.items()])
(folder/'sources.json').write_text(json.dumps(out,ensure_ascii=False))
