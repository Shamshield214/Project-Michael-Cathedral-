const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),zlib=require('zlib');
const html=fs.readFileSync(process.argv[2]||'../Michael_Iris_04_3.html','utf8');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(m=>({attrs:m[1],code:m[2]}));
let syntax=0;
for(const s of scripts)if(!s.attrs.includes('application/json')){new vm.Script(s.code);syntax++}
const archive=JSON.parse(zlib.gunzipSync(Buffer.from(html.match(/const catalogBytes="([^"]+)"/)[1],'base64')));
const catalog={docs:archive[0],body:archive[1]};
const ctx=vm.createContext({console,atob,TextEncoder,TextDecoder,crypto:require('crypto').webcrypto});
const run=s=>vm.runInContext(s,ctx);
for(let i of [2,11,12,13,14]){try{run(scripts[i].code)}catch(e){console.error('script',i,e.message);throw e}}
run(scripts[16].code.split('// Keep source')[0]);
run(scripts[17].code.slice(scripts[17].code.indexOf('const default5='),scripts[17].code.indexOf('function soundDeck5()')));
const checks=run('pmChecks()');
assert(checks.every(c=>c.pass),JSON.stringify(checks.filter(c=>!c.pass)));
const pts=JSON.parse(fs.readFileSync(require('path').join(__dirname,'reference_points.json'),'utf8'));
ctx.pts=pts;
const errors=run('pts.map(([i,x,y,e])=>Math.abs(studyModels[i].fn(x,y)-e)/Math.max(1,Math.abs(e)))');
assert(Math.max(...errors)<1e-10);
const grid=run('studyModels.filter(Boolean).map(m=>[+m.X[1],+m.X[4],+m.X[2]].flatMap(x=>[+m.Y[1],+m.Y[4],+m.Y[2]].map(y=>m.fn(x,y))))');
assert.equal(grid.length,106);assert(grid.flat().every(Number.isFinite));

run(scripts[17].code.slice(scripts[17].code.indexOf('/* Iris transfer experiment'),scripts[17].code.indexOf('/* Integrated Cathedral route')));
const T=run('IrisTransfer');
function trial(seed,rep,condition,model='TEST FIXTURE',mode='none',parent=null,correct=true,access='read'){
 const p=T.packet(catalog,seed,rep,condition,parent?T.carryForward(parent,mode):'');
 let answers=Object.fromEntries(T.tasks(seed).map(v=>[v.id,{answer:correct?v.answer:null,confidence:correct?1:0,evidence:'Fixture'}]));
 let raw=JSON.stringify({trial_id:p.id,answers,attachment_access:condition==='E'?access:'not_applicable'});
 return {id:p.id,seed,rep,condition,model,created:'2026-12-29T00:00:00.000Z',carryMode:mode,parentId:parent?parent.id+'|'+parent.model:'',accessProtocol:'fresh',prompt:p.text,raw,result:T.score(seed,p.id,raw,condition),inputTokens:100,outputTokens:40,seconds:1};
}
let tested=0;
for(let seed=0;seed<200;seed++){
 let order=T.order(seed,1);assert.equal(new Set(order).size,6);
 for(let arm of order){
  const t=trial(seed,1,arm);
  assert.equal(t.result.correct,8);assert.equal(t.result.brier,0);assert(t.result.eligible);
  assert.equal(T.packet(catalog,seed,1,arm).text,t.prompt);
  tested++;
 }
}
let a=trial(214,1,'A','Fixture','none',null,false),d=trial(214,1,'D','Fixture');
assert.equal(T.paired([a,d]).mean,1);
assert.equal(T.paired([a,d,d]).n,0);
assert.equal(T.summary([trial(214,1,'E','Fixture','none',null,true,'partial')]).find(x=>x.id==='E').excluded,1);
let prior=trial(218,2,'D','Fixture','verified',d);
let finding=trial(218,3,'D','Fixture','findings',d);
let ledger={version:T.version,baseline:T.baseline,trials:[a,d,prior,finding]};
let imported=T.fromLedger(JSON.stringify(ledger),catalog);
assert.equal(imported.length,4);assert.equal(imported[2].result.correct,8);
assert.throws(()=>T.fromLedger(JSON.stringify({...ledger,trials:[a,a]}),catalog));
assert.throws(()=>T.fromLedger(JSON.stringify({...ledger,trials:[{...a,prompt:'altered'}]}),catalog));
assert.throws(()=>T.score(214,a.id,'{}','A'));
assert.throws(()=>T.score(214,a.id,JSON.stringify({trial_id:'not this one',answers:{}}),'A'));
assert.equal(T.score(214,a.id,'```json\n'+a.raw+'\n```','A').correct,0);
assert.equal(T.score(214,a.id,JSON.stringify({trial_id:a.id,answers:{T1:{answer:'1',confidence:9}}}),'A').valid,0);
let bad=JSON.stringify({trial_id:a.id,attachment_access:'not_applicable',answers:{},unusable_response:'\u0000'.repeat(100000)});
assert.equal(T.fromLedger(JSON.stringify({...ledger,trials:[{...a,raw:bad}]}),catalog)[0].result.correct,0);
console.log(JSON.stringify({scriptSyntax:syntax,numerical:checks,studyLabs:{points:pts.length,maxScaledError:Math.max(...errors),minDefaultMaxGrid:grid.flat().length},transfer:{perfectFixturePackets:tested,actualParticipantRuns:0,negativeTests:'passed',paired:'passed',ledgerRoundTrip:'passed'}},null,2));
