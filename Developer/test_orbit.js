/* Exercise the actual shared controller in the assembled HTML; no browser is mocked as a real rendering test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'Michael_Iris_04_3.html','utf8');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(m=>m[2]);
const block=scripts.find(s=>s.includes('const PM={'));
assert(block,'shared camera controller is missing');
const context=vm.createContext({console});
const start=block.indexOf('const PM={'),end=block.indexOf('function fluxBox',start);
vm.runInContext(block.slice(start,end),context);
const PM=vm.runInContext('PM',context);
const points=[],captured=[],canvas={style:{},focus(){},setPointerCapture(id){captured.push(id)}};
PM.bindOrbit(canvas,(x,y)=>points.push([x,y]));
assert.equal(canvas.style.touchAction,'none');
const e=(id,x,y,extras={})=>({pointerId:id,clientX:x,clientY:y,isPrimary:true,button:0,buttons:1,pointerType:'mouse',preventDefault(){},...extras});
canvas.onpointerdown(e(1,10,20,{button:2}));
canvas.onpointermove(e(1,20,40));assert.equal(points.length,0);
canvas.onpointerdown(e(1,10,20));assert.deepEqual(captured,[1]);
canvas.onpointerdown(e(2,100,100,{pointerType:'touch',isPrimary:false}));
canvas.onpointermove(e(2,110,110,{pointerType:'touch'}));assert.equal(points.length,0);
canvas.onpointermove(e(1,30,40));assert.equal(points.length,1);
assert(Math.abs(points[0][0]-.18)<1e-12);assert(Math.abs(points[0][1]-.18)<1e-12);
canvas.onpointercancel(e(2,0,0));canvas.onpointermove(e(1,35,45));assert.equal(points.length,2);
canvas.onlostpointercapture(e(1,35,45));canvas.onpointermove(e(1,40,50));assert.equal(points.length,2);
canvas.onpointerdown(e(3,10,10,{pointerType:'touch'}));canvas.onpointermove(e(3,20,15,{pointerType:'touch'}));assert.equal(points.length,3);
canvas.onpointerup(e(3,20,15,{pointerType:'touch'}));canvas.onpointermove(e(3,30,25,{pointerType:'touch'}));assert.equal(points.length,3);
canvas.onpointerdown(e(4,0,0));canvas.onpointermove(e(4,10,10,{buttons:0}));assert.equal(points.length,3);
canvas.onpointermove(e(4,20,20));assert.equal(points.length,3);
// The actual PM.frame camera and keyboard handlers clamp elevation and update the view.
let expanded=0,draws=0;PM.expandOrbit=()=>expanded++;
const cam=PM.frame(canvas,()=>draws++);
assert.equal(expanded,1);
canvas.onkeydown({key:'ArrowRight',preventDefault(){}});assert.equal(draws,1);
assert(Math.abs(cam.yaw+.4)<1e-12);
canvas.onpointerdown(e(5,0,0));canvas.onpointermove(e(5,100,400));
assert.equal(draws,2);assert.equal(cam.tilt,1.48);
assert(html.includes('PM.bindOrbit(canvas,rotate)')); // volume lab uses the same handler
console.log(JSON.stringify({orbitInput:'pass',pointerIsolation:'pass',pointerCancellation:'pass',keyboardAndClamp:'pass',actualBrowser:'pending'}));
