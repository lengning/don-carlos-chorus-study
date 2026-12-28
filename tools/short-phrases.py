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
wanted=['les arbres', 'des étoiles', 'ses yeux', 'son innocence', 'grand inquisiteur', 'est en', 'est un', 'jeunes filles', "qu'il fait bon", "à l'heure", 'dans ses yeux', 'la reine', 'pardonnez nous', 'la maison de dieu', 'la maison', 'de dieu', 'le roi', 'le grand', 'le peuple', 'le monde', 'notre amour', 'du jour', 'notre roi', 'à la mort', 'gloire à dieu', 'sous ces', 'de ce', 'de la', 'la chaleur', 'ce jour', 'quel jour', "d'un peuple", 'prenez pitié', 'à dieu', 'en feu', 'on peut', 'parmi les', 'sous les', 'la source', 'et de', 'qui va', 'sa chaîne', 'son nom', 'la mort', 'ce jour heureux', "à l'amour", 'votre main', "de l'espagne", 'sur les', 'il vivra', 'est plein', 'les fleurs', 'tout le', 'qui brille', 'le fer', 'au roi', 'ses lois', 'au désespoir', "dans l'éternité", 'sur leurs', 'à la', 'de ce ciel', 'au plus', 'sa maison', 'au plus puissant', 'le ciel', 'quelle offense', 'voix', 'de', 'les', 'le', 'votre', "qu'il", "d'un", 'ce', 'la', 'est', 'et', 'il', 'à', 'un', 'qui', 'des', 'ah', 'non', 'tout', 'par', 'pardonnez', 'aux', 'au', 'ses', 'ô', 'sont', 'en', 'ces', "c'est", 'son', 'du', 'ouvre', 'pardonnez-moi', 'feuillage', 'étoiles', 'royal', 'sous', 'comme', 'bon', 'nous', 'tente', 'étoile', 'ardente', 'ardentes', 'leurs', 'dans', 'dont', 'si', 'fais', 'marbre', "l'heure", 'bois', 'yeux', 'frappons', 'la voix', "l'abri", 'les lois', 'à la reine']
import random,collections
pairs=set(wanted)
hits=collections.defaultdict(list)
for raw in fetch("train/transcripts.txt"):
 if not raw.startswith("1840_"):continue
 key,txt=raw.lower().replace("’","'").replace("-"," ").split(maxsplit=1)
 words=txt.split()
 if len(words)<3:continue
 for n in range(1,5):
  for i in range(len(words)-n+1):
   k=' '.join(words[i:i+n])
   if k not in pairs:continue
   start=(i==0);end=(i+n==len(words))
   if n==1 and not start and not end:continue
   nxt=words[i+n] if not end else ""
   # Select a deliberate reading and a closed boundary.
   quality=(0 if end else 4 if start else 25)+len(txt)/25
   if n==1 and not end:quality=4+len(txt)/25
   if not end and nxt[:1] in 'aeéhioôuœà':quality+=5
   if n==1 and k in ['les','ces','des','la','le','ses','de','je','qui','aux','ce','du','au','son','leurs','sur','sous','notre','votre','dans','il','dont','et','en'] and start:quality-=8
   hits[k].append([round(quality,2),key,txt])
best={w:sorted(v)[:8] for w,v in hits.items()}
keys={x[1] for ar in best.values() for x in ar}
segments={row.split()[0]:row for row in fetch('train/segments.txt') if row.split()[0] in keys}
(out/'pairs.json').write_text(json.dumps({w:[{'id':key,'txt':txt,'segment':segments[key],'match':w} for _,key,txt in ar if key in segments] for w,ar in best.items()},ensure_ascii=False))
print('Found',len(best))
print('Missing',sorted(pairs-best.keys()))
