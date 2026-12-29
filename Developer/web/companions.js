'use strict'
// Blood • wasm32-unknown-unknown. A numerically equivalent fallback supports
// browsers whose security settings disallow WebAssembly from local files.
const core6=(()=>{
 try{
  const bytes=Uint8Array.from(atob('@IRIS_WASM@'),c=>c.charCodeAt(0))
  const w=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  w.__wasm_call_ctors?.()
  if(w.iris_relation(1,2,0)===3&&Math.abs(w.iris_transfer(0,1,Math.LN2,1)-.5)<1e-12)return w
 }catch{}
 return {
  iris_transfer:(fill,target,t,tau)=>t<=0||tau<=0?0:(fill-target)*Math.expm1(-t/tau),
  iris_drive:(i,o,g,m)=>g*((m===2?0:o)-(m===1?0:i)),iris_pulse:(a,b)=>b-a,
  iris_drift:(v,target,dt)=>v+(target-v)*-Math.expm1(-dt/.19),
  iris_slope:(a,b,h)=>h?(b-a)/h:0,iris_relation:(a,b,t)=>+(Math.abs(a)>t)+2*(Math.abs(b)>t)
 }
})()

// Keep source and copy operations byte-for-byte distinct from the readable view.
function stripInline6(s){
 // A few historical reports came through a string exporter that interpreted
 // backslashes as control codes. Repair only recognizable runs for display.
 s=s.replace(/\nu_\{\text\{(obs|em)\}\}/g,'ν($1)')
  .replace(/\(le 1\.32 \times/g,'(≤ 1.32 ×')
  .replace('~`15.6 million`','roughly 15.6 million')
  .replace('`rtol=1e-12, atol=1e-14))','`rtol=1e-12, atol=1e-14`))')
  .replace('`|account| <= 2.56e-6`','`abs(account) ≤ 2.56e-6`')
 return s.replace(/<grok\b[^>]*\bcitation_id=["'](\d+)["'][^>]*>/gi,' [archived citation $1]')
  .replace(/\text\{([^{}]+)\}/g,'$1').replace(/\times\b/g,' × ').replace(/\u000crac\{/g,'\\frac{')
  .replace(/\u0008eta/g,'β').replace(/\theta/g,'θ').replace(/\tau/g,'τ').replace(/\tilde\{([^{}]*)\}/g,'~$1')
  .replace(/(?!\\)\b(?:mathbf|mathrm|operatorname)\{([a-zA-Z]+)\}/g,(m,key,pos,str)=>pos&&str[pos-1]==='\\'?m:key)
  .replace(/\bdot\{([a-zA-Z])\}/g,(m,key,pos,str)=>pos&&str[pos-1]==='\\'?m:key+'\u0307')
}
function math6(text){
 const glyph={theta:'θ',Theta:'Θ',phi:'φ',Phi:'Φ',psi:'ψ',Psi:'Ψ',rho:'ρ',tau:'τ',omega:'ω',Omega:'Ω',Gamma:'Γ',gamma:'γ',nu:'ν',mu:'μ',sigma:'σ',Sigma:'Σ',lambda:'λ',Lambda:'Λ',alpha:'α',beta:'β',delta:'δ',Delta:'Δ',eta:'η',pi:'π',epsilon:'ε',varepsilon:'ε',chi:'χ',zeta:'ζ',kappa:'κ',xi:'ξ',infty:'∞',cdot:'·',times:'×',approx:'≈',le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',in:'∈',pm:'±',to:'→',rightarrow:'→',longrightarrow:'→',Rightarrow:'⇒',leftarrow:'←',leftrightarrow:'↔',implies:'⇒',partial:'∂',nabla:'∇',sim:'∼',propto:'∝',int:'∫',sum:'∑',hbar:'ℏ',dots:'…',ldots:'…',quad:' ',qquad:' ',left:'',right:'',sin:'sin',cos:'cos',exp:'exp',log:'log',ln:'ln',min:'min',max:'max'}
 return String(text).replace(/\\(d?dot)\{([a-zA-Z])\}/g,(_,op,symbol)=>symbol+(op==='ddot'?'\u0308':'\u0307'))
 .replace(/\\sqrt\{([^{}]*)\}/g,'√($1)').replace(/\\(?:mathrm|mathbf|mathcal|operatorname|text|textrm|emph|boxed|mathbb|mathfrak)\{([^{}]*)\}/g,'$1')
 .replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g,'($1) / ($2)').replace(/\\sqrt\{([^{}]*)\}/g,'√($1)')
 .replace(/\\([a-zA-Z]+)/g,(m,k)=>glyph[k]??({sinh:'sinh',tanh:'tanh',cosh:'cosh',det:'det',pmod:'mod',bmod:'mod',langle:'⟨',rangle:'⟩',tilde:'~',gg:'≫',ll:'≪',rm:'',cdots:'⋯',mid:'|',oint:'∮',ell:'ℓ',hat:'ˆ',circ:'∘',log:'log',sim:'∼',pm:'±',mp:'∓',cdotp:'·',dot:'d/dt ',ddot:'d²/dt² ',varepsilon:'ε',varphi:'φ',Phi:'Φ',zeta:'ζ',Beta:'Β',Re:'Re',Im:'Im',partial:'∂',bar:'¯',simeq:'≃',equiv:'≡',sum:'∑',sin:'sin',cos:'cos',ast:'∗',star:'⋆',big:'',Big:'',bigl:'',bigr:'',land:'∧',lor:'∨',notin:'∉',subset:'⊂',forall:'∀',exists:'∃',rightarrow:'→'})[k]??m).replace(/\\[,;! ]/g,' ').replace(/\\([()[\]])/g,'')
 .replace(/([A-Za-zΑ-ω])_\{([A-Za-z]{1,10})\}/g,'$1_$2').replace(/\^2\b/g,'²').replace(/\^3\b/g,'³').replace(/\^\{([^{}]+)\}/g,'^($1)')
}
function readable6(d,part,at,length,src=part,offset=0){
 const names={'atlas':'Follow a quantity from its name on the instrument to its definition and units.','compare':'Compare two flow fields with the same starting points and track their separation.','dynamics':'Follow a particle through one magnetic update. The order of the kicks changes numerical error.','em-pic-2d':'Charged particles move on a two-dimensional grid. They carry three velocity components.','em-pic':'Charged particles and their electric and magnetic fields evolve along one spatial axis.','engine':'The engine advances particles one step at a time and records a separate memory variable.','flows':'Compare prescribed flow patterns and inspect how the stream function sets a direction.','pic':'Charged particles deposit charge on a line. An electric field pushes them during the next step.','plane-wave':'A prescribed light wave pushes a test particle. The particle cannot change that wave.','register':'The register lists assumptions and checks for each experiment.','timing':'Check how frame timing relates to the number of simulation steps.','types':'Find the names and settings that define each field in the original engine.','wave':'A wave travels along a line whose two ends join. A pulse can return from the other side.'}
 let lead='',html=''
 if(d.kind==='ts'){
  const key=d.name.split('.')[0]
  const tests=Array.from(part.matchAll(/\btest\(\s*["'`]([^"'`\n]+)["'`]/g),v=>v[1])
  html='<h2>'+(tests.length?'What the checks ask':'Inside the experiment')+'</h2><p>'+esc(names[key]||'This record contains the source of an Iris experiment.')+'</p>'+
   (tests.length?'<ul>'+tests.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'')+
   '<p>Use <b>View source</b> above to inspect the original TypeScript. This archived version may differ from the live lab.</p>'+button('atlas','Read the equation index','book','small')
 }else{
  const t=document.createElement('template')
  t.innerHTML=blocks6(part,src,offset);cleanProse6(t.content)
  for(const pre of t.content.querySelectorAll('pre')){
   const s=pre.textContent.trim()
   if(!s)continue
   if(s.length<350&&!/[{};]|\b(function|import|const|let|return|def)\b/.test(s)){
    const p=document.createElement('p');p.textContent=math6(s);pre.replaceWith(p);continue
   }
   const c=document.createElement('details');c.className='source6'
   const label=document.createElement('summary');label.textContent='Technical excerpt · '+s.split('\n').length+' lines'
   pre.replaceWith(c);c.append(label,pre)
  }
  html=t.innerHTML
 }
 if(at>=0){
  const size=Math.max(1,Math.min(385,Number(length)||1))
  const str=excerptText(part.slice(at,at+size))||part.slice(at,at+size)
  const x=excerptText(part.slice(Math.max(0,at-105),at)),y=excerptText(part.slice(at+size,at+size+126))
  lead='<aside class="citation6"><small>Matched passage · '+esc(d.section)+'</small><p>'+(d.kind==='ts'?'':(at>105?'…':'')+esc(x)+' ')+'<mark id="matchedText">'+esc(str)+'</mark>'+(d.kind==='ts'?'': ' '+esc(y)+(at+size+126<part.length?'…':''))+'</p></aside>'
 }
 return lead+html
}

// A bot profile is inert text for a manual chat handoff. It never opens a
// network connection, executes imported code, or modifies the evidence checks.
let bot6=null
const template6={name:'Motor pool',prompt:'Walk me through this like we are standing at a workbench. Ask for my prediction before showing your calculation. For Scripture, keep the text intact and identify the passage before offering an interpretation.'}
function botLine6(){return bot6?'## Reader instructions from '+bot6.name+'\n'+bot6.prompt:''}
function botDeck6(){return `<details class="botDeck6"><summary>Bring your own bot<span></span></summary>
 <p>Load a text prompt or a JSON profile. Review what it says, then copy the prepared text to your own chat or reader. Files stay in this tab. Leave passwords and keys out.</p>
 <div class="row"><label class="btn file5 small">Load profile<input type="file" class="botLoad6" accept=".json,.txt,.md" aria-label="Load bot profile"></label><button type="button" class="sample6 btn small">Get example</button><button type="button" class="clear6 btn small">Remove profile</button></div>
 <p role="status" class="botMsg6"></p><blockquote class="prompt6"></blockquote></details>`}
function setupBot6(root,changed=()=>{}){
 const host=root.querySelector('.botDeck6');if(!host)return
 const one=s=>host.querySelector(s)
 let ticket=0
 function paint(){
  one('summary span').textContent=bot6?' · '+bot6.name:''
  one('.clear6').hidden=one('.prompt6').hidden=!bot6
  one('.prompt6').textContent=bot6?.prompt||''
  one('.botMsg6').textContent=bot6?'Profile loaded. Look over the instructions below.':'No profile loaded. This is optional.'
 }
 one('.sample6').onclick=()=>save(JSON.stringify(template6,null,2),'Cathedral_bot_example.json','application/json')
 one('.clear6').onclick=()=>{ticket++;bot6=null;paint();changed()}
 one('.botLoad6').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  const stamp=++ticket;e.target.value=''
  try{
   if(f.size>32768||!/\.(json|md|txt)$/i.test(f.name))throw Error()
   const text=(await f.text()).trim()
   const a=/\.json$/i.test(f.name)?JSON.parse(text):{name:f.name.replace(/\.[^.]+$/,''),prompt:text}
   if(!a||typeof a.prompt!=='string'||typeof a.name!=='string'||Object.keys(a).some(k=>!['name','prompt'].includes(k))||!a.name.trim()||!a.prompt.trim()||a.name.length>64||a.prompt.length>8000||/[\0<>]|(?:sk-[a-z0-9_-]{15,}|bearer\s+\S+|api[_ -]?key\s*[:=])/i.test(a.name+' '+a.prompt))throw Error()
   if(!host.isConnected||stamp!==ticket)return
   bot6={name:a.name.trim(),prompt:a.prompt.trim()};paint();changed()
  }catch{if(stamp===ticket)one('.botMsg6').textContent='Couldn’t load that profile. Use plain text or the example JSON with only name and prompt. Limit 8,000 characters and 32 KB. Skip markup and credentials.'}
 };paint()
}
function passage6(title,body){
 openModal('Take a reading with you',`<div class="stack"><p>Review a passage before you give it to your own chat. It leaves this page only when you share it.</p>${botDeck6()}
 <label>Text for your chat<textarea class="full" id="passage6" rows="9"></textarea></label>
 <div class="row"><button class="btn small primary" id="copyPass6">Copy text</button><button class="btn small" id="savePass6">Save text</button></div></div>`)
 const fill=()=>{$('#passage6').value=[botLine6(),title,body].filter(Boolean).join('\n\n')}
 setupBot6(modal,fill);fill()
 $('#copyPass6').onclick=()=>copy($('#passage6').value)
 $('#savePass6').onclick=()=>save($('#passage6').value,'Michael_reading.txt')
}


// One pair follows the current route. No character meshes or external services.
let quiet6=false,fold6=false
try{fold6=localStorage.getItem('pm.fold6')==='1'}catch{}
function setCrew6(mode,silent){
 quiet6=mode==='off'||silent
 document.body.classList.toggle('quiet6',quiet6)
 if(quiet6){$('#fly6')?.remove();document.body.classList.remove('linked6')}
}
function prefs4(){return `<h3>Travel with both guides</h3>
 <label><input type="checkbox" id="quietmotion4" ${still4?'checked':''}> Reduce motion on this device</label>
 <div class="row">${button('forge','Open the Forge','shield','small')}${button('support','Still waters','book','small')}</div>
 <small>${core6.memory?'Blood · WebAssembly':'Browser math · compatibility mode'} · All calculations run on this device.</small>`}
function setPrefs4(state){
 $('#quietmotion4').onchange=e=>{
  still4=e.target.checked
  try{localStorage.setItem('pm.still4',+still4)}catch{}
  motion4();state()
 }
}
const lines6={
 home:[['You brought a question, right? Good. I left the manual in the car.','I brought the manual. Start in Iris or pick a lab.',0],['Hear me out. What if the gap does half the work?','Prime notes. Same gaps, reversed order. Watch the pressure.',2]],
 labs:[['Pick something you know. Then break my explanation.','Choose a field. A pinned curve keeps your first run in gold.',1],['Can I get a damn wrench in here?','Type a topic in the search box. Even a wrench has a lever arm.',0]],
 forge:[['All right, hear me out.','Go on. What would change your mind?',2],['I’ve got a theory and about half a tank.','Give me one prediction. We can work with that.',1],['Can we get a second opinion on this?','Use the Chat Bridge. Check which notes you’re taking with you.',0]],
 sentinel:[['You gonna let me finish this time?','Yes. Put the question first. We’ll check the label after.',0],['It fits. What else do you want?','A rival explanation that fits too. Then a test that separates them.',2]],
 study:[['Hold up. Who’s talking to who here?','Read the chapter around that line. Then come back to the question.',3],['Can we follow that thread back a little?','Use the story map. Look at what happened just before this scene.',2]],
 bible:[['Let me read the whole thing before I run my mouth.','Take your time. Tap a verse number to keep your place.',3],['Same passage, different wording. What changed?','Pick a second edition. Compare the surrounding lines too.',3]],
 archive:[['Which version did we actually test?','Find the report first. Check its assumptions against the current lab.',2],['Leave the ugly results in there too.','Agreed. A failed comparison can rule out a good-looking story.',3]],
 read:[['Give it to me in plain English first.','Start here. View source keeps the original wording and notation.',3],['What do I check before I run with that number?','The units, starting conditions and comparison group.',2]],
 map:[['Can I get from here to the other side without skipping a step?','Pick a destination. Read each gold connection in both directions.',2],['Why isn’t Christ one of the twelve?','Christ the Logos is the foundation. The fields are ways to ask questions.',3]],
 atlas:[['Wait. What the hell are we measuring?','Check the units and the assumptions under the equation.',1],['Looks right on paper. Does the solver agree?','Read the numerical check. Reduce the step and compare again.',2]],
 tune:[['Cheapest way to get the same result?','Pin your starting point. Compare the cost at the same target.',2],['If it costs more, it better do something.','Write down what improved and by how much.',0]],
 iris:[['Can a big average hide the part that actually mattered?','Pause. Compare one cell with the average around it.',1],['What happens when the pulse is gone?','Change the history setting and repeat the same start.',2]],
 notes:[['The primes are the exhaust notes. What if the gaps are the intake?','Use the valve panel. Swap the roles and run both orders.',0],['Same fuel. Different firing order. Same sound?','Compare total exhaust and pressure separately. They can disagree.',1],['Hell, shuffle the phases. Leave my frequencies alone.','Run the shuffle comparison. Keep the aligned result as a reference.',2]],
 coupled:[['Give it one little kick. What moves first?','Pause, add heat on a slice, then advance one step. Compare pressure and density.',1],['Same box. Can we see it and hear it?','Look through one column. Then compare the pressure trace at a point.',2]],
 volume:[['Can I get two pulses to cancel out?','Try opposite pulses. Follow them after they overlap.',1],['That slice looks dead. Is the whole box quiet?','Move the slice. Check the energy in the full volume.',0]],
 swarm:[['That spiral looks familiar. Did we put it there?','Keep the seed. Change the starting pattern and compare.',2],['I’m about to kick one of these.','Then account for the kick when you check the energy.',0]],
 swarm2:[['Did that swirl do it on its own, or did I?','Inspect first. Repeat with a deliberate push at the same spot.',1]],
 pair:[['Same start, two different trips?','Check the separation and the local flow before calling it chaos.',2]],
 wave:[['That string keeps coming back. How close are we?','Follow the error against the exact standing wave. Compare a later step.',0]],
 em:[['Does the pulse make it through the plasma?','Compare the drive frequency with the plasma frequency.',1]],
 pic:[['If I start them dead even, does anything move?','Try equilibrium first. Measure any drift before introducing a disturbance.',1]],
 charges:[['Is the particle changing the wave too?','Here the wave is prescribed. Check the model assumptions before you compare.',2]],
 em2:[['Another axis. What does that buy us?','Inspect how the current varies across the second direction.',2]]
}
const moods6={
 locked:[['Damn it. I said it might work.','You marked it established. I kept the question.',0],['Fine. What’s missing?','Evidence for that label. Add it or keep this as a hypothesis.',2]],
 corrected:[['Fair enough. Hand me the wrench.','You changed the claim. Now we can test it.',1]],
 sync:[['Both books balance. Are we done?','With the fill check, yes. The bigger question stays open.',1]],
 drift:[['Hang on. Where’d the rest go?','Check the input, output and final fill before drawing a conclusion.',2]],
 query:[['All right. Where do we go from here?','Change one assumption. Predict the difference before you look.',1]]
}
const garage6=[
["Same height twice on one turn?", "Compare 30° and 150°. Leave the radius alone."],
["What if I hit the brakes?", "Reverse the acceleration. Watch which way the velocity changes."],
["Can I flatten a whole direction?", "Set the second scale to zero. Rotate the vector."],
["Hold up. Same position, different trip?", "A spring passes the same point going both ways. Look at the slope."],
["I missed four times. Am I due?", "Each independent try keeps the same odds. This curve counts at least one hit."],
["How many more runs to cut that error in half?", "Try 25, then 100. Hold the spread fixed."],
["Double the speed or double the mass?", "Price both in joules. One costs a hell of a lot more."],
["Do we lose the same amount every second?", "Check equal intervals. The fraction stays the same."],
["Two bad gauges. Do I just add the errors?", "Set both uncertainties to one. See how independent errors combine."],
["Can I stack everybody on one side?", "Pin a 50–50 split first. Check what happens to the uncertainty."],
["Can I get a result with the actual effect at zero?", "Set it to zero. Leave the bias alone."],
["Whose damn clock are we reading?", "Hold the distant interval fixed. Move the stationary clock closer in."],
["What color was that light when it left?", "Set the emission scale to half of today’s. Compare both wavelengths."],
["What happens if I change the mix?", "Set the scale to one first. Then compare the models earlier on."],
["Move that star twice as far back. Half as bright?", "Keep the luminosity. Check the flux at one and two AU."],
["One path cancels the other?", "Try 180° at full visibility. Now lower visibility."],
["What if I flip the bit half the time?", "Set the flip chance to 0.5. Change the input and look at the output."],
["I sent it three times. How’s it still wrong?", "Two bad copies beat one good one. Compare the single and majority reads."],
["How long before the fringes fade?", "Start at one coherence time. Measure what’s left."],
["When does that excited state run out?", "Check the equilibrium fraction before assuming it goes to zero."],
["Can I get the same energy going the other way?", "Try opposite momenta. Keep the hopping fixed."],
["How far can I push that circuit estimate?", "Compare the two energy scales. Check the approximation before trusting it."],
["Halfway down the peak. Where’s that?", "Try detuning by one half width. Repeat on the other side."],
["Anything left with the momentum at zero?", "Compare the mode energy at two different masses."],
["We measuring quantum gravity here?", "We put in a trial correction. See how quickly it shrinks with length."],
["What’s one puncture worth?", "Move one spin step. The area is a model prediction."],
["Keep turning the energy up. Where’s the catch?", "Near the cutoff, the terms we left out can matter."],
["Twice as hot, twice the energy?", "Hold the degrees of freedom fixed. Try one and two."],
["That clock’s riding with me. What’s yours say?", "Set the speed to zero first. Then compare the two elapsed times."],
["Could the first event even reach the second?", "Find the zero crossing. That’s the light signal boundary."],
["What if the charge sits still?", "Leave the magnet on. Bring the speed down to zero."],
["I closed the slit. Why’d the bright part spread?", "Track the first dark fringe on both runs."],
["Can a steady source still give me zero photons?", "Look at the zero-count probability for a small mean."],
["Shorten the pipe. Does the pitch go up?", "Try half the length. Hold the gas temperature steady."],
["Hear that wobble? Where’d a third beat come from?", "Bring the tones closer. Compare the beat rate with the frequency gap."],
["Can we get every joule out of this thing?", "Move the bath temperatures closer. Watch the efficiency limit."],
["How do we make this guess as hard as possible?", "Try spreading probability evenly over all the states."],
["Does that energy gap always keep the top level empty?", "Change how many states share the upper energy."],
["Same heat, colder tank. What changes?", "Compare the total entropy change. The hot side stays at 350 K."],
["Why’s that population curve easing off?", "Look at how much room is left before it hits the model’s limit."],
["What if both sides of the membrane match?", "Equalize the concentrations. Now reverse the difference."],
["How often do we get one of each allele?", "Compare the middle of the range with either end."],
["How much of that mark survives?", "Follow the assumed retention rule. A simulation alone can’t verify inheritance."],
["If I double it, do I get twice the binding?", "Find the half-occupied point. Compare it with the high end."],
["Feels like charging a capacitor. How close?", "Read the voltage at one time constant. Then double the time."],
["Back and forth between two sites?", "Watch one full exchange. This model leaves the surroundings out."],
["What if the predators stay put?", "Keep their number fixed. Check the instantaneous change."],
["Can a smooth input look like a switch?", "Compare two steepness settings near the midpoint."],
["Twice the time, twice as far?", "Check the root mean square distance at one and four time units."],
["Which way does this reaction want to go?", "Check the sign of the energy change. Speed is a separate question."],
["Twist the loop. Where does that turn go?", "Keep the linking number fixed. Watch the writhe absorb the difference."],
["Can you fit a person on that curve?", "No. This is an abstract trace with one decay time."],
["What if I turn the restoring rate all the way down?", "Try zero. Compare the response after the same interval."],
["Does a little advantage add up?", "Compare the same starting frequency with and without selection."],
["Flip the concentration ratio. What happens?", "Look at the sign of the voltage on each side of equal concentrations."],
["Double the mass. How big does the horizon get?", "Leave the multiplier at one. Read the two radii in kilometers."],
["What happens when I double that boundary?", "Compare two successive doublings. Look at the increments."],
["Same string, next harmonic?", "Hold its length fixed. Step through the allowed modes."],
["Where does the network run out of room?", "Count the bonds you cut. The curve gives an upper bound."],
["Which case breaks the whole implication?", "Try all four. Look for a true premise and a false conclusion."],
["We went all the way around. Back to zero?", "Advance by one modulus. Compare the remainders."],
["Does a hole through it count the same as a cut?", "Add a handle, then try a boundary circle. Compare the change."],
["Back where we started. Did the phase follow?", "Try one full flux quantum. Then try half."],
["Which bit of the heat pattern disappears first?", "Compare short and long waves at the same time."],
["How many trips around the circle did we make?", "Track the turns. An endpoint alone can hide the count."],
["Scale it then square it. Same deal backwards?", "Compare both orders. Find a scale that erases the difference."],
["Is a small step equally big everywhere?", "Compare the center of the probability range with an edge."],
["How much weight does the peak get?", "Pin one exponent. Compare the norm when you raise it."],
["What if I do those operations backwards?", "Compare parallel axes with perpendicular ones."],
["Scale the whole thing up. What runs away first?", "Double each length. Compare how area and volume grow."],
["Been quiet a while. Are we overdue?", "A constant event rate has no alarm clock. Compare equal intervals."],
["That tiny change did all that?", "Nudge the starting fraction. Check where it lands after six iterations."],
["Bore the pipe out twice as wide. Double the flow?", "Hold viscosity fixed. Try radii of one and two millimeters."],
["Can a magnetic field carry a ripple?", "Compare the wave speed at two densities. Keep the field steady."],
["How fast does that field fall off?", "Compare two radii in the ideal dipole model."],
["Crank up the gain. How much error is left?", "Check the static result. Timing needs a separate experiment."],
["Why’s the damn thing hunting back and forth?", "Watch the sign after each correction. Too much gain can cause overshoot."],
["How much light does that planet send back?", "Change the reflection fraction and compare equilibrium temperatures."],
["Can the wave even get through?", "Move across the cutoff. Check what the zero on this plot represents."],
["The gauge stopped moving. Did the flow stop?", "Inflow can balance a leak. Check the steady level."],
["How many neighbors keep this thing going?", "Find where the expected number of new sites crosses one."],
["Can those two ever get in step?", "Find a phase gap where the relative phase rate vanishes."],
["Fast flow plus fast sound. Over light speed?", "Try the largest settings. Compare with ordinary addition."],
["How far did that tremor travel before we felt it?", "Compare arrival times at the same distance through different rock."],
["Two tanks. When does the difference disappear?", "Change the exchange rate. Track the gap between them."],
["I changed one thing. How many tests are we running?", "Count the affected modules and the tests assigned to each."],
["What does doubling the list cost me?", "Start with a sorted list. Compare two consecutive powers of two."],
["How ugly does that search get?", "Increase the input size one step. We’re counting candidates here."],
["If every bit flips, is the message gone?", "Compare a guaranteed flip with a random 50–50 flip."],
["Did the physics blow up or did our math blow up?", "Cut the step size. Check the error against the reference."],
["How crowded is this network?", "Keep the connection chance fixed and add nodes."],
["Flip the weight. What does the unit do?", "Watch which end of the input range gets the higher output."],
["Can I compress a file down to one byte?", "Even a repeated byte needs a count. Include the header."],
["Why’d the fit get worse after another step?", "Back off the learning rate. Check for overshoot."],
["Does a confident answer mean it’s right?", "Change the temperature. The probabilities move without new evidence."],
["How many labels fit under that one?", "Count each level. This example assumes the branches never rejoin."],
["Found ten good hits. How many did we miss?", "Check recall as well as precision. You need the full reference set."],
["Give me twice the choices. How long do I need?", "Compare two menu sizes under the same assumptions."],
["Why do the first few tries help so damn much?", "Compare early and late gains on the practice curve."],
["Can we make that button easier to hit?", "Widen it. Then move it closer. Compare the predicted difficulty."],
["That circle looks huge. Did the number really grow that much?", "Set the exponent to one half. Compare visible area with the data."],
["How much ammo did we just burn?", "Check the token reserve. We still need room for the reply."],
["How many of those warnings were worth a damn?", "Lower the base rate. Watch false alarms take a bigger share."],
["Save the whole thing every time?", "Change the fraction edited. Compare snapshots with stored differences."],
["Three backups on the same drive. We good?", "One dead drive takes all three. This curve assumes independent losses."],
["Same truck after every part’s been swapped?", "Say what has to stay the same. Then try the last replacement."],
["It registered the signal. Did it feel anything?", "Name the observation. Then identify the extra inference about experience."],
["I’ve got an explanation that fits everything.", "Give me one observation it wouldn’t fit."],
["Who was that line written to?", "Keep the surrounding passage in sight. Identify the audience."],
["Where do we put faith in this?", "At the center of the project. Describe separately what a measurement establishes."],
["What does John actually say about the Word?", "Start at John 1. Follow the passage before drawing connections."],
["Which part is testimony, and which part is belief?", "Read the account, then identify what your conclusion depends on."],
["We dug it up. What can we actually say?", "Establish the context of the find before you assign a date or purpose."],
["How’d we get from that sentence to this reading?", "Write down the step you supplied. Check it against the rest of the text."],
["There’s that three and one again.", "Explain the theological connection. A ratio alone can’t establish it."],
["Did I say it was true, or did I ask if it could work?", "Fair. I’ll keep the question and check the stronger claim separately."],
["Before we compare it to anything, where are we in Enoch?", "Identify the passage and its setting. Then see what the analogy leaves out."],
["Why don’t the copies say exactly the same thing?", "Compare the readings and record which witness supports each one."],
["How’d a mark on the page get that much meaning?", "Separate the sign, the thing it points to and the reader’s interpretation."],
["What would make it worth helping the other guy?", "Change the reward for mutual help. Find where the payoff difference turns positive."]
]
function fieldTalk6(i,n){
 const a=studyModels[i]
 if(n===0)return [...garage6[i],a?[1,2,0][i%3]:3]
 if(!a)return n%2?['What if I read that the other way?','Write both readings. Name one detail that would settle it.',3]:['Okay. What would I have to assume?','Put that in the first reading box. Then open the comparison.',2]
 const x=a.X[0],y=a.Y[0]
 switch(n%4){
  case 1:{
   let v=+$('#labX').value,z=+$('#labY').value
   return ['What are we getting right now?',a.label+' = '+PM.f(a.fn(v,z))+'. '+x+' = '+v+' · '+y+' = '+z+'.',1]
  }
  case 2:return ['Can I keep that run on the screen?','Pin it. Gold holds the first curve while you move the second slider.',0]
  case 3:return ['Where’s the part my gut got wrong?','Pick a point. Write down a prediction before you move the white dot.',2]
  default:return [...garage6[i],1]
 }
}
function routeTalk6(n=0){
 const [r,t]=location.hash.slice(1).split('/')
 if(r==='labs'&&t!==undefined&&pmStudies[+t])return fieldTalk6(+t,n)
 if(r==='study'&&n===0&&chapters[+t-1])return ['Where are we in the story?',chapters[+t-1].title+'. Start with '+chapters[+t-1].read+'.',3]
 const lines=lines6[r==='iris'&&t?t:r]||lines6[r]||lines6.home
 if(n%2&&lines.length===1)return ['Okay, one more run. What stays put?','Keep your starting conditions. Change only the input you want to test.',2]
 return lines[n%lines.length]
}
function stageHTML4(){
 return `<section class="stage4 crew6" data-state="watch" aria-label="Shamshield and Sentinel">
 <div class="sky6" aria-hidden="true"></div>
 <div class="duo6" aria-live="polite" aria-atomic="true">
  <div class="actor6 sham6"><div class="bubble6"><b>Shamshield</b><span id="sham4"></span></div>
   <button class="body6" id="jump6" type="button" aria-label="Phase Shamshield in again" title="Replay the entrance"><i class="art6 sprite"></i><i class="plunge6"></i><i class="impact6"></i><i class="gate6"></i><i class="flash6"></i></button>
  </div>
  <div class="actor6 sen6"><div class="bubble6"><b>Sentinel</b><span id="sent4"></span></div>
   <button type="button" class="body6" id="guide4" aria-label="Sentinel settings" title="Guide settings"><i class="lens6"></i><i class="gate6"></i><i class="flash6"></i></button>
  </div>
 </div>
 <div class="middle6"><span class="north6" aria-hidden="true">✦</span><span id="phase4">On watch</span><button id="next6" type="button">Next thought <span aria-hidden="true">↻</span></button></div>
 <button id="fold6" type="button" aria-expanded="true" aria-label="Collapse companions" title="Collapse companions"></button>
 </section>`
}
function phaseIn6(host){
 if(!host||reduce()||quiet6||host.classList.contains('fold6'))return
 host.classList.remove('phase6');void host.offsetWidth;host.classList.add('phase6')
}
function setPose6(host,pose){
 const a=host.querySelector('.art6');if(!a)return
 a.className='art6 '+(pose>=4?['stand6','land6','dive6'][pose-4]:'sprite pose'+pose)
}
let floating6
function echo6(host){
 // A temporary, click-through margin note follows an off-screen exchange.
 if(quiet6||fold6||modal.open||!host.isConnected||document.querySelector('.fullscreen')||document.body.classList.contains('waiting4'))return
 const b=host.getBoundingClientRect()
 if(b.top<innerHeight-60&&b.bottom>60)return
 $('#fly6')?.remove();clearTimeout(floating6)
 const box=document.createElement('aside');box.id='fly6';box.setAttribute('aria-hidden','true')
 for(const a of $$('.actor6',host)){
  const row=document.createElement('div')
  row.className=a.className;row.append($('.bubble6',a).cloneNode(true))
  row.querySelector('span').removeAttribute('id')
  const face=a.querySelector('.art6,.lens6').cloneNode(true);row.append(face);box.append(row)
 }
 for(const f of $$('svg',box))f.remove()
 if($('.lens6',box))$('.lens6',box).innerHTML=orbArt6('echo')
 if(window.innerWidth<650)box.classList.add('pocket6')
 if(b.top>=innerHeight||lastMouseY6<innerHeight*.45)box.classList.add('low6')
 document.body.append(box)
 floating6=setTimeout(()=>box.remove(),5400)
}
function orbArt6(suffix){
 return $('#sentorb svg').outerHTML.replace(/orbitCore|orbitShell|orbitWing|eyeGlide|\bfin\b/g,k=>k+suffix)
}
function startStage4(){
 sceneEnd4()
 const host=$('.crew6',main);if(!host)return
 const isForge=!!host.closest('.stagepanel4')
 $('.lens6',host).innerHTML=orbArt6('stage')
 const fold=$('#fold6',host)
 let n=0,lockN=0,current='watch',lastState='',observer
 const applyFold=()=>{
  const folded=fold6&&!isForge
  host.classList.toggle('fold6',folded);if(folded){document.body.classList.remove('linked6');$('#fly6')?.remove()}
  fold.title=folded?'Show companions':'Collapse companions'
  fold.setAttribute('aria-expanded',String(!folded));fold.setAttribute('aria-label',fold.title)
  fold.textContent=folded?'✦  Sham & Sentinel  ＋':'−'
 }
 if(isForge)fold.hidden=true
 applyFold()
 fold.onclick=()=>{fold6=!fold6;try{localStorage.setItem('pm.fold6',+fold6)}catch{};applyFold();phaseIn6(host)}
 const say=([a,b,p],label,key,echo=false)=>{
  if(!host.isConnected)return
  host.dataset.state=key;lastState=label
  $('#phase4',host).textContent=label
  $('#sham4',host).textContent=a;$('#sent4',host).textContent=b
  setPose6(host,p)
  if(!reduce()&&!quiet6&&!host.classList.contains('fold6')){
   for(const [i,box] of $$('.bubble6',host).entries()){
    box.getAnimations().forEach(a=>a.cancel())
    box.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:245,delay:i*110,fill:'backwards'})
   }
  }
  if(echo)echo6(host)
 }
 scene4=(key,text,pair,echo=false)=>{
  const labels={locked:'Sentinel locked',corrected:'Reopened',query:'Under review',sync:'Balance checked',drift:'Check the balance',watch:'On watch',reading:'Live reading',pair:'One cycle'}
  if(!pair){
   current=key
   const bank=moods6[key]
   pair=bank?bank[(key==='locked'?lockN++:0)%bank.length]:routeTalk6(n)
  }
  say(pair,labels[key]||'Field notes',key,echo)
  if($('#verdict4')&&text!==undefined)$('#verdict4').textContent=text
 }
 $('#jump6',host).onclick=()=>{if(reduce())$('#next6',host).click();else phaseIn6(host)}
 $('#guide4',host).onclick=()=>$('#callSentinel').click()
 $('#next6',host).onclick=()=>{
  n++
  if(current==='locked')scene4('locked')
  else say(routeTalk6(n),lastState,host.dataset.state)
  if(isForge&&current!=='locked')setPose6(host,[2,1,0,4,5,6,3][n%7])
  phaseIn6(host)
 }
 scene4('watch',isForge?'Ask a question or try a lock example. Sentinel will check which label your evidence can support.':'')
 const activate=()=>{
  if(!host.isConnected)return
  phaseIn6(host)
 }
 let meeting
 if(window.IntersectionObserver){
  meeting=new IntersectionObserver(records=>{
   if(!host.isConnected||quiet6)return
   const box=records[records.length-1]
   document.body.classList.toggle('linked6',box.isIntersecting&&box.intersectionRatio>.49&&!host.classList.contains('fold6'))
  },{threshold:[0,.5,1]});meeting.observe(host)
 }
 if(!reduce()&&window.IntersectionObserver){
  observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting){activate();observer.disconnect()}},{threshold:.1});observer.observe(host)
 }else activate()
 sceneEnd4=()=>{observer?.disconnect();meeting?.disconnect();document.body.classList.remove('linked6');clearTimeout(delay6);clearTimeout(floating6);$('#fly6')?.remove();scene4=null;sceneEnd4=()=>{}}
}
function signal4(key,text){
 scene4?.(key,text,null,!$('#verdict4'))
 const o=$('#sentorb');if(o)o.dataset.state=key
}
function mountCrew6(path){
 if(path==='forge'&&$('.stage4',main))return
 const pin=main.querySelector(path==='home'?'.quick':path==='read'?'.tools':path==='study'&&innerWidth<=860?'#chapter h2':'.pagehead')
 const parent=pin||main.querySelector('.pagehead')||main.querySelector('h1')
 if(!parent||$('.crew6',main))return
 parent.insertAdjacentHTML('afterend',stageHTML4());startStage4()
}
function reactPair6(amount,pressure,gain){
 const rank=core6.iris_relation(amount,pressure,1e-10)
 const heads=['Both match within tolerance.','The amounts differ. Pressure agrees at the probe.','Same amount. The pressure traces differ.','Both differ. Hold the start fixed and rerun.']
 scene4?.('pair',undefined,[gain===0?'I turned the gain all the way down.':rank===2?'Same exhaust, different hit? Damn.':'So what changed when we flipped the order?',heads[rank]+' Peak gap '+pressure.toExponential(2)+'.',1],true)
}


let delay6,lastMouseY6=1e6
document.addEventListener('pointermove',e=>{
 lastMouseY6=e.clientY
 const box=$('#fly6')
 if(box){const r=box.getBoundingClientRect();if(e.clientX>r.left-20&&e.clientY>r.top-10&&e.clientY<r.bottom+10)box.remove()}
},{passive:true})
function watch6(e){
 const el=e.target.closest('button,input,select,canvas')
 if(!el||!main.contains(el)||!scene4||quiet6||fold6||el.closest('.crew6')||!['labs','iris','tune','map','bible'].includes(main.dataset.path))return
 if(e.type==='click'&&!el.matches('button,canvas')||e.type==='input'&&el.matches('button'))return
 const key=el.id||el.dataset.do||el.closest('.choices')?.id
 const scene=scene4,route=location.hash
 clearTimeout(delay6)
 delay6=setTimeout(()=>{
  if(scene!==scene4||location.hash!==route||!el.isConnected||quiet6||fold6)return
  const live=(a,b,p=2)=>scene('reading',undefined,[a,b,p],true)
  const sel=id=>$('#'+id)?.selectedOptions?.[0]?.text||''
  const reading=(selector,len=82)=>$(selector)?.textContent.trim().replace(/\s+/g,' ').slice(0,len)||''
  if(['labX','labY','curveLab','lpin','lrnd','lreset'].includes(key)){
   const i=+route.split('/')[1],m=studyModels[i],x=+$('#labX').value,y=+$('#labY').value
   const step=+m.X[3],lo=Math.max(+m.X[1],x-step),hi=Math.min(+m.X[2],x+step)
   const slope=core6.iris_slope(m.fn(lo,y),m.fn(hi,y),hi-lo)
   if(key==='lpin'&&el.textContent.trim()==='Pin curve'){live('Let’s drop the old run.','Gold is off. Pin the new curve when you’re ready.',0);return}
   const a=key==='lpin'?'That’s my baseline. Move the second slider.':key==='lreset'?'Back to the factory settings.':key==='lrnd'?'What did we just dial in?':key==='labY'?'Set the second dial to '+y+'. What changed?':'I’ve got the first one at '+x+'. What’s the reading?'
   const result=m.label+' = '+reading('#lvalue',35)+'. '
   const b=key==='lpin'?'Gold keeps '+m.Y[0]+' at '+y+'.':key==='lrnd'?m.X[0]+' = '+x+', '+m.Y[0]+' = '+y+'. '+result:result+(Number.isFinite(slope)?'Nearby slope ≈ '+PM.f(slope)+'.':'Check the adjacent samples.')
   live(a,b,1)
  }else if(key==='reveal'){
   if($('#lresponse')?.hidden){live('One more try on my own.','The comparison is closed. Keep your first reading in sight.',3);return}
   live('Did we actually disagree?','Compare the details you each used. Which one could decide between the readings?',3)
  }else if(['step4','stepNow5','reset4','run4','see5','live5'].includes(key)){
   const readingNow=reading('#sample4',88)||reading('#idesc5',88)||reading('#istat',88)
   if(readingNow)live(key==='reset4'?'Back to the first frame.':'What’s the box doing right now?',readingNow,1)
  }else if($('#swap4')&&['swap4','order4','events4','fill5','split4','tau4','settle5','baseline5','asym5'].includes(key)){
   live($('#swap4').checked?'Gaps on exhaust this time. What changed?':'Primes and gaps. Which way did we set the valves?',sel('order4')+' · '+sel('fill5')+'. Switch at '+$('#split4').value+'% of each gap. Response time '+$('#tau4').value+'.')
  }else if(key==='pitch'||el.closest('.pitch4')||key==='ratio4'||key==='tones'){
   live('Which notes have we actually got?',reading('#pitches',104),1)
  }else if(['phases','pcount','hits','pgroup'].includes(key)||el.closest('#phases')){
   live('All right, how many landed?',reading('#peakcount')+'. Keep the threshold fixed when you shuffle.',0)
  }else if(['ionce','ipulse','ivortex','itherm','iz','icut','iplay'].includes(key)){
   live(key==='itherm'?'A little heat. What’s the probe say?':'What’s happening right here?',reading('#ipoint',90)||reading('#istat'),1)
  }else if(key==='ilambda'||key==='ibeta'){
   live('Does the same box block more blue?', 'Set to '+$('#ilambda').value+' nm. Compare a longer wavelength with the same density.',1)
  }else if(key==='rcompare'&&sel('rcompare')!=='Off'){
   live('Let’s read them side by side.', 'Check the chapter numbering in '+sel('rcompare')+' before comparing lines.',3)
  }else if(key==='pinpoint'||key==='backpoint'){
   live('Where’d we put that first mark?',reading('#sample4',95)||'Change one cost at a time. Use the pinned point as a reference.')
  }else if(key==='keyto')live('Okay, what are we carrying across?','Follow the gold path to '+sel('keyto')+'. State what changes meaning along the way.')
  else if(el.type==='range'&&el.labels?.length){
   const name=el.labels[0].textContent.replace(/\s+/g,' ').trim().slice(0,48)
   live('Let’s see what that setting does.',name+'. Compare with the previous run using the same starting conditions.',1)
  }
 },e.type==='input'?270:100)
}
document.addEventListener('click',watch6)
document.addEventListener('input',watch6)
document.addEventListener('scroll',()=>$('#fly6')?.remove(),{passive:true})


// This compilation contains both Markdown reports and full source listings.
// Reconstruct fence state even when a 38k reader page starts inside a listing.
function blocks6(part,src,offset){
 const clean=stripInline6
 const fence=/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*([^\n]*)$/gm
 if(!offset&&!fence.test(part))return renderMarkdown(clean(part))
 let active='',kind='',out='',pos=0
 function step(m){
  if(active){
   if(m[1][0]!==active[0]||m[1].length<active.length||m[2].trim())return false
   active=kind=''
  }else {active=m[1];kind=m[2].trim().split(/\s+/)[0]}
  return true
 }
 fence.lastIndex=0
 if(offset)for(const m of src.slice(0,offset).matchAll(fence))step(m)
 const fragment=(body,marker,language)=>{
  if(!body.trim())return ''
  if(!marker)return renderMarkdown(clean(body))
  if(/^(markdown|md)$/i.test(language))return renderMarkdown(clean(body))
  return '<pre><code>'+esc(body.trimEnd())+'</code></pre>'
 }
 if(active&&kind!=='markdown'&&kind!=='md'){
  const label=src.slice(0,offset).split('\n## Source ').pop().split('\n')[0].trim()
  out='<p class="continued6">Continued from the previous part'+(label.length<175?' · '+esc(label):'')+'.</p>'
 }
 for(const m of part.matchAll(fence)){
  let was=active,lang=kind
  if(!step(m))continue
  out+=fragment(part.slice(pos,m.index),was,lang);pos=m.index+m[0].length
 }
 return out+fragment(part.slice(pos),active,kind)
}
function cleanProse6(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 let node
 while(node=walker.nextNode()){
  if(!node.parentElement||node.parentElement.closest('pre,math,annotation,svg,script'))continue
  let s=node.data
  if(/\\[a-zA-Z]|(?:\t| )ext\{/.test(s)){
   s=stripInline6(s).replace(/(?:\t| )ext\{([^{}]+)\}/g,' $1')
   node.data=math6(s)
  }
 }
}

