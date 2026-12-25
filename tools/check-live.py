"""Smoke check for the published Pages HTML, native media and offline dependencies."""
import urllib.request, re,hashlib,time,concurrent.futures
base='https://lengning.github.io/don-carlos-chorus-study/'
release='20261225-15'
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
 elif name.startswith('word-player.js'):assert b'chooseVoiceBank' in data and b'20261225-15' in data
 elif name.startswith('word-index.js'):assert b'soloSize=652032' in data and b'wordBankSize=1057728' in data
for n in range(5):
 try:
  data,status,mime=fetch('?v='+release)
  assert status==200 and mime=='text/html' and ('id="releaseTag">v'+release+'<').encode() in data
  items=[('audio/bonjour.mp3?v=20261225-15', 'e266c83b8308cad462845daa5fcfcd572a4d3a31f9820e1fbd240175e8fdaf31'), ('audio/single.mp3?v=20261225-15', 'ed219e19f678e78065078b5e3f080f746a9ecebfadb92e2a644d41ecd64a2d28'), ('audio/single.wav?v=20261225-15', 'ac459a56190186493f265ac7bf482b4cbce6b262c0555d0a97e15cc4e4ff688e'), ('audio/words.mp3?v=20261225-15', 'a788c09c808a8bf0b73add24671c6b883f5f55b63990ba89b7e5654b7e56fda2'), ('audio/words.wav?v=20261225-15', '2e9cc8c9f156888fe63b6ffccaa57de373eb52f1385770a0eaec7c86caff7aed'), ('sw.js', ''), ('audio/credits.html?v=20261225-15', '')]
  items.extend((k.decode(),'') for k in re.findall(rb'(?:src|href)="([^"]+\.(?:css|js)\?v=[0-9-]+)"',data))
  assert len(items)>=19
  with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(check,items))
  data,status,mime=fetch('audio/single.mp3?v='+release,True)
  assert status==206 and len(data)==192 and data[:2]==b'\xff\xf3'
  print('PASS: public Pages release',release,'HTML, scripts, single speaker, both audio formats and byte ranges')
  break
 except Exception as e:
  if n==4:raise
  print('Check again in 12 s',type(e).__name__)
  time.sleep(12)
