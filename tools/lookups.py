"""Find existing, freely licensed recordings of individual French dictionary words."""
import json, os, re, html, time, urllib.request, urllib.parse, urllib.error
from pathlib import Path
from collections import defaultdict
target=Path('vocabulary')
target.mkdir(exist_ok=True)
words=sorted(set(re.findall(r'^([^|\s]+)\|[^|\n]+\|',Path('data.js').read_text(),re.M)))
words=[w.strip(chr(96)) for w in words]
words+=['sous','bonjour','abri','ombre','orgueil','accompagne','adresse','allégresse','éclat','heure','éternité','infant','enfant','Espagne','Philippe','Éboli','rouge','écouter','écouté','tisser','tissé','trembler','tremblé','arbre','marbre','fille','fleur','étoile','jeune','lueur','vénéré','vénérer','sacré','voile','voûte','porte','ouvre','toi','vous','ouvrez','rendez','pardonnez','pardonner','poser','frappe','leur','front','rempart','lait','rêve','pitié','pleur','étendre','étendez','dun','pain','pin','chaîne','vainqueur','loi','cher','heureux','saint','kil','ces','cette','plu','vœux','fais','eau','cet','son','mes','à','sept','sait','une','un','doux','nom','assis','nous','mère','heure','ombre','fer','tous','Dieu','posa','en','ça','sur','dit','suis','courber','adresser','mériter','France','loi','vengeur','ouvrait']
words=sorted(set(['sous']+words))
def norm(s):
 return s.replace('_',' ').strip().lower().replace("'","’")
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

keys=["entourant","Éboli","d’un","d’ombre","l’abri","l’éclat","l’ombre","l’amour","l’orgueil","l’Espagne","l’éternité","l’Infant","l’accompagne","d’allégresse","s’adresse","entourants","l'enfant","entoure","mérité","sur","Dun","en tout","dôme","lame","l'âme","l'enfant","l’un","l’eau","l’autre","l’Église","l'ami","l'année","loup","lait","dur","dix","dette","dé","des","don","du","la","leur","sac","sa","à","là","en","tournant","tout","par","non","deux","et","silence","éclat","cent","lire","fille","état","taureau","rond","aboli","Édouard","Éboli","d’une","qu’il"]
sources={}
for x in keys[:22]+['qu’il','d’une']:
 for variant in [x]:
  search='filetype:audio intitle:"'+variant.replace("’", "'")+'"'
  query=dict(action="query",list="search",srsearch=search,srnamespace=6,srprop="",srlimit=50,format="json")
  try:
   data=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(query)))
   entries=[p["title"][5:] for p in data['query']['search'] if p['title'].startswith(('File:Fr-','File:LL-Q150'))]
   print('Found',x,len(entries),entries[:3])
   sources[x]=entries
  except Exception as e:print('Missing',x,str(e)[:80])
  time.sleep(0.7)
target.joinpath('phrases.json').write_text(json.dumps(sources,ensure_ascii=False,indent=1))
words=sorted(set(keys))
def valid(name,w):
 name=norm(name)
 return (name.startswith(('ll-q150 (fra)-','fr-','fr ')) and
  name.endswith(('-'+norm(w)+'.wav','-'+norm(w)+'.ogg','-'+norm(w)+'.flac',' '+norm(w)+'.ogg')) and len(name)<150)
candidates=defaultdict(list)
print(len(words),'dictionary entries')
for site in ('fr.wiktionary.org','en.wiktionary.org'):
 try:
  search=[w for w in words if not candidates[norm(w)]]
  for p in mw(site,search,prop='images',imlimit='max'):
   w=norm(p['title'])
   for f in p.get('images',[]):
    name=f['title'].split(':',1)[1]
    if valid(name,w) and name not in candidates[w]:candidates[w].append(name)
  print(site,'matches',sum(bool(v) for v in candidates.values()))
 except Exception as e: print('Dictionary error',site,type(e).__name__,str(e)[:120])
for word in words:
 w=norm(word)
 if not candidates[w]:candidates[w]=['Fr-'+word+'.ogg', 'Fr-'+word.replace('’',chr(39))+'.ogg']
def ranking(name):
 return (0 if name.startswith('Fr-') else 1 if 'LoquaxFR' in name else 2 if 'El Wiktionary' in name else 3,len(name))
choice={w:sorted(names,key=ranking)[:2] for w,names in candidates.items() if names}
for w,fs in sources.items():
 for f in fs[:6]:choice['phrase-'+f]=[f]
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
available={w:next((metadata[f] for f in names if f in metadata),None) for w,names in choice.items()}
print('Available',sum(bool(v) for v in available.values()))
print('Missing',', '.join(w for w,v in available.items() if not v))
print('Samples',list(v for v in available.values() if v)[:2])
target.joinpath('words.json').write_text(json.dumps(available,ensure_ascii=False,indent=1))
target.joinpath('sources.json').write_text(json.dumps(choice,ensure_ascii=False,indent=1))
