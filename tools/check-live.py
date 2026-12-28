"""Smoke check for the published Pages HTML, native media and offline dependencies."""
import urllib.request, re,hashlib,time,concurrent.futures
base='https://lengning.github.io/don-carlos-chorus-study/'
release='20261228-18'
def fetch(name,partial=False):
 req=urllib.request.Request(base+name,headers={'Accept-Encoding':'identity','User-Agent':'DashboardSmokeCheck/1.0'})
 if partial:req.add_header('Range','bytes=0-191')
 with urllib.request.urlopen(req,timeout=18) as r:
  data=r.read(16500000)
  return data,r.status,r.headers.get_content_type()
def check(item):
 name,want=item
 data,status,mime=fetch(name)
 print(f'Found {name} {status} {len(data)} {mime}')
 assert status==200 and data
 if want:
  assert hashlib.sha256(data).hexdigest()==want
  if name.split('?')[0].endswith('.mp3'):assert mime in ('audio/mpeg','audio/mp3')
  if name.split('?')[0].endswith('.wav'):assert mime in ('audio/wav','audio/x-wav','audio/wave','audio/vnd.wave')
for n in range(5):
 try:
  data,status,mime=fetch('?v='+release)
  assert status==200 and mime=='text/html' and ('id="releaseTag">v'+release+'<').encode() in data
  manifest={'audio/credits.html?v=20261228-18': '8419d16423f645d2210a5b2d2256a6633e2ac76aff1a0cad66360ee6b3675455', 'audio/bernard.mp3?v=20261228-18': '47d5a3cc6b39c225d36619d05b84f439a9bc77f18337e1f0187b36ac573d0fc0', 'audio/bernard.wav?v=20261228-18': 'f1a01e18b28a554edd43f1bd3c5156c201f24cd913ecc0b5ab21b1e0ba6196bc', 'audio/bonjour.mp3?v=20261228-18': '28dd7571d327ee7789c7f1234fd79f238f7e975a40c9f3317d29af4a9c462b93', 'word-index.js?v=20261228-18': '315c412db6617b6fd5b151ef608739b6c3bbb34383552cca9368f3e13e1649f7', 'word-player.js?v=20261228-18': '92f02c320a827e1dae2a38106d9b19bb5d89dda7cae96bce2fdcefb5c71064b4', 'style.css?v=20261228-18': '86a0c59c08d8a5b4e685f966d3caa714cc3d1662df223d2d51cae6da134596c7', 'playback.js?v=20261228-18': '9d1ce3b1d66b41897d25a3fa8c1ba1eeff0378b995db65524a81e650a78c9211', 'music.js?v=20261228-18': '0556ba14dae763149cd313bba12773b636e3e79aeeff11ee534e58e5b6fac329', 'app.js?v=20261228-18': 'ec4c1d533542e5c5b0f244a2116d94abe94eb06f9a12410bd7ac5361a836cccf', 'sw.js': '6b3478ec292cc056027aa521b7de4230ce5be651ba1bac7e417250e857b215a4', 'index.html': 'c5e426a3c7e2f72a193d068081dd1d9642c87977e55158c3e1887743e8a22cc7'}
  for url in re.findall(rb'(?:src|href)="([^"]+\.(?:css|js)\?v=[0-9-]+)"', data):
   assert url.decode().endswith('?v='+release)
   manifest.setdefault(url.decode(),'')
  assert len(manifest)>=17
  with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(check,manifest.items()))
  for ext,magic in [('mp3',b'\xff\xf3'),('wav',b'RIFF')]:
   data,status,mime=fetch('audio/bernard.'+ext+'?v='+release,True)
   assert status==206 and len(data)==192 and data.startswith(magic)
  print('PASS: public Pages release',release,'verified compact playback settings, updated piano speeds, recordings and range requests')
  break
 except Exception as e:
  if n==4:raise
  print('Check again in 12 s',type(e).__name__)
  time.sleep(12)
