"""Find existing, freely licensed recordings of individual French dictionary words."""
import json, os, re, html, time, urllib.request, urllib.parse, urllib.error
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
for part in ['train','test','dev']:
 for row in fetch(part+'/transcripts.txt'):
  if re.search(r'[eéè]bol[iy](?:e|s)?(?:$|[^a-zà-ÿ])',row,re.I):
   examples.append((part,row))
print('Found possible names',len(examples),[i[1].split()[0] for i in examples][:20])
(out/'examples.json').write_text(json.dumps(examples,ensure_ascii=False))
