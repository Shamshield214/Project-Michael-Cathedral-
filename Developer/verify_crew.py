"""Exercise both illustration and text control paths without any online service."""
from pathlib import Path
import sys,json,hashlib,math
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
exe=sys.argv[2] if len(sys.argv)>2 else None
results=dict(sha256=hashlib.sha256(file.read_bytes()).hexdigest(),errors=[],requests=[])
def arm(p):
 p.set_default_timeout(9000)
 p.on('pageerror',lambda e:results['errors'].append(str(e.stack or e)[:360]))
 p.on('request',lambda r:results['requests'].append(r.url[:90]) if r.url.startswith(('http:','https:')) else None)
def go(r):
 p.evaluate("r=>{history.replaceState(null,'','#'+r);render()}",r)
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=exe,args=['--no-sandbox'])
 p=b.new_page(offline=True,reduced_motion='no-preference',viewport={'width':1280,'height':790})
 arm(p)
 p.goto(file.as_uri()+'#labs/33')
 p.wait_for_selector('#sham4')
 assert p.evaluate("!!core6.memory")
 p.wait_for_selector('.crew6.phase6')
 p.wait_for_function("document.body.classList.contains('linked6')")
 p.click('#jump6')
 p.wait_for_timeout(295)
 assert p.evaluate("parseFloat(getComputedStyle($('.plunge6')).opacity)>.1")
 p.wait_for_timeout(463)
 assert p.evaluate("parseFloat(getComputedStyle($('.impact6')).opacity)>.4")
 p.wait_for_timeout(890)
 assert p.evaluate("parseFloat(getComputedStyle($('.art6')).opacity)>.96")
 p.wait_for_function("getComputedStyle($('#sentorb')).visibility==='hidden'")
 p.evaluate("scrollTo(0,850)")
 p.wait_for_function("getComputedStyle($('#sentorb')).visibility==='visible'")
 p.eval_on_selector('#labY',"(e)=>{e.value=325;e.dispatchEvent(new Event('input',{bubbles:true}))}")
 p.wait_for_selector('#fly6')
 assert '325' in p.inner_text('#fly6') and p.evaluate("getComputedStyle($('#fly6')).pointerEvents==='none'")
 p.mouse.move(1080,52)
 p.wait_for_function("!$('#fly6')")
 p.evaluate('scrollTo(0,0)')
 p.click('#next6')
 p.wait_for_timeout(410)
 assert 'Temperature' in p.inner_text('#sent4')
 p.click('#guide4');p.check('#quietmotion4');p.click('dialog[open] [data-do=close]')
 assert p.evaluate("!$('.crew6').getAnimations({subtree:true}).filter(x=>x.playState==='running').length")
 results['transition']='dive, touchdown, display, single Sentinel, pointer dismissal, reduced motion'
 go('forge')
 p.click('.botDeck6 summary')
 for fname,data in [('bad.json',b'{"name":"x","prompt":"<script>throw 1</script>"}'),('large.txt',b'a'*33000),('bot.js',b'window.x = 1'),('wrong.json',b'{"name":"a","prompt":"x","unknown":1}')]:
  p.evaluate("$('.botMsg6').textContent=''")
  p.set_input_files('.botLoad6',dict(name=fname,mimeType='text/plain',buffer=data))
  p.wait_for_function("$('.botMsg6').textContent.startsWith('Couldn')")
  assert p.evaluate('bot6===null')
 with p.expect_download() as download:p.click('.sample6')
 profile=json.loads(download.value.path().read_text())
 p.set_input_files('.botLoad6',dict(name='template.json',mimeType='application/json',buffer=json.dumps(profile).encode()))
 p.wait_for_function("!!bot6")
 p.fill('#fquestion','Project Michael example');p.click('#fbridge')
 assert profile['prompt'] in p.input_value('#foutput')
 p.click('.clear6')
 assert p.input_value('#foutput')==''
 p.set_input_files('.botLoad6',dict(name='test.txt',mimeType='text/plain',buffer=b'reference only'))
 p.wait_for_function("!!bot6")
 go('support');p.wait_for_selector('#singverse p')
 assert p.locator('#singverse p').count()==6
 art=p.evaluate("""async ()=>{
  let urls=['stand','land','dive','dark','poses'].map(n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n+'6').trim())
  urls.push(getComputedStyle($('.serpent6')).backgroundImage)
  return Promise.all(urls.map(async src=>{
   let img=new Image();img.src=src.slice(src.indexOf('data:'),src.lastIndexOf(')')).replaceAll('"','')
   await img.decode()
   return [img.naturalWidth,img.naturalHeight]
  }))
 }""")
 assert len(art)==6 and art[-1]==[640,360] and all(w>0 and h>0 for w,h in art)
 results['decodedArt']=art
 p.click('#psalmBot6')
 assert 'reference only' in p.input_value('#passage6')
 with p.expect_download() as download:p.click('#savePass6')
 assert 'still waters' in download.value.path().read_text()
 p.reload();p.wait_for_selector('#singverse p');assert p.evaluate('bot6===null')
 results['profiles']='JSON, plain text, example download, remove, handoff, reject 4 bad inputs, tab reset'
 result=p.evaluate("""()=>{
  let names=[],no=[],bad=[],vis=0,count=0
  for(let i=0;i<120;i++){
   history.replaceState(null,'','#labs/'+i);render()
   const h=$('.crew6'),a=$('#sham4').textContent,t=$('#sent4').textContent
   if(!h||!a||!t||/undefined|NaN|[{}]/.test(a+t))no.push(i)
   names.push(a+' / '+t)
   $('#next6').click()
   if(studyModels[i]){
    count++
    if(!$('#sent4').textContent.includes($('#lvalue').textContent))bad.push(i)
   }
   let rect=h.getBoundingClientRect()
   if(rect.width>0&&rect.height>0)vis++
  }
  return {unique:new Set(names).size,vis,no,bad,count}
 }""")
 results['labDialogue']=result
 assert result=={'unique':120,'vis':120,'no':[],'bad':[],'count':106},result
 go('iris/notes/valve');p.click('#baseline5');p.click('#settle5');p.click('.route5[href="#labs/33/valve"]');p.wait_for_selector('#bothWays5')
 p.click('#bothWays5');p.wait_for_selector('#pairRead5')
 p.wait_for_function("$('#phase4').textContent==='One cycle'")
 results['pair']=p.text_content('#sent4');assert 'pressure' in results['pair'].lower()
 go('read/'+p.evaluate('docs.find(d=>d.name==="engine.ts").id')+'/4/9')
 assert p.locator('#matchedText').count()==1 and 'Inside the experiment' in p.inner_text('#prose')
 p.click('[data-do=raw]');assert 'import ' in p.inner_text('#prose')
 p.click('[data-do=raw]');assert p.locator('#prose pre.raw').count()==0
 go('read/'+p.evaluate('docs.find(d=>d.name==="QLE_5.1_Unfolding.md").id')+'/10/12')
 assert p.locator('#matchedText').count()==1 and p.locator('#prose pre.raw').count()==0
 results['reader']='formatted and exact match views available'
 p.close()
 values=[]
 for wasm in [True,False]:
  p=b.new_page(offline=True,reduced_motion='reduce')
  arm(p)
  if not wasm:p.add_init_script("window.WebAssembly=undefined")
  p.goto(file.as_uri()+'#iris/notes')
  p.wait_for_selector('#result4')
  assert p.evaluate("!!core6.memory")==wasm
  values.append(p.evaluate("""()=>{
    let a=[]
    for(let i=0;i<100;i++){
     let t=i/99
     a.push(core6.iris_transfer(t,1,t,.25+i/5),core6.iris_pulse(t,1),core6.iris_drift(t,0.3,t),core6.iris_drive(t,1,.03,i%3),core6.iris_slope(t,1,t),core6.iris_relation(t,-t/2,.3))
    }
    return a.concat(compare5(default5).flat().map(x=>x?.total).filter(Number.isFinite))
  }"""))
  p.close()
 results['wasmFallbackMaxDifference']=max(abs(x-y) for x,y in zip(*values));results['wasmFallbackCases']=len(values[0])
 assert results['wasmFallbackMaxDifference']<1e-12
 b.close()
print(results)
Path('companions.json').write_text(json.dumps(results,indent=2))
assert not results['errors'] and not results['requests']

