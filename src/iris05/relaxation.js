// Periodic friends-of-friends components. One closest directed link per member frozen at release.
function relaxation(sys,cfg){
 const {a,s}=sys,N=s.N,L=s.side,r=cfg.radius,R=r*r,m=Math.floor(L/r),cells=new Map()
 const wrap=d=>d-L*Math.round(d/L)
 function d2(i,j){const k=i*12,h=j*12;return wrap(a[k]-a[h])**2+wrap(a[k+1]-a[h+1])**2+wrap(a[k+2]-a[h+2])**2}
 const key=(x,y,z)=>(x+m)%m+m*((y+m)%m+m*((z+m)%m))
 function components(){
  cells.clear()
  const parent=Int32Array.from({length:N},(_,i)=>i),size=new Int32Array(N).fill(1),near=new Int32Array(N).fill(-1),best=new Float64Array(N).fill(Infinity)
  function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
  for(let i=0;i<N;i++){
   const x=Math.floor((a[12*i]/L+.5)*m),y=Math.floor((a[12*i+1]/L+.5)*m),z=Math.floor((a[12*i+2]/L+.5)*m)
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){
    const list=cells.get(key(x+dx,y+dy,z+dz));if(!list)continue
    for(const j of list){
     const d=d2(i,j);if(d>R)continue
     if(d<best[i]){near[i]=j;best[i]=d}
     if(d<best[j]){near[j]=i;best[j]=d}
     let u=root(i),v=root(j)
     if(u!==v){if(size[u]<size[v])[u,v]=[v,u];parent[v]=u;size[u]+=size[v]}
    }
   }
   const k=key(x,y,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i)
  }
  let largest=0,grouped=0,clusters=0
  for(let i=0;i<N;i++){parent[i]=root(i);if(i===parent[i]&&size[i]>=3){largest=Math.max(largest,size[i]);grouped+=size[i];clusters++}}
  return {parent,size,near,largest,grouped,clusters}
 }
 const rows=[],groups=[],start=sys.row.step,hz=s.half?180:90,release=start+cfg.wind*hz,restart=release+cfg.rest*hz,end=restart+cfg.again*hz
 let links=[],reference=0,dropped=false,returnTime=null
 function freeze(c){
  reference=c.largest
  const map=new Map(),perm=Array.from({length:N},(_,i)=>i),rnd=EngineKit.mulberry32((s.seed^release^0x137a)>>>0)
  for(const sign of [-1,1]){
   const ids=perm.filter(i=>Math.sign(a[12*i+6])===sign)
   for(let l=ids.length-1;l>0;l--){const j=Math.floor(rnd()*(l+1));[perm[ids[l]],perm[ids[j]]]=[perm[ids[j]],perm[ids[l]]]}
  }
  for(let i=0;i<N;i++){
   const p=c.parent[i];if(c.size[p]<3)continue
   if(!map.has(p)){const g={id:p+1,size:c.size[p],half:null,kept:0};map.set(p,g);groups.push(g)}
   links.push([i,c.near[i],perm[i],perm[c.near[i]],map.get(p)])
  }
 }
 function sample(){
  const step=sys.row.step
  if((step-start)%(hz/5)||rows.at(-1)?.step===step)return
  const c=components(),phase=step<release?'wind':step<restart?'release':'restart'
  if(step===release)freeze(c)
  const row={step,t:sys.row.t,phase,elapsed:(step-start)/hz,largest:c.largest,clusters:c.clusters,grouped:100*c.grouped/N,retained:null,shuffled:null,alignment:null,randomAlignment:null,separated:null,links:links.length}
  if(links.length){
   let kept=0,nullHits=0,align=0,control=0,separate=0,n=0,nc=0,ns=0
   for(const g of groups)g.kept=0
   function cosine(i,j){
    const k=i*12+3,l=j*12+3,w=Math.hypot(a[k],a[k+1],a[k+2])*Math.hypot(a[l],a[l+1],a[l+2])
    return w?(a[k]*a[l]+a[k+1]*a[l+1]+a[k+2]*a[l+2])/w:null
   }
   for(const [i,j,u,v,g] of links){
    const close=d2(i,j)<=R
    if(close){kept++;g.kept++}
    if(d2(u,v)<=R)nullHits++
    const x=cosine(i,j),y=cosine(u,v)
    if(x!==null){align+=x;n++;if(!close){separate+=x;ns++}}
    if(y!==null){control+=y;nc++}
   }
   for(const g of groups)if(step<=restart&&g.half===null&&2*g.kept<=g.size)g.half=(step-release)/hz
   row.retained=100*kept/links.length;row.shuffled=100*nullHits/links.length
   if(n)row.alignment=align/n
   if(nc)row.randomAlignment=control/nc
   if(ns)row.separated=separate/ns
   if(step<=restart)dropped=c.largest<.9*reference
   if(step>restart&&dropped&&returnTime===null&&c.largest>=.9*reference)returnTime=(step-restart)/hz
  }
  rows.push(row)
 }
 sample()
 return {cfg,rows,groups,start,release,restart,end,sample,get recovery(){return !reference?'No release group':!dropped?'No qualifying drop at restart':returnTime===null?'No return observed':returnTime.toFixed(1)+' time units'}}
}
