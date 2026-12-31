"""Recover the byte-identical original 04.7 from this distribution's HTML.
No network access, no code evaluation. Run from lens/ with the delivered HTML.
"""
from pathlib import Path
import base64,gzip,hashlib,json,re,sys
name=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_05_Relaxation.html')
info=json.loads(Path('changes.json').read_bytes())
data=name.read_bytes()
if hashlib.sha256(data).hexdigest()!=info['sha256']:raise SystemExit('Choose the unmodified HTML that shipped with this source archive.')
s=data.decode()
pool=json.loads(s.split('const assets=',1)[1].split(',raw=Uint8Array',1)[0])
blob=s.split("raw=Uint8Array.from(atob('",1)[1].split("')",1)[0]
blocks=json.loads(gzip.decompress(base64.b64decode(blob)))
css,*scripts=[re.sub(r'~RAW([0-9]{3})~',lambda m:pool[int(m[1])],t) for t in blocks]
source=s[:s.index('<style>')+7]+css+s[s.index('</style></head>'):s.index('<script>\n(async()=>{\nconst assets=')]+''.join('<script>'+t+'</script>\n' for t in scripts)+'</body></html>'
if '--raw' in sys.argv:
 raw=Path('raw.html')
 if raw.exists() and raw.read_bytes()!=source.encode():raise SystemExit('Different raw.html exists.')
 if not raw.exists():raw.write_bytes(source.encode())
for offset,n,old in info['undo']:source=source[:offset]+old+source[offset+n:]
r=source.encode()
if hashlib.sha256(r).hexdigest()!='3bdd9da60451b059b34f6a12d3452a5d85031f4ab6c19d280a48e0d2da5ef15c':raise SystemExit('Recovered base SHA-256 failed.')
dst=Path('../rev/Michael_Iris_04_7.html')
dst.parent.mkdir(exist_ok=True)
if dst.exists():
 if dst.read_bytes()!=r:raise SystemExit('Different base file exists. Nothing overwritten.')
else:
 with dst.open('xb') as f:f.write(r)
print('Verified original 04.7 and recovered all',len(scripts),'scripts and styles.')
