"""Valve drive and periodic grid verification. Usage: python audit6.py path.html /path/to/chromium"""
from pathlib import Path
import sys,json,math,hashlib
from playwright.sync_api import sync_playwright
src=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
engine=sys.argv[2] if len(sys.argv)>2 else None
result={'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'errors':[],'requests':[]}
with sync_playwright() as run:
 for soft in [False]:
  b=run.chromium.launch(executable_path=engine,args=['--no-sandbox']+(['--disable-webgl'] if soft else []))
  p=b.new_page(offline=True,viewport={'width':1240,'height':1000},reduced_motion='reduce')
  p.set_default_timeout(18000)
  p.on('pageerror',lambda e:result['errors'].append(str(e.stack or e)[:250]))
  p.on('request',lambda r:result['requests'].append(r.url[:100]) if r.url.startswith(('http://','https://')) else None)
  p.goto(src.as_uri()+'#forge',timeout=32000)
  ev=p.evaluate
  p.wait_for_selector('.crew6')
  assert ev("!!core6.memory")
  result['timing']=ev("""()=>{
   let maxBalance=0,maxEnd=0,maxFlow=0,maxIdentity=0,n=0
   const sets=[default5.points,[1,1.012,1.121,1.15,2.5,3.004],[4.12,7.11,11.73,16.42,34,39.72,45],primeSignal(true,214,10000,.35).peaks.map(x=>x[0])]
   for(let points of sets)for(let tau of [.1,2,10])for(let swap of [true,false])for(let split of [.05,.30,.5,.95]){
    let s={...default5,points,params:[split,tau,swap]}
    if(split===.5){
     let [first,empty,cyc]=compare5(s)
     maxIdentity=Math.max(maxIdentity,Math.abs(empty.d),Math.abs(cyc.d),Math.abs(first.d+.5*(first.b.p-first.a.p)))
    }
    for(let order of ['original','reverse','shuffle'])for(let start of ['empty','half','steady']){
     let arg={...s,order,start},r=run5(arg)
     // Use a separate event loop which never samples the 3D time grid.
     let p=r.initial,vin=0,vout=0
     for(let cycle=0;cycle<2;cycle++)for(let row of r.rows){
      for(let index of [0,1]){
       let duration=row[2]*(index?(1-split):split),old=p
       if((index===0)!==swap){p=1-(1-p)*Math.exp(-duration/tau);vin+=p-old}
       else{p=p*Math.exp(-duration/tau);vout+=old-p}
      }
     }
     let box={n:8,dt:.035,steps:0,t:0,diag:()=>({energy:0,rms:0}),step(){this.steps++;this.t+=this.dt},inject(){}}
     let h=pump5(box,arg,{kind:'both',period:1.12,gain:.04})
     for(let j=0;j<2*h.N;j++)h.advance()
     maxBalance=Math.max(maxBalance,Math.abs(h.info.residual))
     maxEnd=Math.max(maxEnd,Math.abs(h.info.p-p),start==='steady'?Math.abs(p-r.initial):0)
     maxFlow=Math.max(maxFlow,Math.abs(vin-h.info.Vin),Math.abs(vout-h.info.Vout))
     n++
    }
   }
   return {n,maxBalance,maxEnd,maxFlow,maxIdentity}
  }""")
  print(result['timing'])
  assert all(k=='n' or x<1e-9 for k,x in result['timing'].items())
  result['drive']=ev("""()=>{
   const runs={}
   function trial(name,order,gain=.035,kind='both',half=false,grid=16,mhd=false){
    let q=fluxBox(grid,214,'still',half)
    if(!mhd)Object.assign(q.p,{bfield:false,heat:false,visc:false,memory:false})
    let h=pump5(q,{...default5,order,start:'steady'},{period:2.24,gain,kind})
    for(let i=0;i<h.N;i++)h.advance()
    let a=q.read(0),d=q.diag(),r=h.info
    const point=port5(grid)[0],i=cubeSample(point,grid)
    let col=0;for(let z=0;z<grid;z++)col+=(a[cubeSample([point[0],point[1],z],grid)]+1)/grid
    runs[name]={mean:a.reduce((s,v)=>s+v,0)/a.length,rms:d.rms,energy:d.energy,work:r.work,mag:d.mag,divB:d.div,peak:Math.max(...a.map(Math.abs)),probe:a[i],out:r.Vout,ray:opticalRay(col,.7,.1,550).transmission}
    return a
   }
   let a=trial('base','original'),b=trial('reversed','reverse'),c=trial('control','original',0),d=trial('intake','original',.035,'intake'),e=trial('exhaust','original',.035,'exhaust')
   let x=trial('double','original',.07),rep=trial('replay','original'),t=trial('halfStep','original',.035,'both',true)
   trial('coupled8','original',.035,'both',false,8,true);trial('coupled16','original',.035,'both',false,16,true);trial('coupled32','original',.035,'both',false,32,true)
   let max=f=>Math.max(...a.map((v,i)=>Math.abs(f(v,i))))
   return {runs,superposition:max((v,i)=>v-d[i]-e[i]),linearity:max((v,i)=>2*v-x[i]),reversal:max((v,i)=>v-b[i]),replay:max((v,i)=>v-rep[i]),timeStepDifference:max((v,i)=>v-t[i])}
  }""")
  d=result['drive']
  assert d['linearity']<1e-13 and d['superposition']<1e-12 and d['reversal']>.00001 and d['replay']==0
  assert d['runs']['control']['energy']==0 and d['runs']['base']['peak']>.00001
  assert d['runs']['coupled16']['mag']>0 and d['runs']['coupled16']['ray']!=d['runs']['control']['ray']
  assert all(abs(v['mean'])<1e-14 and v['divB']<1e-12 and v['peak']<.1 for v in d['runs'].values())
  print(d['runs']['base'],d['runs']['reversed'])
  b.close()
Path('advanced.json').write_text(json.dumps(result,indent=2))
assert not result['errors'] and not result['requests']
