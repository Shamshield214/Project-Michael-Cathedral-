"""Run beside the HTML. Uses Python 3.10+ and FFmpeg for the optional audio comparison."""
import hashlib, json, re, base64, sys, gzip, shutil, subprocess
from pathlib import Path
from json import JSONDecoder
path=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html')
raw=path.read_bytes()
def sha(buf):return hashlib.sha256(buf).hexdigest()
def value(name):
    tag='const '+name+'='
    return JSONDecoder().raw_decode(source,source.index(tag)+len(tag))[0]
def unpack(data):return gzip.decompress(base64.b64decode(data,validate=True))
source=raw.decode()
summary={'bytes':len(raw),'sha256':sha(raw)}
archive=unpack(value('catalogBytes'))
docs,bodies,keys,eq=json.loads(archive)
assert sha(archive)=='692f495e98a5edcd46e427ce1130c4a2584d84e549ecd761287c91e68fec4f1b', 'Phase 01 catalog differs'
assert all(d['key'] in bodies for d in docs)
summary['catalog']=[sha(archive),len(archive),len(docs),len(bodies),len(keys),len(eq)]
areas=value('pmStudies')
index=bodies[next(d['key'] for d in docs if d['name']=='QLE_Discipline_Map.md')].split('## Full field index')[1].split('## Blind reading')[0]
fields=[row.split('|')[1].strip() for row in index.splitlines() if row.startswith('| ') and not row.startswith('| Study area')]
assert len(fields)==119 and fields==[row[1] for row in areas[:-1]]
assert set(y for g in keys for y in g[2].split(' · '))<={r[1] for r in areas}
assert len(areas)==len(set(r[1] for r in areas))==120
zeros=value('zHeights')
assert len(zeros)==10000 and all(x<y for x,y in zip(zeros,zeros[1:]))
summary.update(studyAreas=len(areas),zetaHeights=len(zeros))
texts={}
hashes={'web':'1bb33b7f94b54c8dc57a38c6f105672c8757339915c5ff52e9db10e852338b21','kjv':'75924cc273a68e7c890f819df17a3c2ecf70360da0acbbbb57e30b5724c6309a','lxx':'395f6caf674a6503f236493bb10e71731185823cd27881e1c6b59cf939b9c821'}
alltexts=value('libraryTexts')
extra={'charles': '6fbac9633e100cecae63b9824ee2918f546be916febd0b63102623436c9be3f7', 'gez': '9217a0c6915579f559c5f6f5e7dbd15cb753ea4471cd27fd0c4dcbcbaf56bfd6'}
for k,digest in extra.items():
    tag='libraryTexts.'+k+'='
    alltexts[k]=JSONDecoder().raw_decode(source,source.index(tag)+len(tag))[0]
    hashes[k]=digest
for name,data in alltexts.items():
    text=unpack(data['data'])
    assert sha(text)==data['digest']==hashes[name],name
    rows=text.decode('utf-8-sig').splitlines()
    assert len(rows)==data['count'] and list(dict.fromkeys(r[:3] for r in rows))==data['books']
    texts[name]={'source':data['code']+('_blocks.txt' if name in extra else '_vpl.txt'),'sha256':sha(text),'textBytes':len(text),'gzipBytes':len(base64.b64decode(data['data'])),'bookCodes':len(data['books']),'records':len(rows)}
summary['texts']=texts
mp3=base64.b64decode(re.search(r"if\(!i\)a.src='data:audio/mpeg;base64,([^']+)'",source)[1],validate=True)
assert sha(mp3)=='cd1dd995275332339bc582d2b7f211621d5128a107a577e8b6cdef86064c3cc3'
summary['darkMemeFluid']={'bytes':len(mp3),'sha256':sha(mp3)}
for key in ['speechSynthesis','SpeechSynthesisUtterance','MediaRecorder','getUserMedia','takes5','VoiceBooth','guideClips4','id="actors4"','chapterAudio5','psalm4=','scriptureAudio=','data:audio/flac','mesh4=']:
    assert key not in source,key
summary['art']={}
for file in Path('web').glob('*'):
    if file.suffix in ['.webp','.png']:
        buf=file.read_bytes()
        assert base64.b64encode(buf) in raw,file.name
        summary['art'][file.name]=sha(buf)
assert base64.b64encode(Path('iris.wasm').read_bytes()) in raw
print(json.dumps(summary,indent=2))
