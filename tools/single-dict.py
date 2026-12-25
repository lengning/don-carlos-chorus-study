"""Cache only individual, attributed Commons audio files for the dictionary."""
from pathlib import Path
import urllib.request, urllib.error, urllib.parse,json,hashlib,time
index=json.loads(Path('tools/single-dict.json').read_text())
folder=Path('vocabulary')
folder.mkdir(exist_ok=True)
missing=[]
out={}
for n,(word,entry) in enumerate(sorted(index.items())):
 if not entry or not entry['license'].startswith(('https://creativecommons.org/licenses/by/','https://creativecommons.org/licenses/by-sa/','https://creativecommons.org/publicdomain/zero/')):continue
 url=entry['url'].split('?')[0]
 assert url.startswith('https://upload.wikimedia.org/wikipedia/commons/')
 suffix=url.split('.')[-1].lower()
 assert suffix in ('wav','ogg','flac')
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
