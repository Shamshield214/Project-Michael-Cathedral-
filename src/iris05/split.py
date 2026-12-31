from pathlib import Path
import json,hashlib
name='Michael_Iris_05_Relaxation.html'
s=Path(name).read_text()
a=s.index('<script>\n(async()=>{\nconst assets=')
b=s.index('const assets=')+len('const assets=')
c=s.index(',raw=Uint8Array',b)
assets=s[b:c]
Path('iris05').mkdir(exist_ok=True)
paths=[]
for j,i in enumerate(range(0,len(assets),1350000)):
 p=Path('iris05/part%02d.js'%j);paths.append(p)
 p.write_text('window.iris05parts['+str(j)+']='+json.dumps(assets[i:i+1350000])+';\n')
loader='<script>window.iris05parts=[]</script>\n'+''.join('<script src="'+str(p)+'"></script>\n' for p in paths)
out=s[:a]+loader+s[a:b]+'JSON.parse(window.iris05parts.join(""))'+s[c:]
Path('index.html').write_text(out)
print(len(paths),len(out))
def quote(t):return json.dumps(t).replace('<','\\u003c')
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Iris 05 • Offline copy</title>
<style>body{max-width:42rem;margin:15vh auto;padding:24px;background:#06111d;color:#daeef6;font:18px/1.6 system-ui}a{color:#86f8e6}#download{display:inline-block;background:#86f8e6;color:#021923;padding:12px 20px;border-radius:8px;text-decoration:none}h1{font:42px Georgia}</style>
<small>PROJECT MICHAEL / IRIS 05</small><h1>Take the Cathedral offline</h1><p id="state">Keep this page beside the iris05 folder. If you downloaded the repository as a ZIP, extract it first.</p><a id="download">Preparing…</a><p><a href="index.html#iris/lens">Open Universe in a box</a></p>
"""+loader+"""<script>
const parts=window.iris05parts,link=document.querySelector('#download')
if(parts.filter(Boolean).length===PARTCOUNT){
 const file=new Blob([BEFORE,parts.join(''),AFTER],{type:'text/html;charset=utf-8'})
 if(file.size===BYTECOUNT){
 link.download='Michael_Iris_05_Relaxation.html'
 link.href=URL.createObjectURL(file)
 link.textContent='Save standalone HTML'
 document.querySelector('#state').textContent='This one file contains the viewer, labs, music and reading archive. Open it in a browser with no connection.'
 }
}
if(!link.href)link.textContent='Missing or incomplete files'
</script></html>"""
Path('Offline.html').write_text(html.replace('PARTCOUNT',str(len(paths))).replace('BYTECOUNT',str(len(s.encode()))).replace('BEFORE',quote(s[:b])).replace('AFTER',quote(s[c:])))
