const {Observatory:O,EngineKit}=require('./node.cjs'),assert=require('node:assert/strict')
const run=Function('EngineKit',require('fs').readFileSync('relaxation.js','utf8')+';return relaxation')(EngineKit)
const s={...O.settings(),seed:214,N:3600,force:.01,width:.38,center:[-.01,0,0],feedback:false}
const x=O.system(s)
for(let i=0;i<46005;i++)x.advance(x.limit(),true)
const e=run(x,{wind:0,rest:15,again:15,radius:.03,dark:false})
while(x.row.step<e.end){
 x.advance(x.limit(),x.row.step>=e.restart);e.sample()
}
assert(e.rows.length===151)
console.log(JSON.stringify({settings:s,groups:e.groups,rows:e.rows,recovery:e.recovery}))
