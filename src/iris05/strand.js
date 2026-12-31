// Fixed identities. Distances use the nearest periodic image. Shape uses continuous paths.
function strandTrack(sys,id,count){
 const {a,s}=sys,L=s.side,N=s.N,k=Math.min(3,N-1),wrap=x=>x-L*Math.round(x/L)
 function distance(i,j){let r=0;for(let d=0;d<3;d++)r+=wrap(a[12*i+d]-a[12*j+d])**2;return r}
 const ids=Array.from({length:N},(_,i)=>i).sort((i,j)=>distance(i,id)-distance(j,id)||Number(j===id)-Number(i===id)).slice(0,count)
 const n=ids.length,rows=[],pos=ids.map(i=>[0,1,2].map(d=>a[id*12+d]+wrap(a[i*12+d]-a[id*12+d])))
 const start=sys.row.step,t0=sys.row.t,stride=s.half?18:9
 let original,half=null,base
 function update(force=false){
  const {step,t}=sys.row
  for(let u=0;u<n;u++)for(let d=0;d<3;d++)pos[u][d]+=wrap(a[12*ids[u]+d]-pos[u][d])
  if(!force&&(step-start)%stride||rows.at(-1)?.step===step)return
  const mean=[0,0,0],v=[0,0,0],M=Array(9).fill(0),spin=[0,0,0],near=[]
  let hits=0,local=0,ke=0,weight=0,swirl=[0,0,0],flow=[0,0,0]
  for(let u=0;u<n;u++){
   const i=ids[u],ds=[Infinity,Infinity,Infinity],nb=[-1,-1,-1]
   for(let d=0;d<3;d++){mean[d]+=pos[u][d]/n;v[d]+=a[i*12+3+d]/n;ke+=a[i*12+3+d]**2/(2*n)}
   for(let j=0;j<N;j++){
    let r=distance(i,j)
    if(!u){
     if(r<.05**2)local++
     const g=Math.exp(-r/(2*.05**2))
     if(g>1e-12){
      weight+=g
      for(let d=0;d<3;d++){
       const b=(d+1)%3,c=(d+2)%3
       flow[d]+=g*a[j*12+3+d]
       swirl[d]+=g*(wrap(a[j*12+b]-a[i*12+b])*a[j*12+3+c]-wrap(a[j*12+c]-a[i*12+c])*a[j*12+3+b])
      }
     }
    }
    if(i===j||r>=ds[2])continue
    let m=2;while(m&&r<ds[m-1]){ds[m]=ds[m-1];nb[m]=nb[m-1];m--}ds[m]=r;nb[m]=j
   }
   near.push(nb);for(let j=0;j<k;j++)if(!original||original[u].includes(nb[j]))hits++
  }
  original??=near;base??=ke
  let helicity=0
  for(let d=0;d<3;d++){
   const b=(d+1)%3,c=(d+2)%3
   helicity+=flow[d]*swirl[d]/(weight**2*.05**2)
   for(let u=0;u<n;u++){
    const r=pos[u],j=12*ids[u]+3
    spin[d]+=((r[b]-mean[b])*(a[j+c]-v[c])-(r[c]-mean[c])*(a[j+b]-v[b]))/n
    for(let h=0;h<3;h++)M[3*d+h]+=(r[d]-mean[d])*(r[h]-mean[h])/n
   }
  }
  // Jacobi diagonalization of the spatial covariance.
  for(let sweep=0;sweep<8;sweep++)for(const [p,q] of [[0,1],[0,2],[1,2]]){
   const angle=.5*Math.atan2(2*M[3*p+q],M[4*p]-M[4*q]),c=Math.cos(angle),h=Math.sin(angle)
   function rot(i,j){const x=M[i];M[i]=c*x+h*M[j];M[j]=c*M[j]-h*x}
   for(let d=0;d<3;d++)rot(3*p+d,3*q+d)
   for(let d=0;d<3;d++)rot(3*d+p,3*d+q)
  }
  const [x,y,z]=[M[0],M[4],M[8]].map(x=>Math.max(0,x)).sort((a,b)=>b-a)
  const retained=100*hits/(n*k)
  if(half===null&&retained<=50)half=t-t0
  rows.push({step,t,elapsed:t-t0,retained,chance:100*k/(N-1),local,density:local/(4*Math.PI*.05**3/3),width:Math.sqrt(y+z),lengthRMS:Math.sqrt(x),linearity:x?1-y/x:0,spin:Math.hypot(...spin),helicity,deltaKE:ke-base,halfTime:half??''})
  if(rows.length>12000)rows.shift()
 }
 update(true)
 return {ids,rows,update,id,start}
}
