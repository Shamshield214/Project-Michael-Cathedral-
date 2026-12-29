"""Run python system6.py [path-to-HTML] [chromium-executable] in a temporary directory with Playwright."""
from pathlib import Path
import sys, hashlib, tempfile, re, struct, json, base64, csv, math, io, wave
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
browser=sys.argv[2] if len(sys.argv)>2 else None
data={'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'requests':[],'errors':[]}
def wav(hz,t=.68):
 out=io.BytesIO()
 with wave.open(out,'wb') as w:
  w.setframerate(22050);w.setnchannels(1);w.setsampwidth(2)
  for j in range(int(t*22050)):w.writeframesraw(struct.pack('<h',int(7500*math.sin(2*math.pi*j*hz/22050))))
 return dict(name='check.wav',mimeType='audio/wav',buffer=out.getvalue())
def go(path):
 ev('async r=>{if(location.hash==="#"+r){render();return}await new Promise(done=>{addEventListener("hashchange",()=>done(),{once:true}); location.hash=r})}',path)
def csvfile(a):
 with p.expect_download() as dl:click(a)
 return list(csv.DictReader(dl.value.path().read_text().splitlines()))
def check(x):
 assert ev(x), x[:190]
def monitor():
 p.on('pageerror',lambda e:data['errors'].append(str(e.stack or e)[:250]))
 p.on('request',lambda r:data['requests'].append(r.url[:110]) if re.match('https?://',r.url) else None)
 p.set_default_timeout(10000)
def snap(name):
 if 'shots' in sys.argv:p.screenshot(path=name+'.png')
with sync_playwright() as run, tempfile.TemporaryDirectory() as td:
 b=run.chromium.launch(executable_path=browser,args=['--no-sandbox'])
 for w,h in [(1320,800),(390,844),(320,640)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500,offline=True,reduced_motion='reduce')
  ev,click,wait,sel=p.evaluate,p.click,p.wait_for_function,p.select_option
  monitor();p.goto(file.as_uri(),timeout=32000);p.wait_for_selector('.hero');snap('entry'+str(w));check("$('#record5').paused")
  click('#enter03');wait("$('#record5').currentTime>0");check("$('#threshold03').dataset.scene==='1'")
  snap('portal'+str(w));click('#backGate5');click('#gateMute5');check("$('#record5').paused");click('#gateMute5')
  click('#enter03');click('#enter03');snap('shop'+str(w))
  check("$('#threshold03').dataset.scene==='2'");click('#enter03');check("!$('#threshold03')&&$('.hero.inside')!==null")
  snap('inside'+str(w));click('#music5');wait("$('#record5').currentTime>.03");d=ev("$('#record5').duration");assert 122<d<124
  snap('music'+str(w))
  if w>500:
   click('#playMusic5');check("$('#record5').paused");click('#repeat5');check("$('#record5').loop")
   p.set_input_files('#addSong5',wav(505,2));click('#playMusic5');wait("$('#record5').currentTime>.07")
   check("$('#record5').currentSrc.startsWith('blob:')");click('#clear5')
   click('#restart5');wait("$('#record5').currentTime>.08");data['music_seconds']=d
  click('#xMusic5');go('support');wait("$('#record5').paused");p.wait_for_selector('#singverse p')
  snap('nave'+str(w))
  go('iris/notes/valve');click('#baseline5');snap('valve'+str(w));vs=csvfile('#table5')
  assert len(vs)==9 and all(abs(float(r['balance']))<1e-11 for r in vs)
  assert abs(float(vs[6]['exhaust'])-float(vs[7]['exhaust']))<1e-12
  data['order_exhaust']=[float(r['exhaust']) for r in vs]
  click('#settle5');check("$('#fill5').value==='steady'");click('.route5[href="#labs/33/valve"]')
  wait("$('#bothWays5')!==null")
  for mode in ['1','.5']:
   sel('#time4',mode);click('#bothWays5');wait("!$('#pairOut5').hidden")
   vals=csvfile('#pairSave5');assert len(vals)==(129 if mode=='1' else 257)
   end=vals[-1];assert abs(float(end['exhaust_forward'])-float(end['exhaust_reverse']))<1e-11
   data['field_dif'+mode]=float(end['max_final_pressure_difference'])
   assert .008< data['field_dif'+mode]<.011
   if mode=='1':
    p.locator('#tracksPlot5').scroll_into_view_if_needed();snap('comparison'+str(w))
  click('#bothWays5');ev("$('#bothWays5').click()")
  go('iris/notes/valve');click('#asym5');a=csvfile('#table5')
  data['split30']=[float(r['exhaust']) for r in a[6:]]
  assert abs(float(a[6]['exhaust'])-float(a[7]['exhaust']))>.002
  click('.route5[href="#iris/coupled/valve"]');wait("$('#enabled5')?.checked");check("$('#ipreset').value==='still'")
  snap('drive'+str(w));click('#live5');wait("$('#live5').textContent==='Pause'");click('#live5')
  click('#see5');ev("document.querySelector('[data-do=istart]').click()");click('#stepNow5');check("$('#idesc5').textContent.includes('Exhaust')")
  execute=csvfile('#isave5');assert float(execute[0]['density_rms'])>0
  sel('#itype5','intake');sel('#istart5','empty');sel('#iorder5','reverse')
  sel('#iperiod5','1.12');ev("$('#idrive5').value=0; $('#idrive5').dispatchEvent(new Event('input',{bubbles:true}))")
  click('[data-do=ionce]');assert float(csvfile('#isave5')[0]['energy'])==0
  ev("$('#idrive5').value=.03; $('#idrive5').dispatchEvent(new Event('input',{bubbles:true}))")
  click('[data-do=iplay]');wait("$('#istat').textContent.includes('Running')");click('[data-do=iplay]')
  click('#isource5 a');wait("$('#fill5')?.value==='empty'");check("$('#order4').value==='reverse'&&$('#split4').value==='30'")
  for i in [3,33,34,38,63,72,73]:
   go('labs/'+str(i)+'/valve')
   wait("$('#model4')?.value==='valve'");click('#step4');check("$('#sample4').textContent.includes('Step 1 ')")
   check("document.documentElement.scrollWidth<=innerWidth+1")
   if i==33:
    snap('acoustic'+str(w));sel('#ltype5','exhaust');sel('#lstart5','steady');sel('#time4','.5')
    click('#run4');wait("!$('#sample4').textContent.startsWith('Step 0 ')");click('#run4')
    assert len(csvfile('#lsave5'))>0
    cube=csvfile('#save4');assert len(cube)==4096 and cube[0]['profile']=='still'
    click('#reset4');check("$('#lsave5').disabled")
  print('PASS',w,'entrance, music, chamber, 3D ports, 7 lab routes')
  go('forge');p.wait_for_selector('.crew6');check("!$('main audio')");snap('forge'+str(w))
  go('bible/kjv/JOH/1');p.wait_for_selector('#sendPassage6');click('#sendPassage6')
  check("$('#passage6').value.includes('In the beginning')");click('dialog[open] [data-do=close]')
  go('support');p.wait_for_selector('#singverse p');check("!$('main audio')&&!$('.crew6')");snap('still'+str(w))
  print('PASS readings and guides',w);p.close()
 b.close()
print(data)
Path('newchecks.json').write_text(json.dumps(data,indent=2))
assert not data['errors'] and not data['requests']
