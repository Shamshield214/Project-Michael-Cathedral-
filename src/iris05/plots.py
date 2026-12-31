from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,hashlib
file=Path('Michael_Iris_05_Relaxation.html').resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[-1],args=['--no-sandbox'])
 p=b.new_page(offline=True,reduced_motion='reduce',viewport={'width':1440,'height':1000})
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack[:350]))
 p.goto(file.as_uri()+'#labs')
 p.wait_for_selector('main h1')
 result=p.evaluate("""async()=>{let bad=[],n=0,probes=0
 for(let i=0;i<120;i++){
 const model=studyModels[i];if(!model)continue
 clean();clean=()=>{};main.oninput=null;studyLabs(String(i))
 const c=$('#bench8'); c.scrollIntoView({block:"center",behavior:"instant"});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 const hash=el=>{const v=el.getContext('2d').getImageData(0,0,el.width,el.height).data;let h=13;for(let j=0;j<v.length;j+=4)h=Math.imul(h^v[j],16777619);return h}
 for(let key of ['X','Y']){
 let two=new Set(),three=new Set(),values=new Set()
 for(let f of [.12,.54,.93]){
 let el=$('#lab'+key);el.value=+el.min+(el.max-el.min)*f;el.dispatchEvent(new Event('input',{bubbles:true}))
 values.add(el.value);two.add(hash($('#curveLab')));three.add(hash(c));probes++
 if($('#lvalue').textContent!==PM.f(model.fn(+$('#labX').value,+$('#labY').value)))bad.push([i,key,'value'])
 }
 if(values.size>1&&(two.size===1||three.size===1))bad.push([i,key,two.size,three.size])
 }
 n++
 }
 return {bad,n,probes}}""")
 result.update(errors=errors,sha256=hashlib.sha256(file.read_bytes()).hexdigest())
 print(result);Path('plots.json').write_text(json.dumps(result))
 assert not errors and not result['bad']
 b.close()
