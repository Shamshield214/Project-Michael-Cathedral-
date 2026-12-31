function lens15(){
 const O=Observatory,{abs,min,max,sqrt,floor}=Math,small=innerWidth<720
 const presets=mode=>Object.assign(O.settings(mode),small?{N:mode==='star'?256:mode==='gas'?1300:2200}:{})
 const wasm=!!core6.orbit_push
 let s=presets(wasm?'orbit':'gas'),cam,sys,ref,custom=null,first,events=[],history=[],replay=null,frame,ended=false,running=!reduce(),speed=1,tool='orbit',section='Drive',drag=null,acc=0,last=0,drawAt=0,shown=0,dirty=true,active=true
 const q=id=>document.getElementById('l15'+id),f=(v,d=3)=>Number(v).toFixed(d),fmt=v=>v===0?'0':abs(v)<.0001||abs(v)>999?Number(v).toExponential(2):f(v,4)
 const btn=(id,label,extra='')=>`<button type="button" id="l15${id}" ${extra}>${label}</button>`
 const opt=(pairs,k)=>pairs.map(([v,l])=>`<option value="${v}" ${String(k)===String(v)?'selected':''}>${l}</option>`).join('')
 const modes=[['orbit','Charged field'],['gas','Plasma flow'],['star','Stellar cloud']]
 const sc={orbit:[[6,'Charge'],[3,'Speed'],[11,'Imposed magnetic field'],[7,'Self electric field']],gas:[[8,'Temperature'],[7,'Density'],[9,'Vorticity'],[3,'Speed'],[11,'Magnetic field'],[10,'Mean level']],star:[[7,'Density'],[3,'Speed']]}
 const label=(k,v)=>`<span>${k}</span><b>${v}</b>`
 main.innerHTML=`<div class="limit page" id="obs15">
 <div class="lh15"><div><div class="eyebrow"><i></i>Iris observatory</div><h1>Universe in a box</h1></div>
 <nav aria-label="Physical model" class="segments15" id="l15modes">${modes.map(([v,l])=>btn(v,l)).join('')}</nav></div>
 <div id="l15domain"><label>Box side <select id="l15side"><option value="1">1× · Original</option><option value="2">2× · 8× volume</option><option value="4">4× · 64× volume</option></select></label>
 <span>Changing size restarts the same cloud. Larger boxes give it room to spread. Each field cell grows too.</span></div>
 <section id="l15layout">
 <div id="l15frame">
 <div class="space15"><canvas id="l15sky" tabindex="0" aria-label="3D particles. Drag to rotate. Use arrow keys to orbit, plus and minus to zoom."></canvas>
 <div class="flag15"><span id="l15status"></span><span id="l15time"></span></div>
 <div class="tools15">${btn('fit','Fit box')}${btn('home',icon('reset',17),'aria-label="Reset camera" title="Reset camera"')+btn('full',icon('expand',17),'aria-label="Expand view" title="Expand view"')}</div>
 <div id="l15legend"></div><div id="l15probe" hidden></div>
 </div>
 <div class="foot15"><div>${btn('run','Pause','class="run15"')+btn('step','Step')+btn('restart','Reset')}<select aria-label="Playback speed" id="l15speed">${opt([[.25,'¼×'],[.5,'½×'],[1,'1×'],[2,'2×'],[4,'4×']],1)}</select></div>
 <div class="segments15" id="l15tools">${btn('rotate','Orbit')+btn('place','Interact')+btn('probeMode','Probe')}</div></div>
 <div class="tip15"><span id="l15tip"></span>${btn('fast','Release drive')}</div>
 </div>
 <aside><div class="side15"><div id="l15menu">${['Drive','Physics','View'].map(t=>btn(t,t)).join('')}</div>
 <div id="l15options"></div></div>
 <div id="l15seeds"><div><label for="l15seed">Seed</label><input id="l15seed" type="number" min="0" max="4294967295" step="1" inputmode="numeric">${btn('random','Random')}</div>
 <label class="check15"><input type="checkbox" id="l15compare"> Compare with drive off</label>
 <small id="l15seednote">Changes here restart both runs.</small></div></aside>
 </section>
 <section class="fold15" id="l15phaseLab">
 <div class="trace15"><h2>What stays together?</h2><small id="l15phase">Ready</small></div>
 <p>Start from the particles on screen. Keep the drive running, release it, then bring it back. Set wind to zero to release a formation you already see.</p>
 <div class="phaseRow">
 <label>Wind <input id="l15wind" type="number" min="0" max="600" value="10"></label>
 <label>Rest <input id="l15rest" type="number" min="1" max="600" value="10"></label>
 <label>Restart <input id="l15againTime" type="number" min="1" max="600" value="10"></label>
 <label>Link distance <select id="l15radius"><option>0.015</option><option selected>0.03</option><option>0.05</option><option>0.08</option></select></label>
 <label><input type="checkbox" id="l15dark"> Cut imposed fields during rest</label></div>
 <div class="phaseRow">${btn('begin','Run cycle','class="run15"')+btn('end','Stop cycle')+btn('phaseCsv','Cycle CSV')+btn('lifeCsv','Lifetimes CSV')}</div>
 <div id="l15chartBox" hidden><div class="phaseRow"><select aria-label="Cycle graph" id="l15phaseMetric"></select><small id="l15phaseValue"></small></div>
 <canvas id="l15phasePlot" aria-label="Cycle measurements over model time"></canvas>
 <p id="l15phaseResult"></p></div>
 <details><summary>How does the test work?</summary>
 <p>Durations use whole model time units. Samples are 0.2 apart. Vertical lines mark release and restart. This test keeps your particles, seed, drive and physics. The optional cut sets imposed E and B to zero during rest. Particle feedback stays as configured. Editing physics stops the schedule. Export before a reset.</p>
 <p>Groups contain at least three particles connected by distances up to the selected limit, including across periodic faces. A chain can join separate knots. Try another distance. Drawing links and trails has no effect on these counts.</p>
 <p>At release each group member records its nearest partner. Retention counts those pairs still within range. Lifetimes CSV lists each initial group’s first sample at or below half its original links during rest. A blank means the threshold was never observed. Reunions count in later samples. Recovery measures how long after restart the largest group takes to regain 90% of its release size, even if membership changes.</p>
 <p>Velocity alignment averages direction cosines from −1 to 1, skipping zero speeds. Separated pairs are original links now out of range. Amber uses one seeded shuffle of identities within each charge sign. This checks random pairing, without controlling for local density. Gaps mean no eligible measurement.</p></details></section>
 <section id="l15strand" class="fold15">
 <div class="trial15">${btn('tag','Tag a strand')}<select id="l15size" aria-label="Group size"><option>16</option><option selected>32</option><option>64</option></select>
 <span id="l15guide">Pause and tap a particle. Gold circles follow its closest 3D neighbors as they spread.</span></div>
 <div id="l15tracking" hidden>
 <div class="trial15"><select id="l15signal" aria-label="Tagged group graph"></select>${btn('clean','Hide links & trails')+btn('tagcsv','Group CSV')+btn('untag','Clear tag')}</div>
 <canvas id="l15strandplot" aria-label="Group history"></canvas><div id="l15summary"></div>
 <details><summary>How to read this</summary><p>Tap selects the closest visible dot on screen. Its group includes the nearest particles in 3D at that instant. Gold marks follow those same IDs. Orbit or slice to check depth. A restart clears the tag. Save Group CSV first.</p>
 <p>Each member has three nearest neighbors in the whole box, or fewer in tiny samples. Retention is the percentage of those original neighbor slots still occupied by the same IDs, ignoring order. Amber is the expected overlap for uniformly random neighbor identities. Spatial crowding alone can beat this baseline. The first drop to 50% measures neighbor turnover, not strand lifetime.</p>
 <p>Local count includes the anchor and all particles within radius 0.05 of it. Density divides by sphere volume. Width is the RMS distance from the best straight axis of the unwrapped group. Bends can increase width. Linearity is 1 minus the second spatial variance divided by the largest. Spin is angular momentum magnitude per unit mass about the moving group center. Helicity estimates velocity dotted with curl at the anchor using Gaussian smoothing of width 0.05. Kinetic change is per unit mass since tagging. It includes imposed work.</p>
 <p>Samples every 0.1 model time, most recent 12,000 samples. Only the main run is tracked.</p></details></div></section>
 <div id="l15notice" role="status"></div>
 <div class="trial15" id="l15test">${btn('trial','Run release test')}<span>Restart with your settings. Release the drive at t = 3 and measure at t = 6. Compare spin against an identical start with the drive off.</span></div>
 <div class="trial15" id="l15tubeBox"> ${btn('watch','Watch continuously')+btn('tube','Run tube test')}<span>Does the bright core carry particles in one direction? Keep your seed, particle data and field model. Restart with a pinned Z stir at x = −0.01, strength 0.14 and reach 0.18. The tube test stops at t = 33.29. Watch continuously keeps running.</span></div>
 <section id="l15metrics"></section>
 <label id="l15span">Graph history <select id="l15window"><option value="360">360 steps</option><option value="3000">3,000 steps</option><option value="12000" selected>12,000 steps</option></select></label>
 <div class="analysis15"><div><div class="trace15"><h2>Over time</h2><select aria-label="Time graph" id="l15metric"></select></div>
 <canvas aria-label="Time series" id="l15trace"></canvas><small id="l15key"></small></div>
 <div><div class="trace15"><h2>Distance from source</h2><span id="l15n"></span></div>
 <canvas aria-label="Counts by distance" id="l15bins"></canvas><small>Particles per shell · spacing 0.025 · <span id="l15outer"></span></small></div></div>
 <details class="fold15" id="l15science"><summary>What am I seeing? <span>Equations &amp; measurements</span></summary><div id="l15math"></div><div id="l15live"></div></details>
 <details class="fold15"><summary>Record &amp; replay <span>Import or export data</span></summary>
 <div class="data15">${btn('again','Replay run')+btn('recipe','Save run')+btn('load','Load run')+btn('csv','Measurements CSV')+btn('cloud','Particles CSV')+btn('input','Import particles')+btn('grid','Gas grid CSV')+btn('png','Snapshot')}</div>
 <input type="file" hidden id="l15file"><p id="l15filehelp"></p></details>
 <details class="fold15"><summary>Other Iris labs <span>2D reference &amp; benchmarks</span></summary>${irisTabs('iris/lens')}</details>
 <div class="mates15">${button('iris/swarm2','Original 2D field','iris','small')+button('iris/coupled','Wave lab','wave','small')+button('labs','Garage','layers','small')+button('atlas','Equation index','book','small')}</div></div>`
 const canvas=q('sky'),view=lensRenderer(canvas);cam=view.camera
 if(!wasm){q('star').disabled=q('orbit').disabled=true;cam.scalar=8;q('modes').insertAdjacentHTML('afterend','<small>Charged field and Stellar cloud need WebAssembly. Plasma flow and the original 2D field are available here.</small>')}
 const press=(id,v)=>q(id).setAttribute('aria-pressed',!!v)
 const click=(id,fn)=>q(id).onclick=fn
 let experiment=null,scheduled=false,internal=false
 const phaseLabels={largest:'Largest group',grouped:'Grouped (%)',clusters:'Group count',retained:'Original links (%)',alignment:'Velocity alignment',separated:'Separated pair alignment'}
 q('phaseMetric').innerHTML=opt(Object.entries(phaseLabels),'largest')
 function phaseReport(){
  const e=experiment
  q('begin').disabled=scheduled;q('end').disabled=!scheduled
  q('phaseCsv').disabled=!e;q('lifeCsv').disabled=!e?.groups.length
  for(const k of ['wind','rest','againTime','radius','dark'])q(k).disabled=scheduled
  q('chartBox').hidden=!e
  if(!e){q('phase').textContent='Ready';return}
  const a=e.rows,r=a.at(-1),k=q('phaseMetric').value,other=k==='retained'?'shuffled':k==='alignment'?'randomAlignment':null
  q('phase').textContent=(scheduled?(running?'Live':'Paused'):e.done?'Finished':'Stopped')+' · '+r.phase+' · '+r.elapsed.toFixed(1)
  q('phaseValue').textContent=(r[k]==null?'No sample':fmt(r[k]))+(other&&r[other]!=null?' · Shuffled '+fmt(r[other]):'')
  chart('phasePlot',a.map(v=>v[k]),other?a.map(v=>v[other]):null,false,[e.cfg.wind*5,(e.cfg.wind+e.cfg.rest)*5])
  const half=e.groups.filter(g=>g.half!==null).length
  q('phaseResult').textContent=r.step<e.release?'Collecting group sizes before release.':!e.groups.length?'No group met the distance rule at release. Try another distance.':half+' of '+e.groups.length+' release groups lost at least half their links during rest. '+(r.step>=e.restart?'Size recovery · '+e.recovery:'')
 }
 function autoEdit(change){internal=true;try{edit(change);options()}finally{internal=false}}
 function stopCycle(){
  if(!scheduled)return
  scheduled=false
  if(experiment.cut){experiment.cut=false;autoEdit(experiment.fields)}
  pause(true);phaseReport()
 }
 function phaseStep(){
  if(!scheduled)return
  const e=experiment,j=sys.row.step
  e.sample()
  if(j===e.release){e.cut=e.cfg.dark;autoEdit(e.cut?{on:false,e:0,b:0}:{on:false})}
  if(j===e.restart){e.cut=false;autoEdit({on:true,...e.fields})}
  if(j===e.end){e.done=true;stopCycle();note('Cycle finished. Save the cycle and lifetime tables before starting another run.')}
 }
 click('begin',()=>{
  if(scheduled)return
  for(const name of ['wind','rest','againTime'])if(!q(name).value||!q(name).checkValidity()){note('Enter whole durations through 600. Rest and restart need at least one unit.');return}
  if(!s.force){note('Set drive strength above zero first.');return}
  const cfg={wind:+q('wind').value,rest:+q('rest').value,again:+q('againTime').value,radius:+q('radius').value,dark:q('dark').checked}
  replay=null;experiment=relaxation(sys,cfg);experiment.fields={e:s.e,b:s.b};experiment.inputs=structuredClone(s);scheduled=true
  autoEdit({on:true});phaseStep();pause(false);phaseReport();note('Cycle started from the current state. Pause and Step work during the cycle.')
 })
 click('end',stopCycle);q('phaseMetric').onchange=phaseReport
 function meta(){const z=experiment,s=z.inputs;return {...z.cfg,seed:s.seed,N:s.N,side:s.side,start:z.start,release:z.release,restart:z.restart,initialE:z.fields.e,initialB:z.fields.b,solver:!s.feedback?'imposed':s.waveFeedback?'Maxwell':'static',drive:s.kind,force:s.force,reach:s.width,x:s.center[0],y:s.center[1],z:s.center[2],axis:s.axis,pitch:s.pitch,grid:s.grid,half:s.half,coupling:s.coupling,freezeE:s.freezeE,freezeB:s.freezeB,magneticFeedback:s.magneticFeedback}}
 click('phaseCsv',()=>download15(csv(experiment.rows.map(v=>({...meta(),...v}))),'cycle'))
 click('lifeCsv',()=>download15(csv(experiment.groups.map(g=>({...meta(),group:g.id,releaseSize:g.size,halfTime:g.half,observedRest:Math.min(experiment.cfg.rest,Math.max(0,experiment.rows.at(-1).elapsed-experiment.cfg.wind))}))),'lifetimes'))
 const signals={retained:'Original neighbors (%)',width:'Group width',lengthRMS:'Length along axis (RMS)',linearity:'Linearity',local:'Nearby particles',density:'Number density',spin:'Group spin',helicity:'Local helicity',deltaKE:'Kinetic change'}
 q('signal').innerHTML=opt(Object.entries(signals),'retained')
 let group=null,arming=false,restoreView=null
 const guide=q('guide').textContent
 function clearGroup(){
  if(restoreView)Object.assign(cam,restoreView)
  group=restoreView=null;arming=false;q('tag').textContent='Tag a strand';q('tracking').hidden=true;q('guide').textContent=guide;dirty=true
 }
 function groupReport(){
  if(!group)return
  const rows=group.rows,r=rows.at(-1),k=q('signal').value
  chart('strandplot',rows.map(x=>x[k]),k==='retained'?rows.map(x=>x.chance):null,false)
  q('summary').textContent=signals[k]+'  '+fmt(r[k])+'  ·  Elapsed '+f(r.elapsed,1)+'  ·  First 50% crossing '+(r.halfTime===''?'pending':f(r.halfTime,1))
  q('clean').textContent=restoreView?'Restore view':'Hide links & trails'
 }
 click('tag',()=>{
  if(arming){clearGroup();setTool('orbit');return}
  pause(true);clearGroup();arming=true;setTool('probe');q('tag').textContent='Cancel'
  q('guide').textContent='Tap the strand in the box, then press Play.'
  q('frame').scrollIntoView({block:'center'})
 })
 function tagParticle(){
  group=strandTrack(sys,view.selected,+q('size').value);arming=false;drag=null;setTool('orbit')
  q('tracking').hidden=false;q('tag').textContent='Retag'
  q('guide').textContent='ID '+(group.id+1)+' · '+group.ids.length+' tagged at step '+group.start+' · Press Play to follow.'
  groupReport()
 }
 click('clean',()=>{
  if(restoreView){Object.assign(cam,restoreView);restoreView=null}
  else{restoreView={lines:cam.lines,tails:cam.tails};cam.lines=cam.tails=false}
  dirty=true;groupReport();if(section==='View')options()
 })
 click('untag',()=>{clearGroup();if(section==='View')options()})
 q('signal').onchange=groupReport
 click('tagcsv',()=>{if(group)download15(csv(group.rows.map(r=>({...r,seed:s.seed,side:s.side,anchor:group.id+1,start:group.start,ids:group.ids.map(i=>i+1).join('|')}))),'strand')})
 function note(text=''){q('notice').textContent=text}
 function pause(v){running=!v;acc=0;last=0;status()}
 function status(){
  q('run').textContent=running?'Pause':'Play'
  q('status').textContent=(replay&&running?(replay.trial?'Test · ':'Replay · '):running?'Live · ':'Paused · ')+(s.on&&s.force?s.kind+' pinned':'Drive off')
  q('status').className=running?'lit15':''
  q('time').textContent='t '+f(sys?.row.t||0,2)+'  /  '+(sys?.row.step||0)+' steps'
 }
 function setTool(t){
  tool=t;press('rotate',t==='orbit');press('place',t==='place');press('probeMode',t==='probe')
  canvas.style.cursor=t==='orbit'?'grab':'crosshair'
  q('tip').textContent=({orbit:'Drag to rotate · Scroll to zoom · Interact places a drive',place:'Tap or drag to pin the drive. Release drive stops it. Orbit turns the view.',probe:'Tap to follow the nearest visible particle. Orbit to turn.'})[t]
  
  dirty=true
 }
 function enter(mode){
  if(mode===s.mode&&!custom)return
  let seed=s.seed;s=presets(mode);s.seed=seed;custom=null;section='Drive';cam.scalar=sc[mode][0][0];cam.slab=false;cam.z=0
  q('metric').value='';home();setTool('orbit');reset(true);pause(reduce())
 }
 function measure(){
  let row={...sys.row};delete row.bins
  Object.assign(row,{drive:+(s.on&&s.force>0),force:s.force,width:s.width,source_x:s.center[0],source_y:s.center[1],source_z:s.center[2]})
  if(ref)for(let [k,v] of Object.entries(ref.row))if(k!=='bins')row['free_'+k]=v
  if(history.at(-1)?.step===row.step)history.pop()
  history.push(row);if(history.length>12000)history.shift()
 }
 function reset(notice=false,keep=false){
  if(scheduled&&experiment.cut&&sys.s===s)Object.assign(s,experiment.fields)
  scheduled=false;experiment=null;q("phaseLab").hidden=s.mode!=="orbit"||s.planar;phaseReport();clearGroup();q("strand").hidden=s.mode!=="orbit"||s.planar;replay=null;acc=0;last=0;history=[];events=[];first=structuredClone(s)
  sys=O.system(s,custom);ref=s.compare?O.system(s,custom):null;view.setup(sys);measure()
  if(notice)note()
  if(!keep)sync();dirty=true;status();if(!running)report()
 }
 function edit(obj){
  if(scheduled&&!internal)stopCycle()
  if(replay){replay=null;note('You took control. New steps now follow your changes.')}
  Object.assign(s,obj)
  if(events.at(-1)?.at===sys.row.step)Object.assign(events.at(-1).set,obj)
  else events.push({at:sys.row.step,set:{...obj}})
  if(obj.center||'axis' in obj||'width' in obj){sys.measure();ref?.measure()}
  measure();dirty=true;status();pin()
 }
 function togglePin(){
  if(!s.force){edit({force:.53,on:true});options()}else edit({on:!s.on})
 }
 function pin(){
  const b=s.on&&s.force>0
  q('fast').textContent=b?'Release drive':s.force?'Pin drive':'Pin at 0.53'
  q('fast').className=b?'hot15':'run15'
  if(!q('pin'))return
  q('pin').textContent=q('fast').textContent;q('pin').className=b?'hot15':'run15'
  q('at').textContent='XYZ   '+s.center.map(v=>f(v,2)).join('   ')
  if(q('depth')){q('depth').value=s.center[2];q('odepth').textContent=f(s.center[2],2)}
 }
 function options(){
  const orbit=s.mode==='orbit',gas=s.mode==='gas',star=s.mode==='star',customNote=custom?'Loaded positions replace seeded particle positions. ':''
  for(let k of ['Drive','Physics','View'])press(k,k===section)
  const hooks=[]
  function slider(k,l,min,max,step,v=s[k],handler=null){
   let d=(String(step).split('.')[1]||'').length
   hooks.push(()=>{let a=q(k);a.oninput=()=>{q('o'+k).textContent=f(a.value,d);if(handler)handler(+a.value);else edit({[k]:+a.value})}})
   return `<label class="range15"><span>${l}<output id="l15o${k}">${f(v,d)}</output></span><input type="range" id="l15${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`
  }
  function select(k,l,values,v,handler){
   hooks.push(()=>{q(k).onchange=e=>handler(e.target.value)})
   return `<label class="pick15">${l}<select id="l15${k}">${opt(values,v)}</select></label>`
  }
  function check(k,l,v,handler){
   hooks.push(()=>q(k).onchange=e=>handler(e.target.checked))
   return `<label class="check15"><input type="checkbox" id="l15${k}" ${v?'checked':''}>${l}</label>`
  }
  const restart=(k,v)=>{s[k]=v;reset();note('Restarted with the new initial conditions.')}
  const initial=(k,l,lo,hi,st)=>slider(k,l,lo,hi,st,s[k],v=>{s[k]=v;reset(false,true);note('Restarted with new '+l.toLowerCase()+'.')})
  let html=''
  if(section==='Drive'){
   html=`<div class="segments15">${['Stir','Pull','Push'].map(t=>btn(t,t)).join('')}</div>`+
   slider('force','Strength',0,1.5,.01)+slider('width','Reach',.06,.38,.01)+
   (s.planar?'':slider('depth','Source depth',-s.side/2,s.side/2,.01,s.center[2],v=>edit({center:[...s.center.slice(0,2),v]})))+
   (!s.planar&&s.kind==='Stir'?select('axis','Spin axis',[[0,'X'],[1,'Y'],[2,'Z']],s.axis,v=>edit({axis:+v}))+slider('pitch','Axial flow',-.6,.6,.01):'')+
   `<div class="controls15">${btn('pin','Pin drive')+btn('center','Center')}</div><small id="l15at"></small><small>${s.kind==='Stir'?'Stir turns particles around the axis.':'The drive aims '+(s.kind==='Pull'?'toward':'away from')+' the source.'} The drive stays put when you lift your hand.</small>`
   hooks.push(()=>{for(let k of ['Stir','Pull','Push']){press(k,s.kind===k);click(k,()=>{edit({kind:k});options()})}
    click('pin',togglePin)
    click('center',()=>edit({center:[0,0,0]}));pin()})
  }else if(section==='Physics'){
   html=orbit?slider('e',s.planar?'Common acceleration':'Electric strength',0,1.5,.01)+slider('b','Magnetic strength',0,10,.001)+
    `<small>${s.planar?'Square, flat reference. Both signs receive the original common push.':'Charges move through imposed fields. The two sliders adjust the imposed fields.'} Set either strength to zero to remove it.</small>`:
    gas?slider('exchange','Level exchange',0,2,.01)+slider('cond','Heat conduction',0,.01,.001)+slider('fuel','Reaction rate',0,.3,.01)+slider('cool','Cooling',0,.1,.001)+slider('port','Gas replacement',0,5,.1):
    `<small>Gravity pulls inward. Pressure resists compression. Halve pressure support and compare the cloud radius at the same time.</small>`
   html+='<div class="break15">Initial conditions · restarts</div>'
   if(orbit&&!s.planar)html=select('solver','Field model',[[0,'Imposed only'],[1,'Static feedback'],[2,'Live Maxwell']],!s.feedback?0:s.waveFeedback?2:1,v=>{s.waveFeedback=v==='2';restart('feedback',v!=='0')})+
   '<small>Switching models restarts the same seed. Live Maxwell lets moving charges change the fields that steer them. Set both imposed strengths to zero and release the drive to isolate that exchange.</small>'+html+
   (s.feedback?initial('coupling','Field coupling',0,1,.01)+(s.waveFeedback?'':initial('magneticFeedback','Static magnetic coupling',0,1,.01))+select('picGrid','Field grid',[[8,'8³'],[16,'16³']],s.grid,v=>restart('grid',+v)):'')+
   check('freezeE','Hold electric pattern at start',s.freezeE,v=>edit({freezeE:v}))+check('freezeB','Hold magnetic pattern at start',s.freezeB,v=>edit({freezeB:v}))+
   '<small>Check the axis in Over time. Count each sign inside a thin tube, then compare crossings in both directions. Turn off trails to see what stays.</small>'
   if(orbit)html+=check('planar','Flat 2D reference',s.planar,v=>{custom=null;s.side=1;s.planar=v;s.axis=2;s.pitch=0;s.center=[0,0,0];home();if(v)cam.yaw=cam.tilt=0;restart('planar',v)})
   if(star)html+=initial('gravity','Gravity',0,1.5,.01)+initial('pressure','Pressure support',0,1.8,.01)+(custom?'':initial('spin','Initial spin',-2,2,.01))
   if(gas)html+=initial('G','Gravity',0,1,.005)+initial('B','Magnetic field',0,1,.01)+initial('beta','Inverse temperature',-2,2,.1)+
    select('gridSize','Cells per axis',[[8,'8³'],[16,'16³']],s.grid,v=>restart('grid',+v))
   if(!custom)html+=select('count',gas?'Tracers':'Particles',[...new Set([...(star?[128,256,512,1024,2048]:[500,1300,2200,3600,6000]),s.N])].sort((a,b)=>a-b).map(v=>[v,v]),s.N,v=>restart('N',+v))
   html+=check('half','Half time step',s.half,v=>restart('half',v))+'<small>'+customNote+(gas?'Negative values invert five bounded levels. Gas temperature stays positive.':'Compare the same model time at both step sizes.')+'</small>'
  }else{
   const set=(k,v)=>{cam[k]=v;dirty=true}
   html=select('scalar','Color by',sc[s.mode].filter(([k])=>k!==7||!orbit||s.feedback&&!s.planar),cam.scalar,v=>set('scalar',+v))+
    slider('zoom','Magnification',.1,4,.01,cam.zoom,v=>set('zoom',v))+
    [['spin','Auto orbit'],['tails','Motion trails'],['lines','Nearby links'],['box','Unit cube'],['slab','Thin XY slice']].map(([k,l])=>check('v'+k,l,cam[k],v=>{set(k,v);if(k==='slab')options()})).join('')+
    (cam.slab?slider('plane','Slice depth',-s.side/2,s.side/2,.01,cam.z,v=>set('z',v)):'')+'<small>Links join nearby points in space. They exert no force. A slice shows points within 0.04 of its depth.</small>'
  }
  q('options').innerHTML=html;hooks.forEach(h=>h())
 }

 const fields={continuityError:"CIC path charge continuity residual",waveEnergy:"Self magnetic energy",gauss:"Gauss law error",divWaveB:"Magnetic divergence",magneticEnergy:'Self magnetic diagnostic energy',divSelfB:'Self magnetic divergence',positive:'Positive in tube',negative:'Negative in tube',up:'Crossings along axis',down:'Crossings against axis',fieldEnergy:'Self electric energy',poissonError:'Poisson residual',netCharge:'Particle net charge',share:'Inside reach (%)',rms:'RMS radius',radial:'Radial speed',angular:'Spin per unit mass',speed:'Mean speed',energy:'Total energy',residual:'Energy residual',ke:'Kinetic energy',peak:'Peak density',helicity:'Kinetic helicity',level:'Mean level',mass:'Mass',temp:'Gas temperature',vorticity:'Mean curl magnitude',divB:'Magnetic divergence',projection:'Projection heating',external:'Net external energy',binding:'Gravity energy',pressureEnergy:'Internal energy'}
 const explain={
 orbit:`<p>The original Iris swirl lives here in depth. Each dot responds to an imposed electric and magnetic field. The dots share a driver. Static feedback recalculates the electric field from charge and optionally a magnetic field from current. Live Maxwell starts from the same electric solution and zero self magnetic field. Each step advances both fields using the particle paths on a periodic staggered grid with a neutralizing background and normalized wave speed 1. The particles are nonrelativistic. Speeds above 1 exceed the model’s physical range. Gauss law error checks whether electric flux agrees with charge. Magnetic divergence checks for spurious sources. A small error in either does not guarantee accurate energy.</p>
 <p>The tube follows the selected spin axis through the drive center, radius 0.03. Counts include the entire tube. Crossings accumulate through its central disk in either direction, including repeat visits. Moving the source or axis changes where future passages count. Hold both steady for comparisons. A bright ring can still form. To test it, turn off links and trails, release the drive and compare the radial counts.</p>
 <p>For unit mass and q = ±1 we integrate dv/dt = q(E + v × B) with two electric half impulses around a speed-preserving magnetic rotation. The imposed fields are illustrative, with periodic particle wrap at the cube faces. They are not a self-consistent Maxwell solution. Initial positions form a diffuse, thin cloud. Flat mode starts uniform and restores the 04.7 common electric push, speed limit and magnetic sign rule in a unit square. Use E = 0.53, B = 5.274 and strength 0.53 for the reference. The original canvas has its own aspect ratio, pointer flicks and timing.</p>`,
 gas:`<p>Dots trace the velocity of a compressible gas. Density belongs to the grid. Concentrated dots alone cannot establish compression. Color by density or vorticity to distinguish crowding from local rotation. Switch the drive off to watch the disturbance fade.</p>
 <p>R14 uses periodic finite volumes with Rusanov flux, γ = 5/3, p = ρT, mean-subtracted Poisson gravity, Fourier projection of the magnetic field and a Courant-limited step. Grid cells track mass, momentum, total fluid energy, magnetic field and fuel. Heat diffusion, a generic fuel reaction, cooling and equal-mass replacement exchange energy. Five fixed levels relax toward local Gibbs weights. Only their mean is needed for the energy transfer. A change Δu in the mean takes 0.02Δu from the gas. The initial inverse temperature applies to these levels only.</p>
 <p>The ledger includes chemical, level and gravitational energy. External work includes the drive, port and cooling. The projection returns lost magnetic energy to heat. H = ⟨v · curl v⟩ measures mean alignment with local rotation. Tracers use trilinear velocity interpolation and a first-order step. This small grid damps fine structures quickly. Test 16³ and compare at equal model time.</p>`,
 star:`<p>Each point carries the same share of a fixed mass. A three-dimensional gas cloud starts with the index-one Lane–Emden density profile. Its radius can shrink or grow depending on gravity, pressure and spin. Turn gravity off to test expansion. The boundaries are open. Zoom out to follow escaping particles.</p>
 <p>R14 uses smoothed particle hydrodynamics with pressure P = Kρ², K = 2(0.9)R² × support / π and initial R = 0.24. Equal and opposite pairs combine cubic-spline pressure with softened Newtonian gravity. Leapfrog advances the positions. The smoothing length is fixed for each count. The browser uses seeded, paired radial samples. Compare several particle counts and time steps. This model omits fusion, radiation, magnetic stress and shock heating.</p>`}
 function sync(){
  if(s.mode==='orbit'&&(!s.feedback||s.planar)&&cam.scalar===7)cam.scalar=6
  for(let [k] of modes)press(k,s.mode===k)
  q('side').value=s.side;q('domain').hidden=s.mode!=='orbit'||s.planar;q('fit').hidden=s.mode!=='orbit'||s.planar
  q('outer').textContent='last bin includes overflow'
  q('seed').value=s.seed;q('compare').checked=s.compare
  q('seed').disabled=q('random').disabled=!!custom&&s.mode!=='gas'
  q('seednote').textContent=custom?'Imported particles · '+s.N+' rows. '+(s.mode==='gas'?'Seed resets the gas.':'Seed replaced by data.'):'Seed and comparison changes restart the model.'
  q('grid').hidden=s.mode!=='gas';q('test').hidden=s.mode!=='orbit';q('tubeBox').hidden=s.mode!=='orbit'||s.planar
  q('filehelp').textContent='Save run records the initial state and changes by step. Replay stops at the saved step. Measurements retain up to 12,000 recent steps. For particle imports use a CSV headed x,y,z,vx,vy,vz,q with '+(s.mode==='star'?'an even count from 2 to 2,048. Positions and velocities must be within ±10.':'2 to 6,000 points. Positions must be inside the chosen box, including its lower boundary and excluding its upper boundary. Speed components are limited to ±10.')+(s.mode==='gas'?' Only tracer positions are used.':s.mode==='orbit'?' Use q = 1 or −1.':' Charge is ignored.') 
  const choices=Object.entries(fields).filter(([k])=>k in sys.row&&!(s.mode==='orbit'&&['mass','binding','pressureEnergy','peak'].includes(k)))
  const m=q('metric');m.innerHTML=opt(choices,choices.some(([k])=>k===m.value)?m.value:s.mode==='gas'?'vorticity':s.mode==='star'?'rms':'share')
  q('math').innerHTML=explain[s.mode]+`<p>Work in progress. All units are normalized. The cross marks the source. Stir aims toward v* = 9.2 F exp(−r²/R²) (axis × displacement + axial flow × R × axis). Pull and push aim radially. The velocity relaxes toward the target. Reach R is a scale, with influence extending beyond it. Release turns off this drive only.</p>
  <p>Inside reach counts ${s.mode==='gas'?'tracers':'particles'} within R of the source. Radius is the root mean square of their distances. Positive radial speed means outward motion on average. Spin is mean (r × v) along the selected axis. These use direct distances in the displayed volume. Moving the source changes the reference. Shell counts have no volume correction. A flat distribution can have higher counts in larger shells.</p>
  <p>Comparison runs use identical starting conditions, time steps and background settings. Only the external pointer drive is removed from the second run. Colors other than charge scale from the current minimum to maximum. Energy residual is the change in modeled energy less external transfers. ${s.mode==='orbit'?'Imposed-field and drive work are tallied from kinetic changes. With electrostatic feedback enabled, residual also measures integration error in particle plus self-field energy.':''}</p>`
  options();setTool(tool);pin()
 }
 function home(){cam.tilt=s.planar?0:.61;cam.yaw=s.planar?0:-.21;cam.zoom=1;cam.spin=false;dirty=true;if(section==='View')options()}
 function chart(id,data,control,bar,marks=[]){
  const elem=q(id),w=elem.clientWidth,h=elem.clientHeight,ctx=elem.getContext('2d')
  if(!w||!h)return
  const d=min(devicePixelRatio||1,2)
  if(elem.width!==Math.round(w*d)||elem.height!==Math.round(h*d)){elem.width=Math.round(w*d);elem.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const valid=data.concat(control||[]).filter(Number.isFinite)
  let lo=bar||!valid.length?0:min(...valid),hi=valid.length?max(...valid):1
  if(hi-lo<1e-12){hi+=.001;lo-=.001}
  let x=i=>5+(w-70)*i/max(1,data.length-(bar?0:1)),y=v=>10+(h-20)*(hi-v)/(hi-lo)
  ctx.font='10px Mono,monospace';ctx.fillStyle='#a3b7c7';ctx.textAlign='right'
  for(let v of [lo,(hi+lo)/2,hi]){ctx.fillText(bar?String(Math.round(v)):fmt(v),w-1,y(v)+3);ctx.fillStyle='#233745';ctx.fillRect(0,y(v),w-64,1);ctx.fillStyle='#a3b7c7'}
  for(const j of marks)if(j<data.length){ctx.fillStyle='#cad5ed99';ctx.fillRect(x(j),0,1,h)}
  function line(a,color,area){
   ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=1.65;ctx.beginPath()
   if(area)a.forEach((v,i)=>{ctx.globalAlpha=.8;ctx.fillRect(x(i),y(v),max(1,x(1)-x(0)-2),y(0)-y(v))})
   else {let down=false;a.forEach((v,i)=>{if(v==null){down=false;return}const u=x(i+(bar?.5:0));if(down)ctx.lineTo(u,y(v));else{ctx.moveTo(u,y(v));ctx.fillRect(u-2,y(v)-2,4,4)}down=true});ctx.stroke()}
   ctx.globalAlpha=1
  }
  line(data,'#5be2da',bar);if(control)line(control,'#ffbb75',false)
 }
 function report(){
  phaseReport()
  groupReport()
  const a=sys.row,b=ref?.row,metric=q('metric').value
  let keys=s.mode==='star'?['rms','peak','angular','residual']:s.mode==='gas'?['temp','vorticity','helicity','residual']:['share','radial','angular','ke']
  if('gauss' in a)keys=['positive','negative','gauss','residual']
  q('metrics').innerHTML=keys.map(k=>`<div>${label(fields[k],k==='share'?f(a[k],1)+'%':fmt(a[k]))}${b?'<small>Off  '+fmt(b[k])+'</small>':''}</div>`).join('')
  let rows=history.slice(-Number(q('window').value))
  chart('trace',rows.map(r=>r[metric]),b?rows.map(r=>r['free_'+metric]):null,false)
  chart('bins',a.bins,b?.bins,true)
  q('n').textContent=a.bins.reduce((x,y)=>x+y,0)+(s.mode==='gas'?' tracers':' particles')
  q('key').innerHTML=`<span>Current ${fmt(a[metric])}</span> ${b?'<em>Drive off '+fmt(b[metric])+'</em> ':''}· Steps ${rows[0].step}–${a.step}`
  if(q('science').open)q('live').innerHTML=Object.keys(fields).filter(k=>k in a&&!(s.mode==='orbit'&&['mass','binding','pressureEnergy','peak'].includes(k))).map(k=>'<div>'+label(fields[k],fmt(a[k]))+'</div>').join('')
 }
 function draw(){
  q('fit').textContent=cam.zoom<=.43/s.side?'Close up':'Fit box'
  let m=view.paint(sys,tool,group);if(!m)return
  let a=sys.a,i=m.chosen*12,k=cam.scalar,el=q('probe')
  el.hidden=i<0
  if(i>=0)el.textContent='ID '+(m.chosen+1)+'   xyz '+[a[i],a[i+1],a[i+2]].map(v=>f(v,2)).join('  ')+'   speed '+f(Math.hypot(a[i+3],a[i+4],a[i+5]))+(s.mode==='gas'||s.mode==='star'?'   ρ '+f(a[i+7]):'   q '+a[i+6])
  q('legend').innerHTML=(k===6?'<i></i> +1 &nbsp; <i></i> −1':`${sc[s.mode].find(e=>e[0]===k)[1]} ${f(m.lo,3)} <u></u> ${f(m.hi,3)}`)+(cam.slab?' · '+m.visible+' visible':'')
  status();dirty=false
 }
 function advance(){
  let dt=min(sys.limit(),ref?ref.limit():Infinity)
  sys.advance(dt,s.on);group?.update();ref?.advance(dt,false);phaseStep()
  if(replay){
   let entry=replay.events[replay.cursor]
   while(entry&&entry.at===sys.row.step){editRecorded(entry);entry=replay.events[++replay.cursor]}
   if(sys.row.step>=replay.steps)finish()
  }
  if(!s.half||!(sys.row.step%2))view.trace(sys)
  measure();dirty=true
 }
 function finish(){
  let trial=replay.trial,tube=replay.tube
  pause(true);replay=null
  if(tube){
   const start=history.find(x=>x.step===2700*(s.half?2:1)),r=sys.row
   note('Tube test complete. Inside now · '+r.negative+' negative and '+r.positive+' positive. From t = 30 · '+(r.up-start.up)+' toward +Z and '+(r.down-start.down)+' toward −Z. Repeat visits count. Switch the field model under Physics and run again.')
   return
  }
  note(trial?'Release test complete. Spin per unit mass is '+fmt(sys.row.angular)+' after release and '+fmt(ref.row.angular)+' without a drive. Change the seed or strength and repeat.':'Replay complete. You can continue from this state.')
 }
 function editRecorded(entry){Object.assign(s,entry.set);events.push(structuredClone(entry));sys.measure();ref?.measure();options();pin()}
 function tick(now){
  if(ended)return
  let elapsed=last?min(80,now-last):0;last=now
  if(!document.hidden&&active){
   let start=performance.now()
   if(running){
    acc=min(12,acc+elapsed*.001*(s.mode==='orbit'?90:s.mode==='gas'?46:58)*speed*(s.half?2:1))
    try{while(acc>=1&&running&&performance.now()-start<14){advance();acc--}}catch(e){pause(true);note(e.message)}
   }
   if(cam.spin){cam.yaw+=elapsed*.00024;dirty=true}
   if(dirty&&now-drawAt>=(small?30:15)){draw();drawAt=now}
   if((running?now-shown>155:!dirty)&&(running||shown===0||shown<drawAt)){report();shown=now}
  }
  frame=requestAnimationFrame(tick)
 }

 function checkRows(rows,p){
  if(!Array.isArray(rows)||rows.length!==p.N||rows.some(r=>!Array.isArray(r)||r.length!==7||r.some((x,i)=>!Number.isFinite(x)||abs(x)>10||i<3&&p.mode!=='star'&&(x< -p.side/2||x>=p.side/2))||p.mode==='orbit'&&(abs(r[6])!==1||p.planar&&(r[2]!==0||r[5]!==0))))throw Error('Check the particle coordinates, q and selected model. Flat mode requires zero z and vz.')
 }
 const bounds={magneticFeedback:[0,1],coupling:[0,1],N:[2,6000],seed:[0,4294967295],width:[.06,.38],force:[0,1.5],axis:[0,2],pitch:[-.6,.6],e:[0,1.5],b:[0,10],pressure:[0,1.8],spin:[-2,2],gravity:[0,1.5],G:[0,1],B:[0,1],beta:[-2,2],exchange:[0,2],fuel:[0,.3],cond:[0,.01],cool:[0,.1],port:[0,5]}
 function checkParams(p,full,L=p.side){
  if(full&&(![1,2,4].includes(L)||L!==1&&(p.mode!=='orbit'||p.planar)))throw Error('Invalid box size.')
  if(!p||Object.getPrototypeOf(p)!==Object.prototype)throw Error('Invalid settings.')
  if(full&&Object.keys(p).length!==Object.keys(O.init).length)throw Error('Incomplete settings.')
  for(let [k,v] of Object.entries(p)){
   if(!Object.hasOwn(O.init,k)||!full&&!'width force center axis kind pitch on e b exchange fuel cond cool port freezeE freezeB'.split(' ').includes(k))throw Error('Unknown setting.')
   let bad=typeof O.init[k]!==typeof v
   if(k in bounds)bad||=!Number.isFinite(v)||v<bounds[k][0]||v>bounds[k][1]
   if(['axis','seed','N'].includes(k))bad||=!Number.isInteger(v)
   if(k==='mode')bad||=!['orbit','gas','star'].includes(v)
   if(k==='kind')bad||=!['Stir','Pull','Push'].includes(v)
   if(k==='grid')bad||=![8,16].includes(v)
   if(k==='center')bad||=!Array.isArray(v)||v.length!==3||v.some(x=>!Number.isFinite(x)||abs(x)>L/2)
   if(bad)throw Error('Invalid '+k+'.')
  }
  if(full&&(p.mode==='star'&&(p.N%2||p.N>2048)||p.planar&&p.mode!=='orbit'))throw Error('Invalid model dimensions.')
 }
 function recipe(){return structuredClone({version:'Iris15.3',initial:first,custom,events,steps:sys.row.step})}
 function play(data){
  if(data.version==='Iris15.1'&&data.initial?.feedback&&data.initial.waveFeedback)throw Error('This wave replay uses the earlier Path Current solver. Open it in the original build.')
  if(!['Iris15.1','Iris15.2','Iris15.3'].includes(data.version)||!Number.isSafeInteger(data.steps)||data.steps<0||!Array.isArray(data.events))throw Error('Choose an Iris run JSON file.')
  data.initial={side:1,waveFeedback:false,magneticFeedback:0,feedback:false,coupling:.25,freezeE:false,freezeB:false,...data.initial};checkParams(data.initial,true)
  if(!wasm&&data.initial.mode!=='gas')throw Error('This saved run requires WebAssembly.')
  if(data.initial.planar&&(data.initial.axis!==2||data.initial.pitch||data.initial.center[2]))throw Error('Invalid flat initial conditions.')
  if(data.custom!==null)checkRows(data.custom,data.initial)
  let last=-1
  for(let e of data.events){
   if(!Number.isSafeInteger(e.at)||e.at<0||e.at<=last||e.at>data.steps)throw Error('Invalid change history.')
   last=e.at;checkParams(e.set,false,data.initial.side)
   if(data.initial.planar&&((e.set.axis??2)!==2||e.set.pitch||e.set.center?.[2]))throw Error('The change moves outside the flat plane.')
  }
  let modeChanged=data.initial.mode!==s.mode
  s=structuredClone(data.initial);custom=data.custom
  if(modeChanged){q('metric').value='';cam.slab=false;cam.scalar=sc[s.mode][0][0];home()}
  const resized=sys.s.side!==s.side;reset(true);if(resized&&s.mode==='orbit')fit();replay={steps:data.steps,events:data.events,cursor:0}
  if(data.events[0]?.at===0){editRecorded(data.events[0]);replay.cursor++;measure()}
  if(data.steps)pause(false);else finish()
 }
 function csv(rows){const k=Object.keys(rows[0]);return k.join(',')+'\n'+rows.map(v=>k.map(x=>v[x]).join(',')).join('\n')}
 function dump(a){let lines=['x,y,z,vx,vy,vz,q'];for(let i=0;i<a.length;i+=12)lines.push([...a.slice(i,i+6),s.mode==='orbit'?a[i+6]:0].join(','));return lines.join('\n')}
 function download15(text,tag,ext='csv'){save(text,'Iris_'+s.mode+'_'+s.seed+'_'+sys.row.step+'_'+tag+'.'+ext,ext==='csv'?'text/csv':'application/json')}
 function load(kind){
  let el=q('file');pause(true);el.value='';el.accept='.'+kind
  el.onchange=async()=>{
   try{
    let file=el.files[0];if(!file)return
    if(file.size>8000000)throw Error('The import limit is 8 MB.')
    const raw=(await file.text()).trim();if(ended)return
    if(kind==='json')play(JSON.parse(raw))
    else{
     let lines=raw.split(/\r?\n/)
     if(lines.shift().replace(/\s/g,'')!=='x,y,z,vx,vy,vz,q')throw Error('Use the Particles CSV header.')
     let rows=lines.map(l=>l.split(',').map(v=>v.trim()?Number(v):NaN)),p={...s,N:rows.length}
     checkParams(p,true);checkRows(rows,p)
     s=p;custom=rows;reset(true);note('Loaded '+s.N+' rows. Play to begin. Select the model again to clear imported data.')
    }
   }catch(e){note('Import failed. '+e.message)}
  };el.click()
 }
 for(let [k] of modes)click(k,()=>enter(k))
 for(let k of ['Drive','Physics','View'])click(k,()=>{section=k;options()})
 for(let [k,t] of [['rotate','orbit'],['place','place'],['probeMode','probe']])click(k,()=>{if(t==='place'&&section!=='Drive'){section='Drive';options()}setTool(t)})
 click('run',()=>{pause(running);if(!running){draw();report()}})
 click('step',()=>{pause(true);try{advance();draw();report()}catch(e){note(e.message)}})
 click('restart',()=>{pause(true);reset(true);note('At step zero with the selected settings. Play to continue.')})
 click('home',home);click('fast',togglePin)
 function expand(v){q('frame').classList.toggle('max15',v);q('full').setAttribute('aria-label',v?'Close expanded view':'Expand view');q('full').title=v?'Close expanded view':'Expand view';q('full').innerHTML=icon(v?'close':'expand',17);document.body.classList.toggle('large15',v);dirty=true;resize()}
 click('full',()=>expand(!q('frame').classList.contains('max15')))
 function escape(e){if(e.key==='Escape'&&q('frame')?.classList.contains('max15'))expand(false)}
 document.addEventListener('keydown',escape)
 q('speed').onchange=e=>{speed=+e.target.value}
 q('window').onchange=report
 function fit(){cam.box=true;zoom(.42/s.side);if(section==='View')options()}
 click('fit',()=>{if(cam.zoom<=.43/s.side)zoom(1);else fit()})
 q('side').onchange=e=>{
  const L=+e.target.value
  if(custom&&custom.some(r=>r.slice(0,3).some(x=>x< -L/2||x>=L/2))){q('side').value=s.side;note('Some imported particles would be outside this box. Choose a larger size or reset the model.');return}
  s.side=L;s.center=s.center.map(x=>max(-L/2,min(L/2,x)));cam.z=0;reset();fit();note('Restarted in a '+L+'× box. Use Close up to return to the core.')
 }
 q('metric').onchange=report
 q('science').ontoggle=()=>{if(!ended)report()}
 q('seed').onchange=e=>{let n=e.target.valueAsNumber;if(!Number.isInteger(n)||n<0||n>4294967295){e.target.value=s.seed;note('Enter a whole seed between 0 and 4294967295.');return}s.seed=n;reset(true)}
 click('random',()=>{let n=PM.rand();s.seed=n===s.seed?(n+1)>>>0:n;reset(true)})
 q('compare').onchange=e=>{s.compare=e.target.checked;reset(true);note(s.compare?'Restarted with an identical second run. Amber shows what happens without your drive.':'Restarted the selected experiment.')}
 click('again',()=>play(recipe()))
 click('watch',()=>{
  Object.assign(s,{on:true,kind:'Stir',axis:2,pitch:0,force:.14,width:.18,center:[-.01,0,0]})
  reset();q('window').value='12000';q('metric').value='radial';report();pause(false)
  note('Continuous stir. Negative radial speed means net inward motion. Positive means outward. Use Fit box or Close up as it evolves.')
  q('frame').scrollIntoView({block:'center',behavior:'instant'})
 })
 click('tube',()=>{
  play({version:'Iris15.3',initial:{...s,on:true,kind:'Stir',axis:2,pitch:0,force:.14,width:.18,center:[-.01,0,0]},custom,steps:2996*(s.half?2:1),events:[]})
  replay.tube=true;q('metric').value='negative';report()
  note('Tube test running. The counts come from the particles. Changing the physics ends the test.')
  q('frame').scrollIntoView({block:'center',behavior:'instant'})
 })
 click('trial',()=>{
  if(!s.force){note('Set a nonzero Strength in Drive to test a release.');section='Drive';options();return}
  let n=s.half?540:270
  play({version:'Iris15.3',initial:{...s,on:true,compare:true},custom,steps:2*n,events:[{at:n,set:{on:false}}]})
  replay.trial=true;q('metric').value='angular';status();report()
  note('Trial in progress. Moving a physical control will end the trial and give you control.')
  q('frame').scrollIntoView({block:'center',behavior:'instant'})
 })
 click('recipe',()=>download15(JSON.stringify(recipe()),'run','json'));click('load',()=>load('json'));click('input',()=>load('csv'))
 click('csv',()=>download15(csv(history),'history'));click('cloud',()=>download15(dump(sys.a),'particles'))
 click('grid',()=>{let {U,coord,level}=sys.fluid;download15(['x,y,z,rho,mx,my,mz,energy,Bx,By,Bz,fuel,mean_level',...Array.from({length:level.length},(_,i)=>[...coord,...U,level].map(v=>v[i]).join(','))].join('\n'),'field')})
 click('png',()=>{draw();canvas.toBlob(b=>{if(b)save(b,'Iris_'+s.mode+'_'+s.seed+'.png')})})
 function move(e){
  if(!drag||e.pointerId!==drag.id)return
  let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  if(tool==='orbit'){
   cam.yaw+=(x-drag.x)*.008;cam.tilt=max(-1.5,min(1.5,cam.tilt-(y-drag.y)*.008));drag.x=x;drag.y=y
  }else if(tool==='place'){
   let center=view.place(x,y,s.center[2])
   if(center){edit({center,on:true,force:s.force});if(!s.force)note('Strength is zero. Press Pin at 0.53 or raise Strength to start the drive.')}
   else note('Orbit away from the edge-on view to place a drive.')
  }else {if(dirty)draw();if(view.pick(x,y)<0)note('No visible particles. Zoom out or turn off the slice.');else if(arming)tagParticle()}
  dirty=true
 }
 canvas.onpointerdown=e=>{if(drag)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);let r=canvas.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};move(e)}
 canvas.onpointermove=move;canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null}
 function zoom(z){cam.zoom=min(4,max(.1,z));if(section==='View'){q('zoom').value=cam.zoom;q('ozoom').textContent=f(cam.zoom,2)}dirty=true}
 canvas.onwheel=e=>{e.preventDefault();zoom(cam.zoom*Math.exp(-e.deltaY*.001))};canvas.onkeydown=e=>{
  if(e.key==='Home')home()
  else if(e.key==='-'||e.key==='+'||e.key==='=')zoom(cam.zoom*(e.key==='-'?.9:1.1))
  else if(e.key.startsWith('Arrow')){cam.yaw+=e.key==='ArrowLeft'?-.1:e.key==='ArrowRight'?.1:0;cam.tilt=max(-1.5,min(1.5,cam.tilt+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0)))}
  else return
  e.preventDefault();dirty=true
 }
 function resize(){if(ended)return;view.resize();draw();report()}
 const ro=new ResizeObserver(resize),io=new IntersectionObserver(a=>{active=a[0].isIntersecting;last=0},{rootMargin:'600px'})
 reset();resize();ro.observe(canvas);ro.observe(q('trace'));io.observe(document.getElementById('obs15'));frame=requestAnimationFrame(tick)
 clean=()=>{ended=true;cancelAnimationFrame(frame);document.body.classList.remove('large15');document.removeEventListener('keydown',escape);ro.disconnect();io.disconnect()}
}

