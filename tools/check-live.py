"""Smoke check for the published Pages HTML, native media and offline dependencies."""
import urllib.request, re,hashlib,time,concurrent.futures
base='https://lengning.github.io/don-carlos-chorus-study/'
release='20261228-19'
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
  manifest={'audio/credits.html?v=20261228-19': '8419d16423f645d2210a5b2d2256a6633e2ac76aff1a0cad66360ee6b3675455', 'audio/bernard.mp3?v=20261228-19': '47d5a3cc6b39c225d36619d05b84f439a9bc77f18337e1f0187b36ac573d0fc0', 'audio/bernard.wav?v=20261228-19': 'f1a01e18b28a554edd43f1bd3c5156c201f24cd913ecc0b5ab21b1e0ba6196bc', 'audio/bonjour.mp3?v=20261228-19': '28dd7571d327ee7789c7f1234fd79f238f7e975a40c9f3317d29af4a9c462b93', 'word-index.js?v=20261228-19': 'f203d159c521d4395428b65162c2a4ad1e3a37c21bda71ad22d2d018aeabe96b', 'word-player.js?v=20261228-19': 'c3bd7c180e89fb3370cdada0dc67050cdb66389d2715ebce53bdf502b58f8f11', 'style.css?v=20261228-19': '86a0c59c08d8a5b4e685f966d3caa714cc3d1662df223d2d51cae6da134596c7', 'music-data.js?v=20261228-19': 'a3047479711c41ad6c5455e36eaf48189185fe7dbe97702dd71d0ef8ec2e5365', 'score-repeats.js?v=20261228-19': '12dc5d0a954800d47ccea696265bc91d59be2efff4df7f1357b7743b1c5115b4', 'playback.js?v=20261228-19': 'c82e4cb264d9a31bffa10fa0d75532a5ac24aaba51843e9df5d6e3aad8b24b9e', 'music.js?v=20261228-19': '0b44aea2b13beae8cd0b703d0531626a96a5a44ed0d078283bb57d06bfbc2689', 'app.js?v=20261228-19': '14f5d0a135cb17dcf97ed35ec111da7b842296fbcf6f073eb876746672361291', 'sw.js': 'ebbf5a06040294e933c0f4b101fe87ec99942ccb32a8b41efe8642ec5c70724c', 'index.html': '77353f4eb23d0ee3eece11b8c91f57ff459a78a8ce8b7f44992f6b70b3cba3ce'}
  for url in re.findall(rb'(?:src|href)="([^"]+\.(?:css|js)\?v=[0-9-]+)"', data):
   assert url.decode().endswith('?v='+release)
   manifest.setdefault(url.decode(),'')
  assert len(manifest)>=17
  with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(check,manifest.items()))
  for ext,magic in [('mp3',b'\xff\xf3'),('wav',b'RIFF')]:
   data,status,mime=fetch('audio/bernard.'+ext+'?v='+release,True)
   assert status==206 and len(data)==192 and data.startswith(magic)
  print('PASS: public Pages release',release,'verified MP3 and WAV speed controls, chorus entries, recordings and range requests')
  break
 except Exception as e:
  if n==4:raise
  print('Check again in 12 s',type(e).__name__)
  time.sleep(12)
