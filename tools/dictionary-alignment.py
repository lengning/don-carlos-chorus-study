"""Locate the word boundaries in existing French speech. Review the timings by ear."""
from pathlib import Path
import json, concurrent.futures, subprocess, zipfile, urllib.request,re
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
name='vosk-model-small-fr-0.22'
urllib.request.urlretrieve("https://alphacephei.com/vosk/models/"+name+".zip","model.zip")
with zipfile.ZipFile("model.zip") as z:
 for f in z.namelist():
  assert f.startswith(name+'/') and '..' not in Path(f).parts
 z.extractall()
model=Model(name)
manifest=json.loads(Path('tools/reader-ids.json').read_text())
index={}
for line in urllib.request.urlopen('https://huggingface.co/datasets/facebook/multilingual_librispeech/resolve/main/data/mls_french/train/transcripts.txt',timeout=70):
 if not line.startswith(b'1840_'):continue
 key,txt=line.decode().strip().split(maxsplit=1)
 if key in manifest.values():index[key]=txt.replace("’","'").replace("-"," ").lower()
def align(f):
 txt=index.get(manifest.get(f.stem,''))
 if not txt:return (f.stem,[])
 raw=subprocess.check_output(['ffmpeg','-v','quiet','-threads','1','-i',str(f),'-f','s16le','-ac','1','-ar','16000','pipe:1'])
 rec=KaldiRecognizer(model,16000,json.dumps([txt,'[unk]'],ensure_ascii=False))
 rec.SetWords(True)
 rec.AcceptWaveform(raw)
 words=json.loads(rec.FinalResult()).get('result',[])
 return f.stem,[[w['word'],round(w['start'],3),round(w['end'],3)] for w in words]
clips=list(Path('vocabulary').glob('*.mp3'))
print("Found",len(clips),"existing clips",len(index),"index entries")
with concurrent.futures.ThreadPoolExecutor(3) as pool:timings=dict(pool.map(align,clips))
Path('vocabulary/timings.json').write_text(json.dumps(timings,ensure_ascii=False))
print("Found",sum(map(len,timings.values())),"word boundaries for review")
