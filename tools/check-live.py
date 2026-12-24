"""Smoke check for the published Pages HTML, native media and offline dependencies."""
import urllib.request, re,hashlib,time,concurrent.futures
base='https://lengning.github.io/don-carlos-chorus-study/'
release='20261224-14'
def fetch(name,partial=False):
 req=urllib.request.Request(base+name,headers={'Accept-Encoding':'identity','User-Agent':'DashboardSmokeCheck/1.0'})
 if partial:req.add_header('Range','bytes=0-191')
 with urllib.request.urlopen(req,timeout=18) as r:
  data=r.read(7500000)
  return data,r.status,r.headers.get_content_type()
def check(item):
 name,want=item
 data,status,mime=fetch(name)
 print(f'Found {name} {status} {len(data)} {mime}')
 assert status==200 and data
 if want:
  assert hashlib.sha256(data).hexdigest()==want
  assert mime in (('audio/mpeg','audio/mp3') if '.mp3' in name else ('audio/wav','audio/x-wav','audio/wave','audio/vnd.wave'))
 elif name=='sw.js':assert release.encode() in data
 elif name.startswith('word-player.js'):assert b'wordPassage' in data
 elif name.startswith('word-index.js'):assert b'wordBankSize=1057728' in data
for n in range(2):
 try:
  data,status,mime=fetch('?v='+release)
  assert status==200 and mime=='text/html' and ('id="releaseTag">v'+release+'<').encode() in data
  items=[('audio/bonjour.mp3','130bdfddd21b3edd0035d6a7bbd83ccbd6aba9ec8cce2ea5a6fb0c7a784fd4e4'),('audio/words.mp3?v='+release,'a788c09c808a8bf0b73add24671c6b883f5f55b63990ba89b7e5654b7e56fda2'),('sw.js',''),('audio/credits.html','')]
  items.extend((k.decode(),'') for k in re.findall(rb'(?:src|href)="([^"]+\.(?:css|js)\?v=[0-9-]+)"',data))
  items.append(('audio/words.wav?v='+release,'2e9cc8c9f156888fe63b6ffccaa57de373eb52f1385770a0eaec7c86caff7aed'))
  assert len(items)>=17
  with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(check,items))
  data,status,mime=fetch('audio/bonjour.mp3',True)
  assert status==206 and len(data)==192 and data[:2]==b'\xff\xf3'
  print('PASS: public Pages release',release,'HTML, scripts, MP3 checksums and byte range')
  break
 except Exception as e:
  if n==1:raise
  print('Check again in 5 s',type(e).__name__)
  time.sleep(5)
