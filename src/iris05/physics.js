// Periodic electrostatic particle mesh: CIC deposit, discrete Poisson FFT,
// force = derivative of the same interpolated potential. Normalized units.
function irisPIC(n,gain,mag=0,waves=false){
 const L=n**3,rho=new Float64Array(L),phi=new Float64Array(L),f=new Float64Array(2*L),idx=new Int32Array(8),w=new Float64Array(8),dx=new Float64Array(8),dy=new Float64Array(8),dz=new Float64Array(8);
 const J=Array.from({length:3},()=>new Float64Array(L)), B=J.map(()=>new Float64Array(L)), A=J.map(()=>new Float64Array(2*L));
 const mod=i=>(i%n+n)%n,lap=Array.from({length:n},(_,i)=>4*n*n*Math.sin(Math.PI*i/n)**2);
 function stencil(x,y,z){let X=(x+.5)*n,Y=(y+.5)*n,Z=(z+.5)*n,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);X-=i;Y-=j;Z-=k;
 for(let h=0;h<8;h++){let a=h&1,b=h&2,c=h&4,u=a?X:1-X,v=b?Y:1-Y,t=c?Z:1-Z;idx[h]=mod(i+!!a)+n*(mod(j+!!b)+n*mod(k+!!c));w[h]=u*v*t;dx[h]=(a?1:-1)*n*v*t;dy[h]=(b?1:-1)*n*u*t;dz[h]=(c?1:-1)*n*u*v;}}
 function fft(inv){for(let i=0;i<n;i++)for(let j=0;j<n;j++)PM.fft(f,n,n*i+n*n*j,1,inv);for(let i=0;i<n;i++)for(let j=0;j<n;j++)PM.fft(f,n,i+n*n*j,n,inv);for(let i=0;i<n;i++)for(let j=0;j<n;j++)PM.fft(f,n,i+n*j,n*n,inv);}
 const edge=J.map(()=>new Float64Array(L)), previous=new Float64Array(L), oldPos=new Float64Array(0); let starts=null;
 function capture(a){starts??=new Float64Array(a.length/4);for(let i=0;i<a.length;i+=12)for(let d=0;d<3;d++)starts[i/4+d]=a[i+d];}
 // Axis-split CIC path flux, periodic faces. Each segment deposits the exact
 // change in nodal charge; symmetric axis ordering reduces splitting bias.
 function pathCurrent(a,dt){for(const v of edge)v.fill(0);if(!starts||!dt)return 0;
 for(let i=0;i<a.length;i+=12){let p=Array.from(starts.subarray(i/4,i/4+3)),delta=p.map((x,d)=>a[i+d]-x);delta=delta.map((x,d)=>x+Math.round(dt*a[i+3+d]-x));let q=a[i+6]*L/(a.length/12);
 for(const order of [[0,1,2],[2,1,0]]){let x=p.slice();for(const d of order){let u=(x[d]+.5)*n,end=u+delta[d]*n,sg=Math.sign(end-u),b=(d+1)%3,c=(d+2)%3,Y=(x[b]+.5)*n,Z=(x[c]+.5)*n,j=Math.floor(Y),k=Math.floor(Z);Y-=j;Z-=k;
 while(sg*(end-u)>1e-12){let cell=sg>0?Math.floor(u+1e-12):Math.ceil(u-1e-12)-1,v=sg>0?Math.min(end,cell+1):Math.max(end,cell),amount=.5*q*(v-u)/(n*dt);for(let h=0;h<4;h++){let pos=[0,0,0];pos[d]=mod(cell);pos[b]=mod(j+(h&1));pos[c]=mod(k+((h>>1)&1));edge[d][pos[0]+n*(pos[1]+n*pos[2])]+=amount*(h&1?Y:1-Y)*(h&2?Z:1-Z);}u=v;}x[d]+=delta[d];}}}
 let err=0;for(let i=0;i<L;i++){let x=i%n,y=Math.floor(i/n)%n,z=Math.floor(i/n/n),at=(x,y,z)=>mod(x)+n*(mod(y)+n*mod(z));let div=n*(edge[0][i]-edge[0][at(x-1,y,z)]+edge[1][i]-edge[1][at(x,y-1,z)]+edge[2][i]-edge[2][at(x,y,z-1)]);err=Math.max(err,Math.abs(rho[i]-previous[i]+dt*div));}return err;}
 const E=J.map(()=>new Float64Array(L)),plus=[],minus=[];
 for(const stride of [1,n,n*n]){
  const p=new Int32Array(L),m=new Int32Array(L);
  for(let i=0;i<L;i++){const k=Math.floor(i/stride)%n;p[i]=i+(k===n-1?1-n:1)*stride;m[p[i]]=i}
  plus.push(p);minus.push(m)
 }
 // E and path current live on edges, B on faces. Forward curl and its adjoint.
 function faraday(dt){
  for(let d=0;d<3;d++){
   const b=(d+1)%3,c=(d+2)%3,P=plus[b],Q=plus[c],u=E[c],v=E[b],out=B[d];
   for(let i=0;i<L;i++)out[i]-=dt*n*(u[P[i]]-u[i]-v[Q[i]]+v[i])
  }
 }
 function waveStep(dt,continuityError,netCharge){
  if(dt*n*Math.sqrt(3)>=1)throw Error('Reduce the Maxwell time step')
  if(!dt){
   for(let d=0;d<3;d++){B[d].fill(0);for(let i=0;i<L;i++)E[d][i]=n*(phi[i]-phi[plus[d][i]])}
  }else{
   faraday(dt/2)
   for(let d=0;d<3;d++){
    const b=(d+1)%3,c=(d+2)%3,P=minus[b],Q=minus[c],u=B[c],v=B[b],out=E[d],j=edge[d];
    for(let i=0;i<L;i++)out[i]+=dt*(n*(u[i]-u[P[i]]-v[i]+v[Q[i]])-gain*j[i])
   }
   faraday(dt/2)
  }
  let fieldEnergy=0,waveEnergy=0,gauss=0,divWaveB=0;
  for(let i=0;i<L;i++){
   let de=0,db=0;
   for(let d=0;d<3;d++){
    de+=E[d][i]-E[d][minus[d][i]];db+=B[d][plus[d][i]]-B[d][i];
    fieldEnergy+=E[d][i]**2;waveEnergy+=B[d][i]**2
   }
   gauss=Math.max(gauss,Math.abs(n*de-gain*rho[i]));divWaveB=Math.max(divWaveB,Math.abs(n*db))
  }
  const scale=gain?1/(2*gain*L):0;
  return {continuityError,netCharge,fieldEnergy:fieldEnergy*scale,waveEnergy:waveEnergy*scale,gauss,divWaveB}
 }
 function solve(a,dt=0){previous.set(rho);rho.fill(0);let N=a.length/12,Q=0;for(let i=0;i<a.length;i+=12){stencil(a[i],a[i+1],a[i+2]);let q=a[i+6];Q+=q/N;for(let h=0;h<8;h++)rho[idx[h]]+=q*w[h]*L/N;}
 for(let i=0;i<L;i++){rho[i]-=Q;f[2*i]=rho[i]/L;f[2*i+1]=0;}if(waves&&dt)return waveStep(dt,pathCurrent(a,dt),Q);fft(false);f[0]=f[1]=0;for(let i=1;i<L;i++){let k=gain/(lap[i%n]+lap[Math.floor(i/n)%n]+lap[Math.floor(i/n/n)]);f[2*i]*=k;f[2*i+1]*=k;}fft(true);let energy=0,err=0;for(let i=0;i<L;i++){phi[i]=f[2*i];energy+=.5*rho[i]*phi[i]/L;}for(let i=0;i<L;i++){let x=i%n,y=Math.floor(i/n)%n,z=Math.floor(i/n/n),p=(x,y,z)=>phi[mod(x)+n*(mod(y)+n*mod(z))];let r=n*n*(6*phi[i]-p(x+1,y,z)-p(x-1,y,z)-p(x,y+1,z)-p(x,y-1,z)-p(x,y,z+1)-p(x,y,z-1))-gain*rho[i];err=Math.max(err,Math.abs(r));}let magneticEnergy=0,divB=0;
 if(waves)return waveStep(0,0,Q);if(mag){for(const j of J)j.fill(0);for(let i=0;i<a.length;i+=12){stencil(a[i],a[i+1],a[i+2]);for(let h=0;h<8;h++)for(let d=0;d<3;d++)J[d][idx[h]]+=a[i+6]*a[i+3+d]*w[h]*L/N;}
 for(let d=0;d<3;d++){for(let i=0;i<L;i++){f[2*i]=J[d][i]/L;f[2*i+1]=0;}fft(false);A[d].set(f);}
 for(let i=0;i<L;i++){let x=n*Math.sin(2*Math.PI*(i%n)/n),y=n*Math.sin(2*Math.PI*(Math.floor(i/n)%n)/n),z=n*Math.sin(2*Math.PI*Math.floor(i/n/n)/n),q=lap[i%n]+lap[Math.floor(i/n)%n]+lap[Math.floor(i/n/n)];let k=q?mag/q:0;let u=A.map(a=>[a[2*i],a[2*i+1]]);for(let h=0;h<2;h++){let j=2*i+h,o=1-h,sg=h?1:-1;A[0][j]=sg*k*(y*u[2][o]-z*u[1][o]);A[1][j]=sg*k*(z*u[0][o]-x*u[2][o]);A[2][j]=sg*k*(x*u[1][o]-y*u[0][o]);}}
 for(let d=0;d<3;d++){f.set(A[d]);fft(true);for(let i=0;i<L;i++){B[d][i]=f[2*i];magneticEnergy+=B[d][i]**2/(2*mag*L);}}
 for(let i=0;i<L;i++){let x=i%n,y=Math.floor(i/n)%n,z=Math.floor(i/n/n),at=(x,y,z)=>mod(x)+n*(mod(y)+n*mod(z));divB=Math.max(divB,Math.abs(n*.5*(B[0][at(x+1,y,z)]-B[0][at(x-1,y,z)]+B[1][at(x,y+1,z)]-B[1][at(x,y-1,z)]+B[2][at(x,y,z+1)]-B[2][at(x,y,z-1)])));}}
 const continuityError=pathCurrent(a,dt);return {continuityError,fieldEnergy:energy,poissonError:err,netCharge:Q,magneticEnergy,divSelfB:divB};}
 function kick(a,dt){for(let i=0;i<a.length;i+=12){stencil(a[i],a[i+1],a[i+2]);let x=0,y=0,z=0;for(let h=0;h<8;h++){let j=idx[h];if(waves){if(!(h&1))x-=dx[h]*E[0][j]/n;if(!(h&2))y-=dy[h]*E[1][j]/n;if(!(h&4))z-=dz[h]*E[2][j]/n;}else{x-=phi[j]*dx[h];y-=phi[j]*dy[h];z-=phi[j]*dz[h];}}let q=a[i+6];a[i+3]+=dt*q*x;a[i+4]+=dt*q*y;a[i+5]+=dt*q*z;a[i+7]=Math.hypot(x,y,z);}}
 function rotate(a,dt){if(!mag&&!waves)return;for(let i=0;i<a.length;i+=12){stencil(a[i],a[i+1],a[i+2]);let x=0,y=0,z=0;for(let h=0;h<8;h++){if(waves){x+=w[h]*B[0][idx[h&1]];y+=w[h]*B[1][idx[h&2]];z+=w[h]*B[2][idx[h&4]];continue}x+=w[h]*B[0][idx[h]];y+=w[h]*B[1][idx[h]];z+=w[h]*B[2][idx[h]];}let r=Math.hypot(x,y,z);if(!r)continue;let u=a[i+3],v=a[i+4],w0=a[i+5],angle=dt*a[i+6]*r,c=Math.cos(angle),h=Math.sin(angle)/r,k=(1-c)*(u*x+v*y+w0*z)/(r*r);a[i+3]=u*c+(v*z-w0*y)*h+k*x;a[i+4]=v*c+(w0*x-u*z)*h+k*y;a[i+5]=w0*c+(u*y-v*x)*h+k*z;}}
 return {solve,kick,rotate,capture,rho,phi,B,E};
}

// Project Michael • Iris observatory, normalized units, deterministic simulation.
const Observatory=(()=>{
const pi=Math.PI,tau=2*pi,{sqrt,exp,sin,cos,abs,min,max,floor}=Math,F=n=>new Float64Array(n),wrap=x=>x-floor(x+.5)
const init={side:1,mode:'orbit',feedback:false,magneticFeedback:0,waveFeedback:false,coupling:.25,freezeE:false,freezeB:false,seed:214,N:3600,grid:8,planar:false,e:.53,b:5.274,pressure:1,spin:0,gravity:.9,
 G:.025,B:.16,beta:-1.2,exchange:.65,fuel:.07,cond:.002,cool:0,port:0,
 force:.53,width:.18,axis:2,pitch:0,kind:'Stir',on:true,center:[0,0,0],compare:false,half:false}
const presets={orbit:{},gas:{N:2400,force:.8,width:.21},star:{N:512,on:false,force:.25,width:.14}}
function settings(mode='orbit'){return {...init,...presets[mode],mode,center:[0,0,0]}}
let addr=0,cap=0
function kernel(name,a,...p){
 const w=core6
 if(!w[name])throw Error('This 3D calculation needs WebAssembly. Allow WebAssembly in your browser or try the gas or 2D lab.')
 if(cap<a.byteLength){
  if(addr)w.blood_free(addr,cap)
  cap=a.byteLength;addr=w.blood_alloc(cap,16)>>>0
  if(!addr){cap=0;throw Error('Out of working memory. Try a smaller count.')}
 }
 const v=new Float64Array(w.memory.buffer,addr,a.length)
 v.set(a);const r=w[name](addr,a.length,...p);a.set(v);return r
}
// The stir is an external velocity target. Only the source and current velocity
// enter this term. All changes of kinetic energy are charged to external work.
function drive(a,i,x,y,z,s,dt,rate,classic=false){
 const d=s.center,rx=x-d[0],ry=y-d[1],rz=z-d[2],rr=rx*rx+ry*ry+rz*rz
 const w=exp(-rr/(s.width*s.width))
 let u,v,h
 if(s.kind==='Stir'){
  let k=9.2*s.force*w,t=s.pitch*s.width
  if(s.axis===2){u=-ry*k;v=rx*k;h=t*k}
  else if(s.axis===1){u=rz*k;v=t*k;h=-rx*k}
  else{u=t*k;v=-rz*k;h=ry*k}
 }else{
  let k=(s.kind==='Pull'?-1:1)*1.05*s.force*w/(sqrt(rr)+.014)
  u=rx*k;v=ry*k;h=rz*k
 }
 let speed=sqrt(u*u+v*v+h*h)
 if(classic&&speed<=.004)return 0
 let fade=-Math.expm1(-rate*dt)*min(1,speed/(.11*(classic?s.force:.53)+.001))
 let old=a[i]**2+a[i+1]**2+a[i+2]**2
 a[i]+=(u-a[i])*fade;a[i+1]+=(v-a[i+1])*fade;a[i+2]+=(h-a[i+2])*fade
 return .5*(a[i]**2+a[i+1]**2+a[i+2]**2-old)
}
function gas(s){
 const n=s.grid,L=n**3,U=Array.from({length:9},()=>F(L)),delta=U.map(()=>F(L)),flux=U.map(()=>F(L)),mf=U.slice(0,3).map(()=>F(L))
 const [r,mx,my,mz,ee,bx,by,bz,fuel]=U, vel=[F(L),F(L),F(L)],P=F(L),T=F(L),speed=F(L),level=F(L),curl=F(L)
 const next=[0,1,2].map(()=>new Int32Array(L)),prev=next.map(()=>new Int32Array(L)),coord=[F(L),F(L),F(L)]
 const fft=[F(2*L),F(2*L),F(2*L)],k=F(n),lap=F(n),rand=EngineKit.mulberry32(s.seed),p=Array.from({length:6},()=>tau*rand())
 let phi=F(L),other=F(L),mid=F(L),divB=0,hel=0,loss=0
 const meanLevel=b=>{let e=exp(-b),e2=e*e,e3=e*e2,e4=e*e3;return (e+2*e2+3*e3+4*e4)/(1+e+e2+e3+e4)}
 const initial=meanLevel(s.beta)
 for(let j=0;j<n;j++){k[j]=j===n/2?0:n*sin(tau*j/n);lap[j]=(2*n*sin(pi*j/n))**2}
 for(let i=0;i<L;i++){
  for(let d=0,h=1;d<3;d++,h*=n){let j=floor(i/h)%n;coord[d][i]=(j+.5)/n-.5;next[d][i]=i+h*(j===n-1?1-n:1);prev[d][i]=i-h*(j?1:1-n)}
  let x=tau*coord[0][i],y=tau*coord[1][i],z=tau*coord[2][i]
  let den=r[i]=1+.035*sin(x+p[0])*cos(y+p[1])+.025*sin(z+p[2])
  let temp=1+.04*cos(x+p[3])*sin(z+p[4])
  mx[i]=den*.08*sin(y+p[5]);my[i]=den*.08*sin(z+p[0]);mz[i]=den*.08*sin(x+p[1])
  bx[i]=.2*s.B*sin(y);by[i]=.2*s.B*sin(x);bz[i]=s.B
  ee[i]=1.5*den*temp+.5*((mx[i]**2+my[i]**2+mz[i]**2)/den+bx[i]**2+by[i]**2+bz[i]**2)
  fuel[i]=.8*den;level[i]=initial
 }
 function transform(f,inverse){
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   PM.fft(f,n,n*i+n*n*j,1,inverse)
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)PM.fft(f,n,i+n*n*j,n,inverse)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)PM.fft(f,n,i+n*j,n*n,inverse)
 }
 function forward(x,f){for(let i=0;i<L;i++){f[2*i]=x[i]/L;f[2*i+1]=0}transform(f,false)}
 function potential(dst){
  if(!s.G){dst.fill(0);return}
  let f=fft[0];forward(r,f)
  f[0]=f[1]=0
  for(let i=1;i<L;i++){
   let a=-4*pi*s.G/(lap[i%n]+lap[floor(i/n)%n]+lap[floor(i/n/n)])
   f[2*i]*=a;f[2*i+1]*=a
  }
  transform(f,true);for(let i=0;i<L;i++)dst[i]=f[2*i]
 }
 function project(){
  if(!s.B)return
  const [a,b,c]=fft
  forward(bx,a);forward(by,b);forward(bz,c)
  for(let i=0;i<L;i++){
   let x=k[i%n],y=k[floor(i/n)%n],z=k[floor(i/n/n)],q=x*x+y*y+z*z
   if(!q)continue
   for(let j=2*i;j<=2*i+1;j++){let f=(a[j]*x+b[j]*y+c[j]*z)/q;a[j]-=x*f;b[j]-=y*f;c[j]-=z*f}
  }
  for(let d=0;d<3;d++){let f=fft[d],v=U[d+5];transform(f,true);for(let i=0;i<L;i++){loss+=.5*(v[i]**2-f[2*i]**2)/L;v[i]=f[2*i]}}
 }
 function primitive(){
  let top=0
  for(let i=0;i<L;i++){
   let R=r[i],x=vel[0][i]=mx[i]/R,y=vel[1][i]=my[i]/R,z=vel[2][i]=mz[i]/R
   let b2=bx[i]**2+by[i]**2+bz[i]**2,t=T[i]=(ee[i]-.5*(R*(x*x+y*y+z*z)+b2))/(1.5*R)
   if(!(R>0&&t>0&&Number.isFinite(t)))throw Error('Gas left the positive pressure range. Reset with a weaker drive or a smaller step.')
   P[i]=R*t+.5*b2;speed[i]=sqrt(5*t/3+b2/R);top=max(top,abs(x)+abs(y)+abs(z)+3*speed[i])
  }
  return min(.24/(n*top),.12/(n*n*max(s.cond,1e-12)))/(s.half?2:1)
 }
 function deriv(a,d,i){return .5*n*(a[next[d][i]]-a[prev[d][i]])}
 function observe(){
  let E=0,ke=0,temperature=0,lv=0,co=0,div=0,H=0,meanCurl=0
  for(let i=0;i<L;i++){
   E+=ee[i]+.2*fuel[i]+.02*level[i]+.5*(r[i]-1)*phi[i];temperature+=T[i];lv+=level[i];co+=r[i]
   let x=deriv(vel[2],1,i)-deriv(vel[1],2,i),y=deriv(vel[0],2,i)-deriv(vel[2],0,i),z=deriv(vel[1],0,i)-deriv(vel[0],1,i)
   H+=x*vel[0][i]+y*vel[1][i]+z*vel[2][i];meanCurl+=curl[i]=sqrt(x*x+y*y+z*z)
   div+=(deriv(bx,0,i)+deriv(by,1,i)+deriv(bz,2,i))**2
   ke+=.5*(mx[i]**2+my[i]**2+mz[i]**2)/r[i]
  }
  hel=H/L;divB=sqrt(div/L)
  return {energy:E/L,ke:ke/L,mass:co/L,temp:temperature/L,level:lv/L,helicity:hel,vorticity:meanCurl/L,divB,projection:loss}
 }
 const tempV=F(3),idx=new Int32Array(8),weights=F(8)
 function sample(a,h){
  let x=(a[h]+.5)*n-.5,y=(a[h+1]+.5)*n-.5,z=(a[h+2]+.5)*n-.5
  let i=floor(x),j=floor(y),l=floor(z);x-=i;y-=j;z-=l
  let b=(i+n)%n+n*((j+n)%n+n*((l+n)%n))
  for(let t=0;t<8;t++){
   let c=t&1?next[0][b]:b;if(t&2)c=next[1][c];if(t&4)c=next[2][c];idx[t]=c
   weights[t]=(t&1?x:1-x)*(t&2?y:1-y)*(t&4?z:1-z)
  }
  let u=0,v=0,w=0,d=0,th=0,om=0,B=0,q=0
  for(let t=0;t<8;t++){let c=idx[t],f=weights[t];u+=vel[0][c]*f;v+=vel[1][c]*f;w+=vel[2][c]*f;d+=r[c]*f;th+=T[c]*f;om+=curl[c]*f;B+=sqrt(bx[c]**2+by[c]**2+bz[c]**2)*f;q+=level[c]*f}
  a[h+3]=u;a[h+4]=v;a[h+5]=w;a[h+7]=d;a[h+8]=th;a[h+9]=om;a[h+10]=q;a[h+11]=B
 }
 function advance(dt,apply){
  let external=0
  for(let v of delta)v.fill(0)
  for(let d=0;d<3;d++){
   for(let i=0;i<L;i++){
    let v=vel[d][i],b=U[5+d][i]
    flux[0][i]=U[1+d][i]
    for(let h=0;h<3;h++){
     flux[1+h][i]=U[1+h][i]*v-U[5+h][i]*b+(h===d?P[i]:0)
     flux[5+h][i]=U[5+h][i]*v-vel[h][i]*b
    }
    flux[4][i]=(ee[i]+P[i])*v-b*(vel[0][i]*bx[i]+vel[1][i]*by[i]+vel[2][i]*bz[i]);flux[8][i]=fuel[i]*v
   }
   for(let i=0;i<L;i++){
    let j=next[d][i],alpha=max(abs(vel[d][i])+speed[i],abs(vel[d][j])+speed[j])
    for(let h=0;h<9;h++){
     let f=.5*(flux[h][i]+flux[h][j]-alpha*(U[h][j]-U[h][i]))
     if(h===4)f-=s.cond*n*(T[j]-T[i])
     if(!h)mf[d][i]=f
     delta[h][i]-=dt*n*f;delta[h][j]+=dt*n*f
    }
   }
  }
  for(let h=0;h<9;h++)for(let i=0;i<L;i++)U[h][i]+=delta[h][i]
  if(s.G){
   potential(other)
   for(let i=0;i<L;i++)mid[i]=.5*(phi[i]+other[i])
   for(let i=0;i<L;i++)for(let d=0;d<3;d++){
    let j=next[d][i],w=-.5*dt*n*mf[d][i]*(mid[j]-mid[i]);ee[i]+=w;ee[j]+=w
    U[1+d][i]-=dt*(r[i]-.5*delta[0][i])*deriv(mid,d,i)
   }
   let tmp=phi;phi=other;other=tmp
  }
  project();primitive()
  for(let i=0;i<L;i++){
   let R=r[i],burn=fuel[i]*-Math.expm1(-s.fuel*dt*T[i]/(1+T[i]))
   fuel[i]-=burn;ee[i]+=.2*burn
   let t=T[i]+.2*burn/(1.5*R),dl=-Math.expm1(-s.exchange*dt)*(meanLevel(1/t)-level[i])
   level[i]+=dl;ee[i]-=.02*dl;t-=.02*dl/(1.5*R)
   let cool=dt*s.cool*R*t**4;ee[i]-=cool;external-=cool
   const x=coord[0][i],y=coord[1][i],z=coord[2][i]
   if(s.port){
    let w=-Math.expm1(-dt*s.port*exp(-((x+.22)**2+y*y+z*z)/.018))
    let de=w*(1.5*R-(ee[i]-.5*(bx[i]**2+by[i]**2+bz[i]**2))),df=w*(.8*R-fuel[i])
    ee[i]+=de;fuel[i]+=df;external+=de+.2*df;mx[i]*=1-w;my[i]*=1-w;mz[i]*=1-w
   }
   if(apply){
    tempV[0]=mx[i]/R;tempV[1]=my[i]/R;tempV[2]=mz[i]/R
    let add=R*drive(tempV,0,x,y,z,s,dt,16);external+=add;ee[i]+=add
    mx[i]=R*tempV[0];my[i]=R*tempV[1];mz[i]=R*tempV[2]
   }
  }
  return external/L
 }
 potential(phi);primitive()
 return {U,level,coord,primitive,observe,sample,advance}
}

// Unit-grid variables x'=x/L, t'=t/L, E'=LE, B'=LB, gain'=gain/L.
// Keep total charge and mass fixed. Velocities and integrated energies are unchanged.
function scaledPIC(s,L){
 const mesh=irisPIC(s.grid,s.coupling/L,s.magneticFeedback/L,s.waveFeedback)
 if(L===1)return mesh
 const b=F(12*s.N)
 function local(a){b.set(a);for(let i=0;i<b.length;i+=12)for(let j=i;j<i+3;j++)b[j]/=L;return b}
 function transfer(a,dt,method){
  mesh[method](local(a),dt/L)
  for(let i=0;i<b.length;i+=12){for(let j=i+3;j<i+6;j++)a[j]=b[j];if(method==='kick')a[i+7]=b[i+7]/L}
 }
 return {solve:(a,dt=0)=>mesh.solve(local(a),dt/L),capture:a=>mesh.capture(local(a)),kick:(a,dt)=>transfer(a,dt,'kick'),rotate:(a,dt)=>transfer(a,dt,'rotate')}
}
function system(s,custom=null){
 const side=s.mode==='orbit'&&!s.planar?s.side||1:1,period=x=>x-side*floor(x/side+.5)

 const N=s.N,a=F(N*12),rnd=EngineKit.mulberry32(s.seed),star=s.mode==='star',fluid=s.mode==='gas'?gas(s):null
 const R=.24,m=star?4*R**3/pi/N:1/N,h=.04*(1024/N)**(1/3),K=2*.9*R*R/pi*s.pressure
 let t=0,step=0,Ug=0,work=0,metrics={},base=0,up=0,down=0,pm={},pic=s.mode==='orbit'&&s.feedback&&!s.planar?scaledPIC(s,side):null
 function pairs(){Ug=kernel('stellar_pairs',a,m,s.gravity,K,h)}
 function orbital(dt){if(!s.freezeE&&!s.freezeB){kernel('orbit_push',a,dt,t,s.e,s.b,s.planar?0:1);return}let te=s.freezeE?0:t*.18,tb=s.freezeB?0:t*.18,d=s.planar?0:1;for(let i=0;i<a.length;i+=12){let q=a[i+6],x=(a[i]+.5)*1.15*pi,y=(a[i+1]+.5)*1.15*pi,z=a[i+2]*1.15*pi,b=.9*sin(x+tb)*cos(y)+.55*cos(2*x)*sin(y-tb*.6)+.4,bx=d*.24*sin(z+y+tb),by=d*.24*cos(z-x-tb),B=Math.hypot(b,bx,by),e=-.12*dt*s.e*(d?q:1),ex=e*cos(x)*sin(y+te*.35),ey=e*sin(x)*cos(y+te*.35),ez=d*e*.42*sin(z+te-x),u=a[i+3]+ex,v=a[i+4]+ey,w=a[i+5]+ez,c=cos(dt*q*s.b*B),h=B?sin(dt*q*s.b*B)/B:0,k=B?(1-c)*(u*bx+v*by+w*b)/(B*B):0;a[i+3]=u*c+(v*b-w*by)*h+k*bx+ex;a[i+4]=v*c+(w*bx-u*b)*h+k*by+ey;a[i+5]=w*c+(u*by-v*bx)*h+k*b+ez;a[i+11]=B*s.b;}}
 for(let i=0;i<N;i++){
  let j=i*12
  if(custom){a.set(custom[i],j);continue}
  if(star){
   if(i>=N/2){for(let l=0;l<6;l++)a[j+l]=-a[j-6*N+l];continue}
   let f=(i+rnd())*2/N*pi,lo=0,hi=pi
   for(let k=0;k<30;k++){let x=(lo+hi)/2;if(sin(x)-x*cos(x)<f)lo=x;else hi=x}
   let r=R*(lo+hi)/(2*pi),u=2*rnd()-1,phi=rnd()*tau,c=r*sqrt(1-u*u)
   a[j]=c*cos(phi);a[j+1]=c*sin(phi);a[j+2]=r*u;a[j+3]=-a[j+1]*s.spin;a[j+4]=a[j]*s.spin
  }else{
   if(!fluid&&!s.planar){
    const bell=()=>{let x=0;for(let h=0;h<5;h++)x+=rnd()-.5;return x}
    a[j]=wrap(.31*bell());a[j+1]=wrap(.31*bell());a[j+2]=wrap(.075*bell())
   }else{a[j]=rnd()-.5;a[j+1]=rnd()-.5;a[j+2]=s.planar?0:rnd()-.5}
   a[j+6]=rnd()<.72?1:-1
   let v=.056*.53*(.35+rnd()),angle=rnd()*tau
   a[j+3]=v*cos(angle);a[j+4]=v*sin(angle);a[j+5]=s.planar?0:(rnd()-.5)*.03
  }
 }
 if(star)pairs();else if(!fluid)orbital(0);if(pic){pm=pic.solve(a);pic.kick(a,0)}
 function measure(){
  let positive=0,negative=0,rr=0,ke=0,internal=0,inside=0,flux=0,L=0,peak=0,sum=0
  const [u,v,w]=s.center,r=s.width,r2=r*r,bins=new Array(32*side).fill(0)
  if(fluid)metrics=fluid.observe()
  for(let j=0;j<a.length;j+=12){
   if(fluid)fluid.sample(a,j)
   let x=a[j]-u,y=a[j+1]-v,z=a[j+2]-w,b=a[j+3],c=a[j+4],d=a[j+5],q=x*x+y*y+z*z,k=b*b+c*c+d*d
   let l=s.axis===2?x*c-y*b:s.axis===1?z*b-x*d:y*d-z*c
   if(!fluid&&!star&&Math.hypot(period(a[j+(s.axis+1)%3]-s.center[(s.axis+1)%3]),period(a[j+(s.axis+2)%3]-s.center[(s.axis+2)%3]))<.03){if(a[j+6]>0)positive++;else negative++}
   if(q<=r2)inside++
   if(q>0)flux+=(x*b+y*c+z*d)/sqrt(q)
   let ix=floor(sqrt(q)*40);bins[min(ix,bins.length-1)]++
   L+=l;rr+=q;ke+=k;sum+=sqrt(k);peak=max(peak,a[j+7])
   if(star)internal+=K*m*a[j+7]
  }
  if(!fluid)metrics={energy:.5*m*ke+internal+Ug+(pm.fieldEnergy||0)+(pm.waveEnergy||0),ke:.5*m*ke,mass:m*N,pressureEnergy:internal,binding:Ug,peak}
  if(!step){base=metrics.energy}
  Object.assign(metrics,pm,!fluid&&!star?{positive,negative,up,down,side}:{},{t,step,N,inside,share:100*inside/N,rms:sqrt(rr/N),radial:flux/N,angular:L/N,speed:sum/N,external:work,residual:metrics.energy-base-work,bins})
  if(!Number.isFinite(metrics.rms+metrics.energy+metrics.speed))throw Error('Non-finite state. Pause and reset with a smaller step.')
  return metrics
 }
 function limit(){return fluid?fluid.primitive():(star?.004:1/90)/(s.half?2:1)}
 function advance(dt,apply){
  let active=apply&&s.force>0
  if(fluid){
   for(let i=0;i<a.length;i+=12)for(let d=0;d<3;d++)a[i+d]=period(a[i+d]+dt*a[i+3+d])
   work+=fluid.advance(dt,active);fluid.primitive()
  }else if(star){
   for(let i=0;i<a.length;i+=12){
    if(active)work+=m*drive(a,i+3,a[i],a[i+1],a[i+2],s,dt,3)
    for(let d=i;d<i+3;d++){a[d+3]+=.5*dt*a[d+8];a[d]+=dt*a[d+3]}
   }
   pairs()
   for(let i=0;i<a.length;i+=12)for(let d=i;d<i+3;d++)a[d+3]+=.5*dt*a[d+8]
  }else{
   t+=dt;if(pic)pic.kick(a,dt/2);let before=0;for(let i=0;i<a.length;i+=12)before+=.5*m*(a[i+3]**2+a[i+4]**2+a[i+5]**2);orbital(dt);if(pic)pic.rotate(a,dt)
   let after=0;if(pic)pic.capture(a);
   for(let i=0;i<a.length;i+=12){
    after+=a[i+3]**2+a[i+4]**2+a[i+5]**2
    if(active)work+=m*drive(a,i+3,a[i],a[i+1],a[i+2],s,dt,7,s.planar)
    if(s.planar){
     let v=sqrt(a[i+3]**2+a[i+4]**2)
     if(v>.95){work+=.5*m*(.95**2-v*v);a[i+3]*=.95/v;a[i+4]*=.95/v}
    }
    const D=s.axis,U=(D+1)%3,V=(D+2)%3,z=period(a[i+D]-s.center[D])/side,dz=dt*a[i+3+D]/side;
    for(let plane=dz>0?Math.floor(z)+1:Math.ceil(z)-1;dz&&(dz>0?plane<=z+dz:plane>=z+dz);plane+=Math.sign(dz)){
     let h=dt*(plane-z)/dz;
     if(Math.hypot(period(a[i+U]-s.center[U]+h*a[i+3+U]),period(a[i+V]-s.center[V]+h*a[i+3+V]))<.03){if(dz>0)up++;else down++}
    }
    for(let d=i;d<i+3;d++)a[d]=period(a[d]+dt*a[d+3])
   }
   work+=.5*m*after-before;if(pic){pm=pic.solve(a,dt);pic.kick(a,dt/2)}
  }
  if(star||fluid)t+=dt
  step++
  return measure()
 }
 measure()
 return {a,s,fluid,limit,advance,measure,get row(){return metrics}}
}
return {system,settings,init,drive}
})()

