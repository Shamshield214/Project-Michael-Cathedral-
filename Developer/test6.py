"""Local regression suite. Usage: python test6.py [path-to-HTML] [chromium-executable]."""
import sys, json, re, traceback, time, os, hashlib, math, statistics, wave, struct, csv
from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
engine=sys.argv[2] if len(sys.argv)>2 else None
results={};failures=[];errors=[];downloads=[];network=[]
def check(name,fn):
 try:
  value=fn()
  results[name]=value if value is not None else True
  print('PASS',name,str(value)[:120],flush=True)
 except Exception as e:
  print('FAIL',name,str(e)[:280],flush=True);failures.append([name,str(e)[:400]]);traceback.print_exc(limit=2)
def need(x,note='check failed'):
 if not x:raise ValueError(note)
def go(r,wait='main h1'):
 page.evaluate('async r=>{if(location.hash==="#"+r){render();return}await new Promise(done=>{addEventListener("hashchange",()=>done(),{once:true}); location.hash=r})}',r)
 page.wait_for_selector(wait,state='attached')
def ev(s,*args):return page.evaluate(s,*args)
def do(id): page.locator('[data-do="'+id+'"]').first.click()
def push(id):ev('a=>{let b=document.querySelector("[data-do="+a+"]");if(!b||b.disabled)throw Error(a+" unavailable");b.click()}',id)
def sel(id,k):page.locator('#'+id).select_option(str(k))
def txt(selector):return page.locator(selector).first.inner_text()
def wait(s):page.wait_for_function(s)
def choice(id,key):page.locator('#'+id+' [data-val="'+str(key)+'"]').click()
def fill(id,t):page.locator('#'+id).fill(str(t))
def file(id):
 with page.expect_download(timeout=5000) as got:do(id)
 dl=got.value;p=dl.path();need(p.stat().st_size>20);downloads.append([dl.suggested_filename,p.stat().st_size]);return p
def audio(q):
 wait('()=>{let e=document.querySelector("'+q+'");return e&&!e.paused&&e.currentTime>.06&&e.readyState>=2}')
 r=ev('q=>{let e=document.querySelector(q);e.pause();e.currentTime=e.duration*.45;return [e.duration,e.currentTime,e.error?.message]}',q)
 need(r[0]>0 and abs(r[1]/r[0]-.45)<.01 and not r[2],r);return round(r[0],2)
def home():
 go('home')
 for k,v in [('portal','gateway'),('front','gate'),('inside','garage'),('wraith','specter')]:
  choice('view',k);need(ev("s=>document.querySelector('.heroart .'+s).naturalWidth>0 && document.querySelector('.hero').classList.contains(document.querySelector('#view [aria-pressed=true]').dataset.val)",v))
 page.locator('#sentorb').click();choice('patrol','dock');need(ev("document.querySelector('#sentorb').classList.contains('docked')"))
 page.locator('#quiethint').click();page.locator('#quiethint').click();choice('patrol','off');need(not page.locator('#sentorb').is_visible())
 page.locator('#callSentinel').click();choice('patrol','roam');do('close')
 do('handoff');need(len(page.locator('#brief').input_value())>400);file('briefsave');do('close');do('credits');do('licenses');do('close');do('search');do('close')
 return '4 scenes, guide, dock, hide, return, quiet, chat text, sources, licenses, search'
def prime():
 go('iris/notes');need('25 / 25' in txt('#peakcount'))
 do('tones');d1=audio('#paudio');do('silence');need(ev("document.querySelector('#paudio').currentTime===0"))
 with wave.open(str(file('pwav')),'rb') as w:
  n=w.getframerate();a=struct.unpack('<%dh'%w.getnframes(),w.readframes(w.getnframes()))
  hz=[]
  for i in range(3):
   start=int(n*(.72*i+.03));v=a[start:start+int(.44*n)];cross=[j for j in range(len(v)-1) if v[j]<0<=v[j+1]]
   hz.append(round(n*(len(cross)-1)/(cross[-1]-cross[0]),2))
  need(max(abs(x-y) for x,y in zip(hz,[246.94,367.27,436.95]))<.2,hz)
 do('hits');d2=audio('#paudio');do('silence')
 choice('phases','random');a=page.locator('#pseed').input_value();do('reshuffle');need(a!=page.locator('#pseed').input_value());fill('pseed',214);do('repeatphase')
 a=file('pcsv').read_bytes();do('repeatphase');need(a==file('pcsv').read_bytes());need('Seed 214' in txt('#meaning'))
 do('hits');audio('#paudio');do('silence')
 do('pgroup');do('pgroup');need('Stopped' in txt('#pgroupmsg'))
 do('pgroup');page.wait_for_function('document.querySelector("#pgroupmsg").textContent.includes("32 / 32")',timeout=15000)
 group=list(csv.reader(file('pgroupcsv').read_text().splitlines()));need(len(group)==34 and group[2][1]=='214' and int(group[2][-1])==len(a.splitlines())-1,group[:3])
 page.locator('#ploop').click();need(ev("document.querySelector('#paudio').loop"))
 sel('pitch','432');need('432' in txt('#pitches'));sel('pcount','500');page.locator('#pcut').press('ArrowRight');page.locator('#spectrum').click()
 choice('phases','original');sel('pcount','10000')
 return dict(tones=hz,durations=[d1,d2],seed214Peaks=len(a.splitlines())-1)
def sanctuary():
 go('support');d=[]
 wait('document.querySelectorAll("#singverse p").length===6');need('still waters' in txt('#singverse'))
 need(not page.locator('#sentorb').is_visible());need(not page.locator('#linepace').count())
 need(not page.locator('main audio').count());need(page.locator('.serpent6').count()==1)
 for id in ['psalmBot6','prayerBot6']:
  page.click('#'+id);d.append(len(page.input_value('#passage6')));need(d[-1]>200);do('close')
 page.locator('details summary').filter(has_text='Grounding exercise').click();do('minute');do('stop');go('home')
 return d
def integrated():
 go('iris/coupled')
 page.locator('#isetup summary').click();do('istart');do('ionce');need('1 step' in txt('#istat'),txt('#istat'));do('iplay');wait("parseInt(document.querySelector('#istat').textContent.split('·')[1])>=10");do('iplay')
 do('isonic');wait("document.querySelector('#isoundmsg').textContent.includes('Snapshot')");do('iquiet')
 do('idrop');do('ionce');need('NaN' not in txt('#idyes'))
 page.locator('#itransport').click();v=txt('#idyes');do('ionce');need(v==txt('#idyes'));page.locator('#itransport').click()
 page.locator('#ireact').click();do('ionce');page.locator('#ireact').click()
 for name in ['ikf','ikr','idiff','iwidth','ilinepower']:page.locator('#'+name).press('ArrowRight')
 do('iline');lines=list(csv.reader(file('iwrite').read_text().splitlines()));need(len(lines)==162 and all(0<float(t[1])<=1 for t in lines[1:]))
 for k in ['sound','heat','bfield','gravity','visc','memory']:
  page.locator('#i'+k).click();page.locator('#i'+k).click()
 page.locator('#ilambda').press('Home');a=txt('#iray');page.locator('#ilambda').press('End');need(a!=txt('#iray'))
 page.locator('#ibeta').press('ArrowRight');page.locator('#iscatter').click();need(page.locator('#ilambda').is_disabled());page.locator('#iscatter').click()
 for name in ['iB','inu','ikappa','ipower','iopacity','izoom','igain','iz']:page.locator('#'+name).press('ArrowRight')
 page.locator('#igravity').click();page.locator('#iJ').press('ArrowRight');page.locator('#igravity').click()
 for k in ['ipulse','ivortex','itherm','iread','ierase']:do(k)
 for k in ['pressure','7','1','2','3','curl','4','5','6','8','a','b','0']:sel('iobs',k)
 for k in [0,1,2]:choice('islice',k)
 page.locator('#icut').click();page.locator('#icut').press('ArrowLeft');page.locator('#icloud').press('ArrowRight');do('iview');page.locator('#iplane').click()
 for k in ['pulse','pair','sound','alfven','scatter']:sel('ipreset',k);do('ionce')
 for n in [8,32,16]:
  sel('igrid',n);do('ionce');need('NaN' not in txt('#inumbers'))
 sel('istep','2');sel('irate','4');do('irand')
 f=file('idata');need(len(f.read_text().splitlines())==4097);d=f.read_bytes();do('istart');need(d==file('idata').read_bytes());do('ionce');need(d!=file('idata').read_bytes())
 file('itrace');file('ipng');do('testsim');need(page.locator('.benchrow').count()>=10 and 'Review' not in txt('#modal'));do('close');return '5 starts, 3 grids, 9 switches, 13 observables, 3 slices, interventions, audio, deterministic reset, exports'
def gravity():
 go('iris/swarm');do('xreset');v=txt('#xmetrics');do('xstep');need(v!=txt('#xmetrics'));do('xreset');need(v==txt('#xmetrics'))
 do('xrandom');need(v!=txt('#xmetrics'));do('xkick');page.locator('#exploreCanvas').press('ArrowRight')
 for k in ['disk','two','cloud']:sel('xp',k);do('xreset');do('xstep');need('0.008' in txt('#xmetrics'))
 for k in ['xg','xe','xv','xn','xzoom','xrate']:page.locator('#'+k).press('ArrowRight')
 do('xhome');file('xpng');rows=list(csv.reader(file('xcsv').read_text().splitlines()));need(len(rows)==1+int(page.locator('#xn').input_value()) and all(len(r)==10 for r in rows))
 do('xrun');page.wait_for_timeout(320);do('xrun');need('0.008' not in txt('#xmetrics'));return txt('#xmetrics')
def volume():
 go('iris/volume');do('reset3')
 for n in [16,24,32,40,16]:choice('vn',n)
 for m in ['wave','heat','em3']:
  choice('vk',m)
  for t in ['pulse','pair','mode']:
   choice('vi',t);do('step3');need('step 1 ' in txt('#vlabel'),txt('#vlabel'));need(not txt('#vwarn'))
 for j in range(6):choice('emselect',j)
 for j in range(3):choice('plane',j)
 choice('vd','half');do('step3');page.locator('#v3').press('ArrowLeft');page.locator('#vcut').press('ArrowRight');do('peak3');do('view3')
 do('exact3');do('run3');page.wait_for_timeout(320);do('run3');file('csv3');file('png3');file('probecsv');do('freshtrace');do('checkcube');need(txt('#modal').count('Pass')==3);do('close')
 return '3 equations × 3 starts, 4 grid sizes, 6 EM components, reference checks'
def plasma():
 go('iris');do('reset');do('step');need('1 step' in txt('#running'))
 page.locator('#field').press('ArrowUp');sel('labDt','.02' if ev("document.querySelector('#labDt').options[1].value==='.02'") else '0.02')
 for k in ['no','yes']:choice('seedrun',k);do('step')
 count=ev("()=>{let q=[...document.querySelectorAll('[data-layer]')];q.forEach(x=>x.click());return q.length}");do('restore');page.locator('#driftguard').click();do('pause');page.wait_for_timeout(150);do('pause')
 file('snap')
 return count
def legacy():
 counts={}
 for route in ['swarm2','pair','wave','charges','pic','em','em2']:
  go('iris/'+route);do('step');need('Paused' in txt('#running'),route)
  ids=ev('''()=>Array.from(document.querySelectorAll('#flows button,#examples button'),t=>t.dataset.val)''')
  for t in ids:
   choice('flows' if route in ['pair','swarm2'] else 'examples',t);do('step')
   need('NaN' not in txt('#metrics') and 'undefined' not in txt('#metrics'),route+' '+txt('#metrics'))
  counts[route]=len(ids) or 1
  do('expand');do('expand');do('pause');page.wait_for_timeout(105);do('pause');do('reset');do('step')
  if route=='swarm2':
   do('randomswarm');need(page.locator('#swarmseed').input_value()!='214');fill('swarmseed','214');page.locator('#swarmseed').press('Tab')
   page.locator('#drive').click();choice('pointer','pull');page.locator('#field').click();page.locator('#observe').click();sel('background','tide')
  if route=='pair':fill('seed',872);page.locator('#lambda').press('ArrowLeft')
  if route=='wave':page.locator('#overlay').click()
  file('snap')
 return counts
def labs():
 go('labs');do('laball');need(page.locator('.studycard').count()==120);fill('labfilter','DNA');need(page.locator('.studycard').count()>0);do('laball')
 res=ev('''()=>{let tests=[],errors=[];let action=i=>document.querySelector('[data-do='+i+']').click()
 for(let i=0;i<120;i++){
  try{clean();clean=()=>{};main.oninput=null;studyLabs(String(i));if(!main.querySelector('h1').textContent.includes(pmStudies[i][1]))throw Error('wrong heading')
  let m=studyModels[i];if(!m){action("reveal");if(document.querySelector("#lresponse").hidden)throw Error('not shown');action("reveal");tests.push(1);continue}
  for(const x of [+m.X[1],+m.X[4],+m.X[2]])for(const y of [+m.Y[1],+m.Y[4],+m.Y[2]]){
   if(!Number.isFinite(m.fn(x,y)))throw Error('non-finite result')
   let xx=document.querySelector('#labX'),yy=document.querySelector('#labY');xx.value=x;yy.value=y;xx.dispatchEvent(new Event('input',{bubbles:true}));if(document.querySelector('#lvalue').textContent!==PM.f(m.fn(+xx.value,+yy.value)))throw Error('bad render')
  }
  action("lpin");action("lrnd");action("lreset");tests.push(9)
  }catch(e){errors.push([i,String(e)])}
 }
 return {count:tests.length,n:tests.reduce((x,y)=>x+y),errors}}''')
 need(not res['errors'],res)
 go('labs/31');file('lexport');page.locator('#curveLab').click()
 for i in [33,34]:
  go('labs/'+str(i));do('laudio');audio('#laud');do('lstop');file('lWav')
 go('labs/112');fill('reflection','test');do('reveal');file('rsave');do('rclear')
 go('labs/72');first=ev("document.querySelector('#slit').toDataURL()");page.locator('#labX').press('ArrowRight');need(first!=ev("document.querySelector('#slit').toDataURL()"))
 return res
def extra():
 go('labs/53')
 def saveTrial():
  with page.expect_download(timeout=5000) as got:page.locator('#wsave').click()
  dl=got.value;f=dl.path();downloads.append([dl.suggested_filename,f.stat().st_size]);return json.loads(f.read_text())
 before=saveTrial();page.locator('#wag').click();after=saveTrial();need(after['paths']!=before['paths'])
 for name in ['wpop','wfreq','wfit']:page.locator('#'+name).press('ArrowRight')
 page.locator('#wdefault').click();page.locator('#wrepeat').click();need(before==saveTrial())
 for freq in [0,1]:
  need(ev('f=>finitePaths(214,80,f,1).flat().every(x=>x===f)',freq))
 go('labs/88');fill('wmessage','Orbit Δ');page.locator('#wchance').press('Home')
 msg=saveTrial()['run'];need(msg['rError']==msg['cError']==0 and msg['triple']=='Orbit Δ')
 page.locator('#wchance').press('End');msg=saveTrial()['run'];need(msg['rError']==msg['cError']==msg['bits']>0)
 page.locator('#wdefault').click();page.locator('#wag').click();page.locator('#wrepeat').click()
 return '12 × 50 generations, absorbing endpoints and seed replay. UTF-8 channel verified at 0 and 1.'
def experiments():
 v=ev('''()=>{
 const r={};let seeds=[]
 for(let i=214;i<=245;i++){let a=primeSignal(true,i);seeds.push([i,a.hits.length,a.peaks.length])}
 let reference=primeSignal(),off=0;
 for(let [x,y] of reference.peaks){
  let total=0
  for(let j=0;j<reference.num;j++)total+=(1-zHeights[j]/reference.T)*Math.cos(zHeights[j]*Math.log(x))
  off=Math.max(off,Math.abs(y-2*Math.PI*x/reference.T*(1-1/(x*x*x-x)-2*total/Math.sqrt(x))))
 }
 r.prime={aligned:[reference.hits.length,reference.peaks.length],heightDifference:off,shuffledSeedHitsPeaks:seeds}
 for(let J of [.5,1,1.5]){
  let p=fluxBox(16,214,'sound');Object.assign(p.p,{gravity:true,J,heat:false,visc:false,bfield:false})
  for(let i=0;i<28;i++)p.step()
  let m=p.read(0)[0],ideal=.03*Math.cos(Math.PI/16)*(J>1?Math.cosh:Math.cos)(2*Math.PI*p.t*Math.sqrt(Math.abs(1-J)))
  r['gravity'+J]={actual:m,exact:ideal,error:Math.abs(m-ideal)}
 }
 let p=fluxBox(16,214,'scatter')
 for(let i=0;i<24;i++)p.step()
 let initial=p.read(0),stored=p.read(8);p.recall(.45);let diff=p.read(0).map((d,i)=>d-initial[i])
 p.recall(0);p.recall(.45);let after=p.read(0)
 r.memory={amplitude:Math.max(...diff),error:Math.max(...diff.map((d,i)=>Math.abs(d-.45*stored[i]))),erased:Math.max(...diff.map((d,i)=>Math.abs(after[i]-initial[i]-d)))}
 r.voxel=cubeCheck()
 return r
 }''')
 need(all(v[k]['error']<2e-6 for k in v if k.startswith('gravity')),v)
 need(v['prime']['aligned']==[25,25] and v['prime']['heightDifference']<.0001,v['prime']);need(v['memory']['amplitude']>0 and max(v['memory']['error'],v['memory']['erased'])<1e-12)
 return v
def bible():
 go('bible/web/JOH/1','#rpages');need('Word' in txt('#verse-1'))
 sel('rcompare','kjv');wait('document.querySelector("#rother .pageleaf")');sel('rcompare','');do('rplus');do('rminus');do('rmark');file('rsaveText')
 fill('rterm','Genesis 1:1');page.locator('#rterm').press('Enter');wait('document.querySelector("#rbook")?.value==="GEN"')
 fill('rterm','light');page.locator('#rterm').press('Enter');page.locator('#rmore').click();page.locator('#rback').click()
 for ed in ['lxx','kjv','web']:
  sel('edition',ed);wait('document.querySelector("#edition")?.value==="'+ed+'"');need('beginning' in txt('#verse-1').lower())
 sel('rbook','PSA');wait('document.querySelector("#rbook")?.value==="PSA"');sel('rchap',23);wait('document.querySelector("#rchap")?.value==="23"');need('shepherd' in txt('#verse-1').lower())
 report=ev('''async()=>{let out={};for(let id of Object.keys(libraryTexts)){
 let x=await getEdition(id);out[id]=[Object.keys(x.refs).length,x.seq.length,x.rows.length,x.rows.filter(v=>v[3].length===0).length]
 }
 let src=await getEdition("kjv")
 out.missing=chapters.flatMap(t=>[t.read,...t.links]).filter(t=>{let m=bookRequest(t);return !m||!src.refs[m[0]]?.[m[1]]})
 return out}''')
 need(not report['missing'],report);return report
def library():
 go('archive');fill('query','QLE');do('resetsearch');do('more');go('read/'+ev('findDoc("QLE_Discipline_Map.md").id'));do('raw');do('font');file('docSave');do('handoff');do('close')
 go('map');sel('keyto','1');wait('document.querySelector(".routemap")');file('saveroute');file('allkeys')
 go('atlas');sel('formula',ev('EngineKit.REGISTER[1].id'))
 for k in ['cue','gate','context']:
  go('tune/'+k);do('pinpoint');page.locator('#heat').press('ArrowLeft');do('backpoint');do('unpin');do('resetplot');file('csv');file('mapcsv')
 go('sentinel');fill('check0','Where is structural memory measured?');do('runcheck');do('askcheck');do('close');file('savecheck');do('wipe');do('confirmwipe')
 go('study/1');do('walk');do('walk');do('storyall');fill('storyfind','John');file('progresssave');file('storysave');return ev('[docs.length,Object.keys(sourceText).length,chapters.length]')
def math():
 v=ev("pmChecks()");need(all(q['pass'] for q in v),v);return v
def widthtest():
 r=ev('''()=>{let bad=[],n=0;for(let j=0;j<120;j++){history.replaceState({},'', '#labs/'+j);render();n++;if(document.documentElement.scrollWidth>innerWidth+1)bad.push([j,document.documentElement.scrollWidth])}return {n,bad}}''')
 need(not r['bad'],r['bad']);return r
def mobile():
 errors=[]
 for route in ['home','forge','iris/coupled','iris/volume','iris/swarm','iris/notes','iris','iris/swarm2','iris/pair','iris/wave','iris/charges','iris/pic','iris/em','iris/em2','bible','study/1','map','labs','support','archive','atlas','tune/gate','tune/cue','tune/context','sentinel']:
  go(route,'#rpages' if route=='bible' else 'main h1');r=ev('[innerWidth,document.documentElement.scrollWidth]'); 
  if r[1]>r[0]+1:errors.append([route,r])
 need(not errors,errors)
 go('home');page.locator('[data-do=menu]').tap();page.locator('.nav a[href="#iris/coupled"]').tap();page.wait_for_selector('#icloud');page.locator('[data-do=ionce]').tap();page.locator('#icut').tap()
 go('iris/notes');page.locator('[data-do=tones]').tap();audio('#paudio');do('silence')
 go('bible','#rpages');page.locator('#verse-1 a').tap()
 return '25 routes plus touch actions'
def referenceCases():
 # One independently specified input/output point per distinct curve. These
 # points catch scale, sign, unit and wiring changes, not all modeling errors.
 from math import pi, exp, cos, log, sqrt, asin
 pts=[
 (90,3,3),(3,-2,-6),(90,-2,2),(1,pi, -1),(.5,3,.875),
 (100,5,.5),(10,2,100),(2,.5,1/exp(1)),(3,4,5),(.5,100,.2),
 (1,-1,0),(4,2,sqrt(3)),(.5,650,1300),(1,.3,1),(2,8,2),
 (180,1,0),(.25,.9,.7),(.5,10,5),(2,2,1/exp(1)),(0,.2,1),
 (0,2,-4),(8,.25,3.75),(.4,.4,.5),(3,4,5),(2,2,.5),
 (2,.5,4*pi*sqrt(2)),(.5,-2,-.5),(1,30,pi*pi),(.6,4,5),(3,4,-7),
 (3,2,6),(1000*asin(.0055),100,0),(2,2,2/exp(2)),(1,300,sqrt(120561)/2),(440,432,8),
 (300,600,.5),(.5,2,log(2)),(0,3,.75),(175,35,.1),(0,1,.1),
 (1,2,-1),(.5,100,50),(3,.5,.125),(2,2,.5),(20,20,15*(1-1/exp(1))),
 (pi/2,1,1),(10,10,0),(1,4,.5),(3,2,6),(1,-4,-4),
 (9.5,10,.5),(1,1,1/exp(1)),(2,.5,1-1/exp(1)),(.5,2,2/3),(1,300,0),
 (10,1,29.5325),(2,3,log(2)),(6,3,1),(8,5,15),(1,0,0),
 (37,10,7),(1,2,-2),(.25,2,-1),(1,2,exp(-.12*pi*pi)),(30,3,1),
 (3,2,-18),(.5,10,40),(1,2,1/sqrt(3)),(90,2,4),(2,3,8),
 (2,.5,1/exp(1)),(.5,4,0),(2,2,.01*pi),(1,4,.5),(2,90,.25),
 (4,10,2),(3,1.5,-.125),(.3,1361,(1361*.7/4/5.670374419e-8)**.25),(1,8.98,0),(2,3,6*(1-1/exp(1))),
 (3,.5,1),(90,.5,0),(.5,.5,.8),(123,3,41),(1,.5,1/exp(1)),
 (3,5,15),(16,4,20),(6,3,729),(.5,5,0),(1,1,1/exp(1)),
 (11,.5,5),(-2,0,.5),(4,8,.5),(4,1,0),(0,.5,.5),
 (2,3,8),(.6,.3,.4),(8,10,30),(4,.5,.5),(48,16,2),
 (50,1,.25),(6,500,4168),(.1,.1,.5),(5,.25,.4),(4,.5,.0625)]
 assert len(pts)==105
 records=[[i,*v] for i,v in enumerate(pts)]+[[119,.5,4,-1]]
 values=ev("rows=>rows.map(([i,x,y])=>studyModels[i].fn(x,y))",records)
 rel=[abs(g-e)/max(1,abs(e)) for g,(_,x,y,e) in zip(values,records)]
 need(max(rel)<1e-10,[(row,g) for row,g,d in zip(records,values,rel) if d>=1e-10])
 return dict(count=len(rel),maxScaledError=max(rel))

def otherActions():
 # Install a test clipboard only in the disposable browser context.
 ev('''()=>{window.clips=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async (value)=>{clips.push(value)}},configurable:true})}''')
 def clipboard(action):
  n=ev('clips.length');do(action);v=ev('clips.map(s=>s.length)');need(len(v)==n+1 and v[-1]>15,[action,v])
 go('home');do('handoff');clipboard('briefcopy');clipboard('linkcopy');do('close')
 go('support');page.locator('details summary').filter(has_text='Grounding exercise').click();clipboard('contact')
 go('map');clipboard('keycopy');do('shamguide');need(page.locator('dialog[open]').count()==1);do('close')
 go('read/'+ev('findDoc("QLE_Discipline_Map.md").id'));do('raw')
 clipboard('docCopy');do('docAI');need('QLE_Discipline_Map' in page.locator('#brief').input_value());do('close')
 do('next');need('Part 2' in txt('#paging'));do('prev');need('Part 1' in txt('#paging'))
 go('sentinel');fill('check0','Can measured delay explain the effect?');do('review');sel('evidence','Simulation');do('jump')
 need(ev("document.activeElement.id.startsWith('check')"));clipboard('copycheck');do('wipe');do('confirmwipe')
 go('study/2');do('walk');page.once('dialog',lambda dialog:dialog.accept());do('storyclear');need(txt('#storydone').startswith('0 of 79'))
 return {'testClipboardLengths':ev('clips.map(s=>s.length)'),'readingMarksCleared':True}
def probeTest():
 counts=[]
 for r in ['iris','iris/swarm2']:
  go(r);do('step')
  if r=='iris/swarm2':choice('flows','memory');do('step')
  page.locator('#overview').press('ArrowLeft');page.locator('#detail').click()
  for s in ['measure','widthCells','blockSize']:
   vals=ev("id=>Array.from(document.querySelector('#'+id).options,t=>t.value)",s)
   for v in vals:sel(s,v)
   counts.append(len(vals))
  sel('measure',ev("document.querySelector('#measure').options[0].value"))
  page.locator('#peakCell').click()
  page.locator('#lockPeak').click();need('locked' in txt('#scaleKey'));page.locator('#lockPeak').click()
  page.locator('#curve button').first.click()
  with page.expect_download(timeout=5000) as d:page.locator('#exportGrid').click()
  dl=d.value;f=dl.path();downloads.append([dl.suggested_filename,f.stat().st_size])
  rows=list(csv.reader(f.read_text().splitlines()));need(len(rows)==1025 and all(len(row)==len(rows[0]) for row in rows))
 go('iris/volume');sel('vspeed','3')
 for key in ['vzoom','vcutoff','vgain','vdepthN']:page.locator('#'+key).press('ArrowRight')
 return counts
def motion():
 page.emulate_media(reduced_motion='no-preference');go('home')
 page.locator('#callSentinel').click();choice('patrol','roam');do('close')
 a=page.locator('#sentorb').bounding_box();page.wait_for_timeout(670);b=page.locator('#sentorb').bounding_box()
 need(a!=b,[a,b])
 go('iris/coupled');wait("document.querySelector('#istat').innerText.includes('Running')");page.wait_for_timeout(380);do('iplay');a=txt('#istat')
 need('Paused' in a and '· 0 steps' not in a,a)
 page.wait_for_timeout(150);need(a==txt('#istat'))
 go('iris/swarm');wait("!document.querySelector('#xmetrics').innerText.startsWith('t = 0.000 ')")
 go('home');return 'Sentinel roamed, 3D motion started, pause held'

def grab(css):
 with page.expect_download(timeout=6000) as got:page.locator(css).first.click()
 dl=got.value;p=dl.path();need(p.stat().st_size>20);downloads.append([dl.suggested_filename,p.stat().st_size]);return p
def timing4():
 go('iris/notes')
 for j,hz in enumerate([144,432,528]):
  page.locator('.freq4').nth(j).fill(str(hz));page.locator('.solo4').nth(j).click();audio('#paudio');do('silence')
  with wave.open(str(file('pwav')),'rb') as w:
   n=w.getframerate();a=struct.unpack('<%dh'%w.getnframes(),w.readframes(w.getnframes()))
   v=a[1200:14000];cross=[i for i in range(len(v)-1) if v[i]<0<=v[i+1]]
   need(abs(n*(len(cross)-1)/(cross[-1]-cross[0])-hz)<.16)
 for j in range(3):page.locator('.tone04').nth(j).click()
 need(not ev("$('#paudio').hasAttribute('src')"));page.click('#ratio4');need(ev("$$('.tone04').every(v=>v.checked)"))
 sel('events4','primes');a=txt('#result4');sel('order4','reverse');b=txt('#result4');need(a!=b,(a,b))
 sel('order4','shuffle');page.click('#swap4');sel('timing04','gaps')
 page.locator('#split4').press('ArrowRight');page.locator('#tau4').press('ArrowLeft')
 page.click('#null4');need('128' in txt('#nullresult4'))
 page.click('#listen4');audio('#paudio');page.click('#stop4')
 grab('#wave4');rows=list(csv.reader(grab('#vsave4').read_text().splitlines()))
 need(len(rows)==17 and len(rows[0])==len(rows[1]),[rows[0],rows[1]])
 r=ev("""()=>{let err=0,n=0,x=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59]
 for(let reverse of [true,false])for(let k of ['original','reverse','shuffle'])for(let tau of [.1,2,10])for(let f of [.05,.5,.95]){
 let a=valveRun(x,k,214,f,tau,reverse);err=Math.max(err,Math.abs(a.balance))
 if(a.rows.some(r=>r[7]<0||r[7]>1||r[8]<0)||a.rows.at(-1)[4]!==59)throw Error('bound')
 n++
 }return {err,n}}""")
 need(r['err']<1e-12,r)
 return dict(cases=r,original=a,reverse=b)
def checkvol4():
 go('labs/33');page.locator('summary').filter(has_text='3D experiments').first.click()
 page.wait_for_selector('#step4')
 for m in ['wave','em3','heat','packet','tracer']:
  sel('model4',m);sel('initial4','mode');sel('time4','.5')
  page.click('#step4');need('Step 1 ' in txt('#sample4'),txt('#sample4'))
  page.click('#run4');wait("!$('#sample4').textContent.startsWith('Step 1 ')");page.click('#run4')
  if m=='em3':sel('component4','5')
  page.locator('#slice4').click();page.locator('#yaw4').press('ArrowRight');page.locator('#z4').press('ArrowLeft')
  page.click('#reset4');need(txt('#sample4').startswith('Step 0 '))
  sel('initial4','pair');sel('time4','1')
  csv4=grab('#save4').read_text().splitlines();need(len(csv4)==4097)
 r=ev("""()=>{let a={},count=0
 for(let name of ['wave','heat','em3','packet','tracer'])for(let scale of [.5,1])for(let init of ['mode','pulse','pair']){
 let c=(['packet','tracer'].includes(name)?spectral4:newCube)(name,16,init,scale)
 for(let j=0;j<80;j++)c.step()
 let err=Math.abs(c.diagnostics().inv-c.initial.inv)
 if(!Number.isFinite(err)||err>1e-9)throw Error(name+init+err)
 a[name]=Math.max(a[name]||0,err);count++
 if(init==='mode'&&name==='tracer'){
 let t=c.t,ta=2*Math.PI
 let delta=Math.max(...c.u.map((v,j)=>Math.abs(v-Math.cos(ta*((j%16+(j>>4&15)+(j>>8)+1.5)/16-1.35*t))*Math.exp(-.003*t*3*ta*ta))))
 if(delta>1e-10)throw Error('tracer phase '+delta);a.tracerExact=delta
 }
 if(init==='mode'&&name==='packet'){
 let t=c.t,ta=2*Math.PI
 let err=Math.max(...c.u.map((v,j)=>Math.abs(v-Math.cos(ta*(j%16+(j>>4&15)+(j>>8)+1.5)/16-.6*ta*ta*t)**2)))
 if(err>1e-10)throw Error('packet phase '+err);a.packetExact=err
 }
 }return {count,a}}""")
 return r
def graphs4():
 go('labs')
 r=ev("""()=>{let bad=[],n=0
 for(let i=0;i<120;i++){
 if(!studyModels[i])continue
 clean();clean=()=>{};main.oninput=null;studyLabs(String(i))
 function snap(s,frac){
 let el=$('#lab'+s);el.value=Number(el.min)+frac*(el.max-el.min);el.dispatchEvent(new Event('input',{bubbles:true}))
 let data=$('#curveLab').getContext('2d').getImageData(0,0,840,400).data
 let hash=13
 for(let k=0;k<data.length;k+=4)hash=Math.imul(hash^data[k],16777619)
 return hash
 }
 if(snap('X',.23)===snap('X',.72))bad.push('X'+i)
 if(new Set([snap('Y',.18),snap('Y',.52),snap('Y',.82)]).size===1)bad.push('Y'+i)
 n++
 }return {bad,n}}""")
 need(not r['bad'],r);return r
def forge4():
 go('iris/notes');sel('events4','primes')
 go('forge');page.wait_for_selector('.stage4.crew6',timeout=12000)
 page.click('#demo4');wait("$('.stage4').dataset.state==='locked'");need('identity' in txt('#verdict4'))
 fill('fo4','I meant to ask a question.');page.click('#open4');need(ev("$('.stage4').dataset.state==='corrected'"))
 page.click('#ftiming');need('Both fill balances' in txt('#verdict4'))
 for i in range(7):
  page.click('#next6');need(len(txt('#sham4'))>6)
 page.click('#guide4');page.click('#quietmotion4');page.click('#quietmotion4');do('close')
 fill('fquestion','Psalm 23:2');page.click('#fsearch');wait("$('#fhits').innerText.includes('still waters')")
 fill('fquestion','How do gravity and light interact?');page.click('#fsearch');need(page.locator('#fhits a').count()>1)
 fill('fnotes','PRIVATE_12345');page.click('#fbridge')
 need(ev("$('#foutput').value.includes('Prime')&&!$('#foutput').value.includes('PRIVATE_12345')"))
 page.click('#incl4');page.click('#ffull')
 r=ev("""()=>{let out=$('#foutput').value,docs4=docs.filter(d=>/QLE_5\\.1|Sentinel|Discipline_Map|Crosswalk|Working_Manuscript/i.test(d.name))
 return {n:docs4.length,full:docs4.every(d=>out.includes(sourceText[d.key])&&out.includes(d.path)),size:out.length,notes:out.includes('PRIVATE_12345')}}""")
 need(r['n']==18 and r['full'] and r['notes'] and r['size']>300000,r)
 grab('#fsave');grab('#fjournal')
 page.click('#flocal');fill('fquestion','changed');page.click('#frestore');need('gravity' in page.input_value('#fquestion'))
 page.set_input_files('#fimport',{'name':'note.md','mimeType':'text/markdown','buffer':b'<script>bad()</script>'})
 wait("$('#fnotes').value.includes('bad()')")
 page.once('dialog',lambda d:d.accept());page.click('#delete4');need(page.is_disabled('#pick4'))
 go('sentinel');fill('check0','Test coordinate');sel('evidence','Measurement');do('runcheck');need('LOCKED' in txt('#review4'));page.click('#send4')
 wait("$('.stage4')?.dataset.state==='locked'");fill('fe4','1.0 V on a bench meter');fill('fp4','Check with another meter.');page.click('#recheck4');need('independent review' in txt('#verdict4'))
 return r
def books4():
 go('bible/charles/ENO/108','#rpages');need('Enoch' in txt('#rpages'))
 sel('rcompare','gez');wait("$('#rother [lang=gez]')");do('rmark');go('bible/charles/JUB/50','#rpages');need('Jubilees' in txt('#rpages'))
 for n,k in [(1,36),(2,21),(3,10)]:
  go('bible/gez/'+str(n)+'MQ/'+str(k),'#rpages');need('Meqabyan' in txt('#rpages'));need('CC BY-SA' in file('rsaveText').read_text())
 return 'Enoch 108, Jubilees 50, Meqabyan 36/21/10, compare, bookmark, attribution'


def crew6():
 go('labs/33');need(ev('!!core6.memory'))
 fill('labY','325');wait("$('#phase4').textContent==='Live reading'");need('325' in txt('#sham4'))
 do('lpin');wait("$('#sent4').textContent.includes('Gold')")
 page.click('#fold6');go('map');need(ev("$('.crew6').classList.contains('fold6')"))
 page.click('#fold6');go('forge')
 page.locator('.botDeck6 summary').click()
 page.set_input_files('.botLoad6',{'name':'persona.json','mimeType':'application/json','buffer':b'{"name":"small","prompt":"test bot handoff"}'})
 wait("$('.prompt6').textContent==='test bot handoff'");fill('fquestion','test user question');page.click('#fbridge')
 need('test bot handoff' in page.input_value('#foutput'))
 go('bible/kjv/PSA/23','#rpages');page.click('#sendPassage6')
 v=page.input_value('#passage6');need('still waters' in v and 'test bot handoff' in v)
 page.locator('.botDeck6 summary').click();page.click('.clear6')
 need('test bot handoff' not in page.input_value('#passage6'));do('close')
 return 'Embedded WebAssembly, live readings, pin, fold, import, user-reviewed chapter and removal'
def tours4():
 go('labs/33');do('shamguide');page.wait_for_selector('dialog .tutor6',timeout=10500)
 page.click('#wn4');page.click('#wn4');need('3 of 3' in txt('#walkposition4'));page.click('#wb4');page.click('#wc4');need(ev("document.activeElement.id==='labY'"))
 go('forge');fill('fquestion','Trial');page.click('#demo4');page.click('#undo4');need(page.input_value('#fquestion')=='Trial')
 go('sentinel');fill('check0','Test missing input');sel('evidence','Derived result');do('runcheck');wait("$('.stage4')?.dataset.state==='locked'")
 fill('check1','Reference point');need(not page.locator('#review4').count());do('wipe');do('confirmwipe')
 return 'illustrated field tour, point to control, restore draft, inline lock, correction'

def attach(b,w,mobile):
 global page
 context=b.new_context(offline=True,viewport={'width':w,'height':844},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
 page=context.new_page();page.set_default_timeout(8500)
 page.on('pageerror',lambda e:errors.append(str(e.stack or e)[:260]))
 page.on('request',lambda r:network.append(r.url[:250]) if re.match(r'https?://',r.url) else None)
 page.add_init_script("""window.routesChecked=new Set();document.addEventListener('click',e=>{let a=e.target.closest('[data-do]');if(a)routesChecked.add(a.dataset.do)},true)""")
 page.goto(html.as_uri(),timeout=25000);page.wait_for_selector('.hero',timeout=15000)
 page.locator('#skip5').click()
 return context
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=engine,args=['--no-sandbox']);print(b.version,flush=True);results['browser']=b.version
  ctx=attach(b,1440,False)
  for test in [tours4,crew6,timing4,checkvol4,books4,forge4,graphs4,home,prime,sanctuary,integrated,gravity,volume,plasma,legacy,labs,extra,bible,library,math,experiments,referenceCases,otherActions,probeTest,motion]:check(test.__name__,test)
  actions=set(ev('Array.from(routesChecked)'));ctx.close()
  for w in [390,320]:
   ctx=attach(b,w,True)
   check('mobile'+str(w),mobile);check('labs'+str(w),widthtest);actions.update(ev('Array.from(routesChecked)'));ctx.close()
  source=html.read_text(encoding='utf-8')
  keys=set(re.findall(r"""act\(['"]([\w-]+)""",source))|set(re.findall(r'data-do="([a-zA-Z0-9-]+)"',source))
  print('ACTIONS',len(actions & keys),'/',len(keys),'missed',sorted(keys-actions))
  results['actions']={'declared':len(keys),'triggered':sorted(actions),'missed':sorted(keys-actions)}
  if keys-actions:failures.append(['missed actions',sorted(keys-actions)])
  b.close()
 data=dict(sha256=hashlib.sha256(html.read_bytes()).hexdigest(),bytes=html.stat().st_size,tests=results,failures=failures,errors=errors,network=network,downloads=downloads)
 Path('regression.json').write_text(json.dumps(data,indent=1))
 print('FAILURES',failures,'ERRORS',errors[:10],'network',network[:5],flush=True)
 if failures or errors or network:sys.exit(1)
