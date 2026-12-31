const {Observatory:O,EngineKit}=require('./node.cjs'),assert=require('node:assert/strict')
const run=Function('EngineKit',require('fs').readFileSync('relaxation.js','utf8')+';return relaxation')(EngineKit)
const cfg={radius:.03,wind:0,rest:1,again:1,dark:false}
const x={s:{N:7,side:1,seed:1},a:new Float64Array(84),row:{t:0,step:0}}
function put(t,X){
 X.forEach((v,i)=>x.a.set([v,0,0,.01,0,0,1],12*i))
 x.row={t,step:Math.round(90*t)}
}
const initial=[.49,-.49,-.47,.01,.02,.03,.04]
put(0,initial);const z=run(x,cfg)
assert.equal(z.rows[0].largest,4);assert.equal(z.rows[0].clusters,2);assert.equal(z.rows[0].retained,100)
put(.2,[.49,-.49,-.47,.01,.11,.21,.31]);z.sample()
assert.equal(z.groups.find(g=>g.size===4).half,.2)
put(1,[-.4,-.3,-.2,0,.1,.2,.3]);z.sample()
assert.equal(z.rows.at(-1).retained,0);assert.equal(z.rows.at(-1).separated,1)
put(1.2,initial);z.sample()
assert.equal(z.recovery,'0.2 time units');assert.equal(z.rows.at(-1).retained,100)
for(const seed of [214,1,682])for(const half of [true,false]){
 const s={...O.settings(),N:500,seed,half,force:.01,width:.38,center:[-.01,0,0]},y=O.system(s),control=O.system({...s})
 const e=run(y,{...cfg,wind:3,rest:3,again:3})
 while(y.row.step<e.end){
  const drive=y.row.step<e.release||y.row.step>=e.restart
  y.advance(y.limit(),drive);control.advance(control.limit(),drive);e.sample()
  assert.equal(y.row.bins.reduce((a,b)=>a+b),500)
 }
 assert.deepEqual(y.a,control.a);assert.equal(e.rows.length,46)
 assert(e.rows.every(r=>r.grouped>=0&&r.grouped<=100&&Object.values(r).every(v=>typeof v!=='number'||Number.isFinite(v))))
 console.log(JSON.stringify({seed,half,recovery:e.recovery,groups:e.groups,rows:e.rows}))
}
