/* Integrated Cathedral route. Data remains in this tab until operator export. */
let transferTrials=[],transferActive=-1,transferSettings={seed:214,rep:1,model:'',accessProtocol:'fresh',carryMode:'none',parentId:''};
function transferLab(){
  const T=IrisTransfer, catalog={docs,body:sourceText};
  const key=t=>t.id+'|'+t.model;
  const findParent=()=>transferTrials.find(t=>key(t)===transferSettings.parentId);
  const num=v=>v===''?null:Number(v);
  const fmt=(x,d=2)=>x==null?'—':x.toFixed(d);
  const pct=x=>x==null?'—':(x*100).toFixed(1)+'%';
  main.innerHTML=`<div class="limit page transferLab">
  ${head('Operation Iris · Human–AI transfer','Recursive information transfer','Test whether inherited structure improves independent problem solving across fresh model sessions.',button('labs','All labs','layers','small'))}
  <div class="panel pad stack">
    <h2>Protocol</h2>
    <p>Use a new chat for every trial. Disable account history and memory when possible. Keep the model, mode, seed and tool access fixed within each matched batch. Open the participant packet only in the model being tested. Save the operator ledger separately; it contains answers and scores.</p>
    <details><summary>Conditions, controls and interpretation</summary>
      <div class="transferTable"><table><thead><tr><th>Arm</th><th>Material</th></tr></thead><tbody>${T.conditions.map(c=>'<tr><td>'+esc(c[0]+' · '+c[1])+'</td><td>'+esc(c[2])+'</td></tr>').join('')}</tbody></table></div>
      <p>B, C and F use the same frozen excerpts. C adds an explicit map and section labels. F changes the order while keeping the map. D adds Sentinel and E adds the full 04_2 file. These arms vary in length and instruction content; the pilot therefore tests workflow packages and an order control, not isolated equal-token effects.</p>
      <p>All tasks are synthetic and have independent keys in the controller. Some test arithmetic and other tasks test provenance, confounding or ambiguity. This is a pilot for basic accuracy and calibration. Novel research directions, detailed explanations and external validity need separately blinded human review. Only complete self-reported access is eligible for the full-attachment aggregate; self-report is not proof.</p>
      <p>For successive generations pick a previously scored record and a different seed. Findings-only transmits the prior response; verified transmits key-checked corrections. The text lengths differ. Record these arms separately, use held-out seeds and never interpret differences between them as a clean causal estimate of correction alone.</p>
      <p>Pre-register a primary comparison (D−A by accuracy), sample count, seed list and fixed model settings before beginning. Keep failures, refusals and missing responses in the ledger. Do not read the grading key before running participant chats. Do not supply this updated HTML or the operator ledger to a participant; for E, supply the original frozen Iris 04_2 separately. Review that archive for private information before sharing it with an external service.</p>
    </details>
    <div class="row"><button type="button" class="btn" id="irProtocol">Save protocol</button><small id="irState" role="status">No AI service connected. No results are simulated.</small></div>
  </div>
  <div class="transferGrid">
    <section class="panel pad stack"><h2>1. Assign a fresh trial</h2>
      <div class="transferFields"><label>Task seed <input type="number" id="irSeed" min="0" max="4294967295" step="1" value="${transferSettings.seed}"></label>
      <label>Replication <input type="number" id="irRep" min="1" max="9999" step="1" value="${transferSettings.rep}"></label></div>
      <label>Exact model / version / mode <input type="text" id="irModel" maxlength="150" placeholder="Model and settings" value="${esc(transferSettings.model)}"></label>
      <label>Session isolation <select id="irIsolation"><option value="fresh">Fresh chat, memory/history off or signed out</option><option value="unknown">Isolation unknown</option><option value="history_on">History or memory on</option></select></label>
      <label>Generation <select id="irCarry"><option value="none">Independent trial</option><option value="findings">Inherit findings only</option><option value="verified">Inherit findings + checked corrections</option></select></label>
      <label id="irParentLabel" hidden>Prior scored trial <select id="irParent"></select></label>
      <label>Assigned condition <select id="irArm"></select></label>
      <p id="irArmHint" class="note"></p>
      <div class="row"><button class="btn primary" type="button" id="irGenerate">Create trial</button><button class="btn" id="irNext" type="button">Next unrun arm</button></div>
      <small id="irAssignment"></small>
    </section>
    <section class="panel pad stack"><h2>2. Participant packet</h2>
      <label>Current trial <select id="irTrial"><option value="">No trial created</option></select></label>
      <p id="irPacketNote">Create a trial to get its participant packet.</p>
      <textarea id="irPacket" rows="9" readonly aria-label="Participant packet" placeholder="Only task and assigned context appear here."></textarea>
      <div class="row"><button type="button" class="btn" id="irCopy" disabled>Copy packet</button><button type="button" class="btn" id="irDownload" disabled>Save packet TXT</button></div>
    </section>
    <section class="panel pad stack"><h2>3. Record the response</h2>
      <label>Exact model response (JSON)<textarea id="irReply" rows="8" aria-label="Raw model response" placeholder="Paste the returned JSON here. Preserve unsuccessful responses too."></textarea></label>
      <div class="transferFields"><label>Input tokens (optional) <input type="number" id="irInput" min="0" step="1"></label><label>Output tokens (optional) <input type="number" id="irOutput" min="0" step="1"></label><label>Elapsed seconds (optional) <input type="number" id="irSeconds" min="0" step="any"></label></div>
      <small>Use reported token counts. Unknown remains blank. Character length is not a token count.</small>
      <div class="row"><button class="btn primary" type="button" id="irScore" disabled>Validate & score</button><button class="btn" type="button" id="irMissing" disabled>Record unusable / no response</button></div>
      <div id="irGrade" aria-live="polite"></div>
    </section>
    <section class="panel pad stack"><h2>4. Results</h2>
      <div class="row"><label>Left arm <select id="irLeft">${T.conditions.map(c=>'<option>'+c[0]+'</option>').join('')}</select></label><label>Right arm <select id="irRight">${T.conditions.map(c=>'<option'+(c[0]==='D'?' selected':'')+'>'+c[0]+'</option>').join('')}</select></label></div>
      <div id="irPair" class="panel pad"></div><div id="irSummary"></div>
      <small>Descriptive scores only. Match on model, seed, replication, isolation and inherited source. Primary analysis uses fresh independent runs. Lower Brier score is better. Cost means reported input + output tokens per correct task; missing metrics are excluded from that cost column. Attachment failures are separately counted.</small>
      <details><summary>Recorded trials</summary><div id="irRecords"></div></details>
    </section>
  </div>
  <section class="panel pad stack"><h2>Operator ledger</h2><p>Export before closing this page. It includes the exact prompt, response, scoring details and any prior-generation link. Keep it private during the experiment. Imported scores are recomputed from the original response.</p>
  <div class="row"><button type="button" class="btn primary" id="irExport">Export ledger JSON</button><button type="button" class="btn" id="irCSV">Export results CSV</button><label class="btn">Import ledger <input type="file" id="irImport" accept=".json,application/json"></label></div>
  <small id="irCounts" role="status"></small></section>
  </div>`;
  const get=id=>$('#'+id,main),status=(m,bad=false)=>{get('irState').textContent=m;get('irState').classList.toggle('transferError',bad);if(bad)toast(m)};
  function guarded(fn){return (...args)=>{try{fn(...args)}catch(err){status(err.message||String(err),true)}}}
  function sync(){
    let seed=num(get('irSeed').value),rep=num(get('irRep').value),model=get('irModel').value.trim();
    if(!T.seedOK(seed)||!Number.isInteger(rep)||rep<1||rep>9999)throw Error('Enter a valid seed and replication (1–9999).');
    transferSettings={seed,rep,model,accessProtocol:get('irIsolation').value,carryMode:get('irCarry').value,parentId:get('irParent').value};
  }
  function parentOptions(){
    let prior=get('irParent').value||transferSettings.parentId;
    get('irParent').innerHTML='<option value="">Choose a prior scored trial</option>'+transferTrials.filter(t=>t.result).map(t=>'<option value="'+esc(key(t))+'">'+esc(t.id+' · '+t.model+' · seed '+t.seed)+'</option>').join('');
    if([...get('irParent').options].some(x=>x.value===prior))get('irParent').value=prior;
    get('irParentLabel').hidden=get('irCarry').value==='none';
  }
  function assignment(keep=true){
    sync();const order=T.order(transferSettings.seed,transferSettings.rep),last=get('irArm').value;
    get('irArm').innerHTML=order.map(id=>{const c=T.conditions.find(x=>x[0]===id);
      return '<option value="'+id+'">'+esc(id+' · '+c[1])+'</option>'}).join('');
    const taken=id=>transferTrials.some(t=>t.id===T.trialId(transferSettings.seed,transferSettings.rep,id)&&t.model===transferSettings.model);
    if(keep&&order.includes(last))get('irArm').value=last;
    else get('irArm').value=order.find(id=>!taken(id))||order[0];
    get('irAssignment').textContent='Seeded order: '+order.join(' → ')+'. '+order.filter(taken).length+' of 6 assigned for this model and replicate.';
    get('irArmHint').textContent=T.conditions.find(x=>x[0]===get('irArm').value)[2];
  }
  function current(){return transferTrials[transferActive]}
  function updateTrials(){
    get('irTrial').innerHTML='<option value="">Choose a trial</option>'+transferTrials.map((t,i)=>'<option value="'+i+'">'+esc(t.id+' · '+t.model+' · '+t.condition+(t.result?' · scored':' · pending'))+'</option>').join('');
    get('irTrial').value=transferActive>=0?String(transferActive):'';
    parentOptions();updateResult();
  }
  function selectTrial(){
    let t=current(),has=!!t;
    get('irPacket').value=t?.prompt||'';
    get('irReply').value=t?.raw||'';
    get('irInput').value=t?.inputTokens??'';get('irOutput').value=t?.outputTokens??'';get('irSeconds').value=t?.seconds??'';
    for(const k of ['irCopy','irDownload','irScore','irMissing'])get(k).disabled=!has;
    // Scored trials are immutable; new attempts require a different replication.
    for(const k of ['irReply','irInput','irOutput','irSeconds','irScore','irMissing'])get(k).disabled=!has||!!t.result;
    get('irPacketNote').textContent=!has?'Create a trial to get its participant packet.':(t.condition==='E'?'Attach the frozen original Michael_Iris_04_2.html (SHA-256 '+T.baseline+'). ':'')+t.id+' · '+t.prompt.length.toLocaleString()+' characters. Send only this packet. '+(t.result?'Scored record is locked.':'');
    const r=t?.result;
    get('irGrade').innerHTML=r?'<h3>'+r.correct+' / '+r.total+' correct</h3><p>'+r.valid+' valid answers · Brier '+fmt(r.brier,3)+' ('+r.confidenceN+' confidence values). '+(r.eligible?'':'Attachment not fully accessed; excluded from primary E aggregate.')+'</p><details><summary>Answer key and task-level review (operator only)</summary><div class="transferTable"><table><thead><tr><th>Task</th><th>Given</th><th>Key</th><th>Result</th></tr></thead><tbody>'+r.items.map(i=>'<tr><td>'+esc(i.id+' '+i.domain)+'</td><td>'+esc(i.answer??'missing')+'</td><td>'+esc(i.expected)+'</td><td class="'+(i.correct?'aqua':'honey')+'">'+(i.correct?'Correct':'Failed')+'</td></tr><tr><td colspan="4"><small>'+esc(i.why)+(i.evidence?' · Model: '+esc(i.evidence):'')+'</small></td></tr>').join('')+'</tbody></table></div></details>':'';
  }
  function updateResult(){
    const primary=transferTrials.filter(t=>t.accessProtocol==='fresh'&&t.carryMode==='none');
    const sums=T.summary(primary),pair=T.paired(primary,get('irLeft').value,get('irRight').value);
    get('irPair').innerHTML='<strong>Paired accuracy difference '+esc(get('irRight').value+' − '+get('irLeft').value)+'</strong><p>'+ (pair.n===0?'No complete eligible pairs yet.':(pair.mean*100).toFixed(1)+' percentage points across '+pair.n+' matched pairs ('+pair.wins+' higher / '+pair.ties+' ties / '+pair.losses+' lower).')+'</p>';
    get('irSummary').innerHTML='<h3>Independent fresh-session results</h3><div class="transferTable"><table><thead><tr><th>Arm</th><th>Runs</th><th>Accuracy</th><th>Brier</th><th>Tokens / correct</th></tr></thead><tbody>'+sums.map(s=>'<tr><td>'+esc(s.id+' '+s.label)+'</td><td>'+s.n+(s.excluded?' ('+s.excluded+' excluded)':'')+'</td><td>'+(s.denom?pct(s.accuracy)+' ('+s.correct+'/'+s.denom+')':'—')+'</td><td>'+fmt(s.brier,3)+' <small>n='+s.confidenceN+'</small></td><td>'+fmt(s.tokensPerCorrect,1)+' <small>n='+s.costN+'</small></td></tr>').join('')+'</tbody></table></div>';
    const recurrent=transferTrials.filter(t=>t.carryMode!=='none');
    if(recurrent.length){
      get('irSummary').insertAdjacentHTML('beforeend','<h3>Prior-generation runs</h3><p>Descriptive only. '+['findings','verified'].map(mode=>{let a=recurrent.filter(t=>t.carryMode===mode&&t.result?.eligible&&t.accessProtocol==='fresh');let n=a.reduce((s,t)=>s+t.result.correct,0),d=a.reduce((s,t)=>s+t.result.total,0);return esc(mode)+': '+a.length+' scored, '+(d?pct(n/d):'—')}).join(' · ')+'</p>');
    }
    get('irRecords').innerHTML=transferTrials.length?'<div class="transferTable"><table><thead><tr><th>Trial</th><th>Model</th><th>State</th></tr></thead><tbody>'+transferTrials.map(t=>'<tr><td>'+esc(t.id+' '+t.condition)+'</td><td>'+esc(t.model)+'<br><small>'+esc(t.accessProtocol+' · '+t.carryMode)+'</small></td><td>'+(t.result?t.result.correct+'/'+t.result.total:'pending')+'</td></tr>').join('')+'</tbody></table></div>':'<p>No recorded trials.</p>';
    get('irCounts').textContent=transferTrials.length+' trials, '+transferTrials.filter(t=>t.result).length+' scored. Ledger retained in this tab only.';
  }
  function ledger(){return JSON.stringify({version:T.version,baseline:T.baseline,exported:new Date().toISOString(),trials:transferTrials},null,2)}
  function generate(){
    sync();let {seed,rep,model,carryMode,parentId,accessProtocol}=transferSettings;
    if(!model)throw Error('Enter the exact model and settings.');
    let parent=findParent();
    if(carryMode!=='none'&&(!parent?.result||parent.seed===seed))throw Error('Select a scored prior trial using a different seed.');
    if(transferTrials.length>=1000)throw Error('Ledger limit reached. Export results and start a new page.');
    let condition=get('irArm').value,p=T.packet(catalog,seed,rep,condition,carryMode==='none'?'':T.carryForward(parent,carryMode));
    if(transferTrials.some(t=>t.id===p.id&&t.model===model))throw Error('Assignment already exists. Select the existing trial or increment replication.');
    transferTrials.push({id:p.id,seed,rep,condition,model,created:new Date().toISOString(),prompt:p.text,carryMode,parentId:carryMode==='none'?'':parentId,accessProtocol,inputTokens:null,outputTokens:null,seconds:null});
    transferActive=transferTrials.length-1;updateTrials();selectTrial();assignment(true);status('Trial created. Use a fresh session to run the participant packet.');
  }
  function metrics(){
    let o={inputTokens:num(get('irInput').value),outputTokens:num(get('irOutput').value),seconds:num(get('irSeconds').value)};
    for(const [k,v] of Object.entries(o))if(v!=null&&(!Number.isFinite(v)||v<0||k!=='seconds'&&!Number.isSafeInteger(v)))throw Error('Enter nonnegative real timing and whole token counts.');
    return o;
  }
  function grade(missing=false){
    const t=current();if(!t||t.result)throw Error('Select an unscored trial.');
    const exact=get('irReply').value;
    if(exact.length>100000)throw Error('Response exceeds 100,000 characters. Save original separately and use a short structured response.');
    const raw=missing?JSON.stringify({trial_id:t.id,attachment_access:t.condition==='E'?'unavailable':'not_applicable',answers:{},unusable_response:exact}):exact;
    const result=T.score(t.seed,t.id,raw,t.condition);
    Object.assign(t,metrics(),{raw,result});updateTrials();selectTrial();status('Recorded '+result.correct+'/'+result.total+' correct. '+(missing?'Unusable response kept as a failed trial.':'Original response preserved.'));
  }
  get('irIsolation').value=transferSettings.accessProtocol;get('irCarry').value=transferSettings.carryMode;
  parentOptions();get('irParent').value=transferSettings.parentId;
  for(let id of ['irSeed','irRep','irModel','irIsolation','irCarry','irParent'])get(id).onchange=guarded(()=>{parentOptions();assignment(false)});
  get('irArm').onchange=guarded(()=>assignment(true));
  get('irGenerate').onclick=guarded(generate);get('irNext').onclick=guarded(()=>{assignment(false);status('Selected next unrun arm. Create trial to commit it.')});
  get('irTrial').onchange=()=>{transferActive=get('irTrial').value===''?-1:Number(get('irTrial').value);selectTrial()};
  get('irCopy').onclick=()=>copy(current().prompt);
  get('irDownload').onclick=()=>save(current().prompt,current().id+'_participant.txt');
  get('irScore').onclick=guarded(()=>grade(false));get('irMissing').onclick=guarded(()=>grade(true));
  get('irLeft').onchange=get('irRight').onchange=updateResult;
  get('irExport').onclick=()=>save(ledger(),'Iris_transfer_operator_ledger.json','application/json');
  get('irCSV').onclick=()=>{
    const head=['trial_id','condition','seed','replication','model','isolation','generation','parent','correct','total','valid','brier','confidence_n','attachment_access','eligible','input_tokens','output_tokens','elapsed_seconds','prompt_characters'];
    const csv=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
    let lines=transferTrials.map(t=>[t.id,t.condition,t.seed,t.rep,t.model,t.accessProtocol,t.carryMode,t.parentId,t.result?.correct,t.result?.total,t.result?.valid,t.result?.brier,t.result?.confidenceN,t.result?.access,t.result?.eligible,t.inputTokens,t.outputTokens,t.seconds,t.prompt.length].map(csv).join(','));
    save([head.join(','),...lines].join('\n'),'Iris_transfer_results.csv','text/csv;charset=utf-8');
  };
  get('irProtocol').onclick=()=>save('IRIS TRANSFER PILOT '+T.version+'\nFrozen baseline SHA-256: '+T.baseline+'\n\nPrimary outcome: paired D-A accuracy across independent fresh sessions, matched on exact model/settings, seed and replication. Pre-register seed list and sample count. Use all six arms in randomized deterministic order, retain failed trials. No browsing or tools. For E, attach the frozen original only. Record access, confidence and reported actual token/time measurements. Never send operator records or grading code. Report exclusions and descriptive paired effects; no universal or causal conclusion from this pilot.\n\n'+T.conditions.map(c=>c.join(' | ')).join('\n'),'Iris_transfer_protocol.txt');
  get('irImport').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{if(transferTrials.length)throw Error('Current tab already contains trials. Export first, then open a new tab to import.');
      if(f.size>25000000)throw Error('Ledger exceeds 25 MB.');
      const raw=await f.text(),next=T.fromLedger(raw,catalog);
      transferTrials=next;transferActive=next.length?0:-1;updateTrials();selectTrial();assignment(false);status('Imported '+next.length+' trials; scores recomputed from responses.');
    }catch(err){status(err.message,true)}finally{e.target.value=''}
  };
  assignment(false);updateTrials();selectTrial();
}
