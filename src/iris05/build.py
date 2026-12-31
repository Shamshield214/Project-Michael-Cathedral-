"""Build an independent, losslessly packed edition using the verified 04.7 release."""
from pathlib import Path
import sys,re,hashlib,gzip,base64,json
base=Path(sys.argv[1] if len(sys.argv)>1 else '../rev/Michael_Iris_04_7.html').read_bytes()
assert hashlib.sha256(base).hexdigest()=='3bdd9da60451b059b34f6a12d3452a5d85031f4ab6c19d280a48e0d2da5ef15c'
s=base.decode()
undo=[]
def edit(old,new):
 global s
 assert s.count(old)==1,(old[:72],s.count(old))
 undo.append([s.index(old),len(new),old])
 s=s.replace(old,new)
def b64(v):return base64.b64encode(v).decode()
def read(f):return Path(f).read_text()
i=s.index('const core6=(()=>{');a=s.index("atob('",i)+6;b=s.index("')",a)
edit(s[a:b],b64(Path('iris.wasm').read_bytes()))
edit('Iris 04.7 · Thermal contact','Iris 05 · Relaxation · Universe in a box (work in progress) · Thermal contact')
edit('"experiment": "Offline','"observatory": "Open #iris/lens for driven 3D charges, R14 finite-volume magnetohydrodynamics, and isolated stellar SPH. Source and time controls support repeatable experiments. Tracer proximity does not imply coupling. #iris/swarm2 retains the original.","experiment": "Offline')
edit("['iris/coupled','Iris 3D']","['iris/lens','Iris 3D']")
edit("${nav.map(([id,l])=>", "${nav.flatMap(x=>x[0]==='iris/lens'?[x,['iris/coupled','Wave lab']]:[x]).map(([id,l])=>")
edit("r==='iris')?'iris/coupled':r","r==='iris')?'iris/lens':r")
edit("button('iris/coupled','Enter Iris 3D'","button('iris/lens','Enter Iris 3D'")
edit("['iris','Iris Field','Inspect 2D plasma, 3D waves, heat and electromagnetic fields.'","['iris/lens','Iris Field','Stir the field, release the drive and compare particles, gas or a stellar cloud.'")
edit("const irisTabs=id=>tabs([[","const irisTabs=id=>tabs([['iris/lens','Universe in a box'],[")
edit("function iris(tab='whole'){","function iris(tab='whole'){\n if(tab==='lens')return lens15()")
edit("const pin=$('#r13,#thermal47')","const pin=$('#r13,#thermal47,#obs15 .mates15')")
edit('const rounds7={',"""const rounds7={
 lens:[['Did the ring really break up?','Turn off the links under View. Check how the counts change with distance.',1],['I let go. Why is it still spinning?','The drive stays pinned. Release it and measure the next few steps.',0],['Let’s try the same damn start without the stir.','Select Compare with drive off. The amber curve follows that control.',2],['Does that glow mean it got hot?','Only the gas has a temperature here. In the charged field the colors can show charge or speed.',3]],""")
edit("'iris/coupled':['Follow one event'", """'iris/lens':['Watch a disturbance fade','Press Release drive. Check radial speed, change the viewing angle and compare the run with the drive off.','iris/swarm2','Original 2D field'],
   'iris/coupled':['Follow one event'""")
edit('class="row labquick">','class="row labquick">$'+'{button("iris/lens","Universe in a box","iris","small")}')
edit("if($('#thermal47'))document.title", "if($('#obs15'))document.title='Universe in a box · Project Michael';if($('#thermal47'))document.title")
edit("ctx.strokeStyle='#bcf6ff7a';ctx.beginPath();ctx.moveTo(px(x),26)", """ctx.fillStyle='#65eee31a';ctx.fillRect(px(x)-9,30,18,304)
  ctx.strokeStyle='#fff4ad';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px(x),26)""")
edit("ctx.arc(px(x),py(v),8,0,7);ctx.fillStyle='#fff';ctx.fill()", """ctx.arc(px(x),py(v),9,0,7);ctx.fillStyle='#ffdc83';ctx.fill();ctx.strokeStyle='#04141e';ctx.stroke()
  ctx.fillStyle='#ffe4a0';ctx.textAlign='left';ctx.font='16px monospace';ctx.fillText(a.X[0]+' '+X.value+'   /   '+a.Y[0]+' '+Y.value+'   →   '+PM.f(v),100,20,700)""")
edit("The curve samples the formula across this range.","The first slider moves the gold point along the curve. The second recalculates the curve. The dashed line shows the default.")
edit('</style></head>',read('lens.css')+'\n</style></head>')
edit('<script>let still4=false','<script>let still4=false\n'+''.join('\n'+read(f) for f in ['physics.js','strand.js','relaxation.js','render.js','ui.js']))
if '--raw' in sys.argv:Path('raw.html').write_text(s)
# Split already compressed data from scripts and CSS. Pack source together,
# then restore each script in DOM order while offline.
start=s.index('<style>');end=s.index('</style></head>');begin=s.index('<script>',end)
scripts=re.findall(r'<script>([\s\S]*?)</script>',s[begin:])
assert re.sub(r'<script>[\s\S]*?</script>', '',s[begin:]).strip()=='</body></html>'
pool=[]
def token(m):
 pool.append(m[0]);return '~RAW%03d~'%(len(pool)-1)
block=[re.sub(r'[a-zA-Z0-9/+]{3000,}={0,2}',token,t) for t in [s[start+7:end],*scripts]]
packed=b64(gzip.compress(json.dumps(block,separators=(',',':'),ensure_ascii=False).encode(),compresslevel=9,mtime=0))
loader="""<script>
(async()=>{
const assets=ASSETS_HERE,raw=Uint8Array.from(atob('PACKED_HERE'),x=>x.charCodeAt(0))
const data=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
for(let j=0;j<data.length;j++){
 const el=document.createElement(j?'script':'style')
 el.textContent=data[j].replace(/~RAW([0-9]{3})~/g,(_,n)=>assets[+n])
 ;(j?document.body:document.head).append(el)
}
})().catch(e=>{document.querySelector('main').textContent='Open the full file in a current browser with gzip support. '+e.message})
</script></body></html>""".replace('PACKED_HERE',packed).replace('ASSETS_HERE',json.dumps(pool))
out=s[:start]+'<style>body{background:#060c15;color:#d2f7ff}</style>'+s[end+8:begin]+loader
result=Path('Michael_Iris_05_Relaxation.html')
result.write_bytes(out.encode())
Path("changes.json").write_text(json.dumps(dict(sha256=hashlib.sha256(result.read_bytes()).hexdigest(),undo=undo[::-1]),ensure_ascii=False))
print(len(base),len(s.encode()),len(out.encode()),len(pool),hashlib.sha256(result.read_bytes()).hexdigest())

