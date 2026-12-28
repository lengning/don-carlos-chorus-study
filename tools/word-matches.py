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
terms=['a', 'ah', 'aimé', 'amour', 'an', 'assis', 'au', 'aux', 'bois', 'bon', 'bonjour', "c'est", 'camp', 'caprice', 'ce', 'ces', 'ceux', 'chaleur', 'chanson', 'charmer', 'charmé', 'chaîne', 'cher', 'chers', 'ciel', 'cieux', 'cire', 'condamner', 'condamné', 'courber', 'courbé', 'dans', 'de', 'des', 'devant', 'dieu', 'dont', 'du', 'désespoir', 'eau', 'en', 'est', 'et', 'eux', 'fait', 'fer', 'feu', 'feuillage', 'feuillages', 'feuille', 'feux', 'fille', 'filles', 'fleur', 'fleurs', 'fois', 'front', 'fronts', 'fuir', 'gloire', 'grand', 'haut', 'heureux', 'honneur', 'il', 'immense', 'jamais', 'jeune', 'jeunes', 'jour', "l'amour", "l'espagne", "l'heure", "l'orgueil", "l'éclat", 'la', 'le', 'les', 'leur', 'leurs', 'loi', 'lois', 'lueur', 'lueurs', 'lui', 'main', 'marbre', 'marbres', 'marche', 'mes', 'monde', 'mort', 'mériter', 'mérité', 'nom', 'non', 'notre', 'nous', 'ombre', 'on', 'pain', 'par', 'pardonner', 'pardonnez', 'pardonnez-nous', 'pardonné', 'parmi', 'partout', 'pas', 'peu', 'peuple', 'peut', 'pin', 'pins', 'pitié', 'plein', 'pleur', 'pleurs', 'porte', 'portes', 'pour', 'princesse', 'prix', 'puissant', 'quand', 'quel', 'quelle', 'quelque', 'reine', 'roi', 'rois', 'sa', 'sacré', 'sacrée', 'sacrées', 'sacrés', 'sains', 'sait', 'sang', 'se', 'seigneur', 'ses', 'silence', 'sire', 'son', 'sont', 'source', 'sous', 'sur', 'sûr', 'tente', 'tentes', 'tisse', 'tisser', 'tissez', 'tissé', 'tissée', 'tissées', 'ton', 'tous', 'tout', 'toute', 'trembler', 'tremblez', 'tremblé', 'trop', 'un', 'vie', 'voile', 'voiles', 'vous', 'voûte', 'voûtes', 'vénérer', 'vénéré', 'vénérée', 'vénérées', 'vénérés', 'vœu', 'yeux', 'à', 'ça', 'éboli', 'éclat', 'écouter', 'écoutez', 'écouté', 'était', 'étoile', 'étoiles', 'ô']
# Look for natural, contiguous speech only. These are candidates for listening.
from collections import defaultdict
index=defaultdict(list)
words=set(terms)
extra=re.compile(r"ébol[iy]|[a-zéè]*bol[iy]|beaux? (?:li|ly)|bau[x]? li|tiss(?:é|er|ez)|vénér(?:é|er|ez)|trembl(?:é|ez|er)|pardonne[zr] nous")
rows={}
def add(w,k):
 if not index[w] or index[w][-1]!=k:index[w].append(k)
for split in ['train','dev','test']:
 for row in fetch(split+'/transcripts.txt'):
  key,txt=row.lower().replace("’","'").replace('-',' ').split(maxsplit=1)
  hits=[];same=key.startswith('1840_')
  if same:
   for w in txt.split():
    if w in words:add(w,key)
    if "'" in w:
     w=w.split("'")[-1]
     if w in words:add(w,key)
   if 'pardonnez nous' in txt:add('pardonnez nous',key)
  if same or re.search(r'bol[iy]|beaux? (?:li|ly)',txt):
   hits=list(extra.finditer(txt))
   if hits:
    for match in hits:
     if 'bol' in match[0] or 'beau' in match[0]:add('@nom' if same else '@autre',key)
     elif same:add('@'+match[0][:4],key)
   elif not same:continue
  if same or hits:rows[key]=txt
sizes={k:len(v) for k,v in index.items()}
print('Missing',sorted(words-index.keys()))
print('Matches',[(k,n) for k,n in sizes.items() if k.startswith('@')])
def rank(w,k):
 txt=rows[k]
 # Prefer full words, natural phrase edges, and short, slower readings.
 if w.startswith('@'):return 0
 alone=w in txt.split() or w=='pardonnez nous'
 at_end=txt.endswith(' '+w)
 at_start=txt.startswith(w+' ')
 return (0 if alone else 140)+(0 if at_end and not txt.endswith(' des '+w) else 14 if at_start else 22 if at_end else 95) + .2*abs(len(txt)-141)
sel={w:sorted(v,key=lambda k:rank(w,k))[:(600 if w.startswith('@') else 22)] for w,v in index.items()}
need={k for ids in sel.values() for k in ids}
t={}
for split in ['train','dev','test']:
 for s in fetch(split+'/segments.txt'):
  key=s.split()[0]
  if key in need:t[key]={'id':key,'txt':rows[key],'segment':s}
data=dict(word=sel,rows=t,sizes=sizes)
(out/'choices.json').write_text(json.dumps(data,ensure_ascii=False))
print('Found',len(t),'candidates')
