const fs=require('fs'),vm=require('vm'),read=f=>fs.readFileSync(f,'utf8')
const html=read('../rev/Michael_Iris_04_7.html')
const scripts=Array.from(html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g),m=>m[2])
const core6=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('iris.wasm'))).exports
core6.__wasm_call_ctors?.()
let src=scripts[2]+'\n'+scripts[12].slice(scripts[12].indexOf('const PM='),scripts[12].indexOf('function fluxBox'))+'\n'+read('physics.js')+';({Observatory,EngineKit,PM})'
module.exports=Function("core6",src.split(";({Observatory,EngineKit,PM})")[0]+";return {Observatory,EngineKit,PM,irisPIC}")(core6)
