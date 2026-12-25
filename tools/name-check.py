"""Find existing, freely licensed recordings of individual French dictionary words."""
import pathlib, json, os, re, html, time, urllib.request, urllib.parse, urllib.error
from pathlib import Path
from collections import defaultdict
target=Path('vocabulary')
target.mkdir(exist_ok=True)
def get(url):
 req=urllib.request.Request(url,headers={'User-Agent':'ChorusVocabulary/1.0 (https://github.com/lengning/don-carlos-chorus-study; educational French dictionary)'})
 for n in range(3):
  try:
   with urllib.request.urlopen(req,timeout=24) as r:return r.read(10<<20)
  except urllib.error.HTTPError as e:
   if e.code==429:
    time.sleep(min(60,int(e.headers.get('Retry-After',20))))
   elif e.code<500:raise
  except OSError:
   if n==2:raise
  time.sleep(2+n*3)
 raise RuntimeError('service unavailable')
def mw(site,titles,**kw):
 for start in range(0,len(titles),25):
  q=dict(action='query',format='json',formatversion='2',redirects='1',titles='|'.join(titles[start:start+25]),**kw)
  raw=get('https://'+site+'/w/api.php?'+urllib.parse.urlencode(q))
  data=json.loads(raw)
  if 'query' not in data:raise RuntimeError(str(data)[:185])
  yield from data['query']['pages']
  time.sleep(.5)

matches=set()
for v in ['Éboli','Eboli','Ébolie']:
 query=dict(action="query",list="search",srsearch='filetype:audio intitle:"'+v+'"',srnamespace=6,srprop="",srlimit=50,format="json")
 data=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(query)))
 files=[p["title"][5:] for p in data['query']['search']]
 print("Audio with this name",files[:15])
 matches.update(f for f in files if f.lower().startswith(('fr-','ll-q150 ')) and f.lower().endswith(('.wav','.ogg','.oga','.flac')))
 time.sleep(1)
choice={f:[f] for f in sorted(matches)}
metadata={}
def value(m,k):
 return html.unescape(re.sub(r'<[^>]*>',' ',m.get(k,{}).get('value',''))).strip()
for p in mw('commons.wikimedia.org',sorted({'File:'+f for names in choice.values() for f in names}),prop='imageinfo',iiprop='url|extmetadata|mime|size|sha1',iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Attribution|Credit|Restrictions|Copyrighted',iilimit='1'):
 if not p.get('imageinfo'):continue
 item=p['imageinfo'][0]
 name=p['title'].split(':',1)[1]
 m=item.get('extmetadata',{})
 lic=value(m,'LicenseUrl').replace('http://','https://')
 credit=value(m,'Artist')
 if not re.match(r'^https://creativecommons.org/(licenses/by(-sa)?/|publicdomain/zero/)',lic) or not credit or value(m,'Restrictions') or not item['url'].startswith('https://upload.wikimedia.org/wikipedia/commons/') or item['size']>2500000:continue
 metadata[name]={'file':name,'speaker':credit,'license':lic,'name':value(m,'LicenseShortName'),'url':item['url'],'page':item['descriptionurl'],'sha1':item['sha1']}


index=metadata
folder=Path('vocabulary')
folder.mkdir(exist_ok=True)
missing=[]
out={}
for n,(word,entry) in enumerate(sorted(index.items())):
 if not entry or not entry['license'].startswith(('https://creativecommons.org/licenses/by/','https://creativecommons.org/licenses/by-sa/','https://creativecommons.org/publicdomain/zero/')):continue
 url=entry['url'].split('?')[0]
 assert url.startswith('https://upload.wikimedia.org/wikipedia/commons/')
 suffix=url.split('.')[-1].lower()
 if suffix not in ('wav','ogg','flac','oga'):continue
 key=f'word{n:03}.{suffix}'
 for attempt in range(3):
  try:
   req=urllib.request.Request(url,headers={'User-Agent':'ChorusVocabulary/1.0 (https://github.com/lengning/don-carlos-chorus-study; educational French dictionary)'})
   with urllib.request.urlopen(req,timeout=12) as response:b=response.read(2500001)
   if hashlib.sha1(b).hexdigest()!=entry['sha1']:raise ValueError('audio integrity mismatch')
   if b[:4] not in (b'RIFF',b'OggS',b'fLaC'):raise ValueError('invalid audio')
   (folder/key).write_bytes(b)
   out[word]={**entry,'path':key}
   break
  except urllib.error.HTTPError as e:
   if e.code==429:
    print('service requested delay',e.code)
    time.sleep(min(60,int(e.headers.get('retry-after','15'))));continue
   if e.code<500:print('Missing',word,e.code);break
  except (ValueError,OSError) as e:print(word,str(e)[:50])
  time.sleep(1+attempt)
 if word not in out:missing.append(word)
 if len(missing)>8:break
 if n%25==0:print('Found',len(out),'audio clips')
 time.sleep(.35)
print('Found',len(out),'audio files. Missing',missing)
(folder/'recordings.json').write_text(json.dumps(out,ensure_ascii=False))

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

examples=[]
readings={}
need={"toi","vous","ouvre toi","ouvrez vous","rendez nous","étendez","qu'il","d'un","arbres","suivrons","brille","l'ombre","va","chantons","votre","infortuné"}
for part in ['train','test','dev']:
 for row in fetch(part+'/transcripts.txt'):
  if row.startswith('1840_'):
   key,txt=row.lower().replace("’","'").replace("-"," ").split(maxsplit=1)
   for w in need:
    if txt.endswith(" "+w) or txt.startswith(w+" ") or (" " in w and " "+w+" " in txt) or (w in ['étendez','infortuné','suivrons','chantons','brille','arbres'] and ' '+w+' ' in txt):
     readings.setdefault(w,{})[key]=txt
  if re.search(r'[eéè]bol[iy](?:e|s)?(?:$|[^a-zà-ÿ])',row,re.I):
   examples.append((part,row))
print('Found possible names',len(examples),[i[1].split()[0] for i in examples][:20])

timings={row.split()[0]:row for row in fetch('train/segments.txt')}
selected=[]
skip=['1840_974_001564', '1840_7340_005656', '1840_7340_000706', '1840_6193_004405', '1840_3417_000775', '1840_2830_002179', '1840_3660_001329', '1840_1905_000579', '1840_3417_000881', '1840_3660_002762', '1840_3417_000894', '1840_8323_003152', '1840_8843_003772', '1840_4141_003437', '1840_4878_005738', '1840_8843_001735', '1840_974_002634', '1840_2830_004503', '1840_6193_004789', '1840_6193_003795', '1840_2513_000460', '1840_7340_003858', '1840_7340_001978', '1840_8843_004172', '1840_4878_003208', '1840_1565_000304', '1840_6193_000894', '1840_8323_003068', '1840_4141_000625', '1840_1870_000140', '1840_2513_000313', '1840_974_000981', '1840_6610_000643', '1840_6193_004003', '1840_4141_004653', '1840_4141_004836', '1840_8323_000664', '1840_1870_000745', '1840_1870_000707', '1840_6610_001807', '1840_4141_000920', '1840_2830_004170', '1840_2830_002767', '1840_4141_000018', '1840_4878_005946', '1840_5824_000774', '1840_10379_000945', '1840_6610_000425', '1840_4878_000826', '1840_6610_003882', '1840_4878_005254', '1840_2830_003675', '1840_10379_000293', '1840_7340_002786', '1840_4878_000925', '1840_7340_004513', '1840_4141_002372', '1840_2830_004983', '1840_2513_000261', '1840_4878_002792', '1840_2830_004139', '1840_4141_002739', '1840_8323_001315', '1840_974_000283', '1840_4141_001639', '1840_4878_000508', '1840_5824_001124', '1840_10379_002174', '1840_8323_000421']
for k,vs in sorted(readings.items()):
 print('Word',k,len(vs))
 n=0
 for key,txt in sorted(vs.items(), key=lambda it: (0 if it[1].endswith(" "+k) else 1 if it[1].startswith(k+" ") else 2,abs(len(it[1])-150))):
  if key in skip or key not in timings:continue
  if k in ["d'un","qu'il"] and not txt.startswith(k+' '):continue
  if k=='arbres' and "des arbres" not in txt and 'les arbres' not in txt:continue
  selected.append(dict(word=k,txt=txt,id=key,segment=timings[key]))
  n+=1
  if n>=(3 if k in ['vous','toi','arbres','chantons'] else 2):break
(out/'examples.json').write_text(json.dumps([examples,selected],ensure_ascii=False))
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
  if b[:5]==b'<html':return False
  (out/label).write_bytes(b)
 return True


for n,item in enumerate(selected):
 try:sample(item,'sample'+str(200+n)+'.mp3')
 except OSError as e:print('Not available',n)
 time.sleep(.65)
