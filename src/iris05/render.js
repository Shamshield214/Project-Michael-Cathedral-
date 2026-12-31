// Orthographic camera. Trail vertices are saved in model space for rotation.
function lensRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),pi=Math.PI,{abs,min,max,floor,sin,cos,sqrt}=Math
 const camera={yaw:-.21,tilt:.61,zoom:1,spin:false,lines:true,tails:true,slab:false,z:0,scalar:6,box:false}
 let half=.5,W,H,S,X,Y,Z,points=[],tails=[],tip=0,age=0,chosen=-1
 const colors=['#29b5e5','#3ce7ee','#94f8f5','#e6fffc','#fff3c5','#ffbe79','#ff8845']
 const sprite=colors.map(c=>{
  let cv=document.createElement('canvas');cv.width=cv.height=48;let g=cv.getContext('2d'),u=g.createRadialGradient(24,24,0,24,24,24)
  for(let [i,a] of [[0,'ff'],[.11,'e5'],[.22,'5a'],[.45,'20'],[1,'00']])u.addColorStop(i,c+a)
  g.fillStyle=u;g.fillRect(0,0,48,48);g.fillStyle='#f8ffff';g.beginPath();g.arc(24,24,2,0,2*pi);g.fill();return cv
 })
 function setup(sys){
  const n=sys.s.N
  tip=age=0;chosen=-1;points=Array.from({length:n},()=>({}));tails=Array.from({length:19},()=>new Float32Array(n*3))
  trace(sys)
 }
 function trace(sys){let v=tails[tip],a=sys.a;for(let j=0,i=0;i<a.length;i+=12){v[j++]=a[i];v[j++]=a[i+1];v[j++]=a[i+2]}tip=(tip+1)%tails.length;age=min(age+1,tails.length)}
 function resize(){
  let b=canvas.getBoundingClientRect(),k=min(2,devicePixelRatio||1)
  W=b.width;H=b.height
  if(W<5||H<5)return
  if(canvas.width!==Math.round(W*k)||canvas.height!==Math.round(H*k)){canvas.width=Math.round(W*k);canvas.height=Math.round(H*k)}
  ctx.setTransform(k,0,0,k,0,0)
 }
 function matrix(sys){
  let a=camera.yaw,b=camera.tilt
  X=[cos(a),sin(a),0];Y=[-sin(a)*cos(b),cos(a)*cos(b),-sin(b)];Z=[-sin(a)*sin(b),cos(a)*sin(b),cos(b)]
  half=sys.s.side/2;S=min(W*.96,H*1.31)*camera.zoom*(sys.s.mode==='star'?1.64:1)
 }
 function pick(x,y){
  let best=Infinity;chosen=-1
  points.forEach((p,i)=>{if(!p.show)return;let d=(x-p.x)**2+(y-p.y)**2;if(d<best){chosen=i;best=d}})
  return chosen
 }
 function place(x,y,z){
  let u=(x-W/2)/S,v=(y-H/2)/S
  if(abs(Y[1]*X[0]-Y[0]*X[1])<.055)return null
  let l=(v-z*Y[2])/cos(camera.tilt)
  return [u*X[0]-l*X[1],u*X[1]+l*X[0],z].map(x=>max(-half,min(half,x)))
 }
 function paint(sys,mode,tag){
  const a=sys.a,s=sys.s,c=ctx,cl=camera.scalar
  if(!(W>0&&H>0))return
  matrix(sys)
  const x0=W/2,y0=H/2
  c.globalCompositeOperation='source-over';c.globalAlpha=1
  let g=c.createRadialGradient(x0,y0,0,x0,y0,max(W,H)*.6)
  g.addColorStop(0,'#071e2c');g.addColorStop(.52,'#04101c');g.addColorStop(1,'#02070f');c.fillStyle=g;c.fillRect(0,0,W,H)
  const proj=(x,y,z)=>[x0+S*(x*X[0]+y*X[1]),y0+S*(x*Y[0]+y*Y[1]+z*Y[2])]
  function path(x,y,l,h){c.moveTo(x,y);c.lineTo(l,h)}
  if(camera.box||camera.slab){
   c.strokeStyle='#4d9bb077';c.lineWidth=.75;c.beginPath()
   if(camera.box)for(let j=0;j<8;j++)for(let k of [1,2,4])if(!(j&k)){
    let v=m=>proj(...[1,2,4].map(n=>m&n?half:-half))
    path(...v(j),...v(j|k))
   }
   if(camera.slab)for(let h of [-.04,.04]){
    let z=camera.z+h;c.moveTo(...proj(-half,-half,z));for(let t of [[half,-half],[half,half],[-half,half],[-half,-half]])c.lineTo(...proj(...t,z))
   }
   c.stroke()
  }
  let lo=Infinity,hi=-Infinity,visible=0
  for(let j=0,i=0;j<points.length;j++,i+=12){
   let p=points[j],x=p.u=a[i],y=p.v=a[i+1],z=p.w=a[i+2]
   p.x=x0+S*(x*X[0]+y*X[1]);p.y=y0+S*(x*Y[0]+y*Y[1]+z*Y[2])
   p.depth=x*Z[0]+y*Z[1]+z*Z[2]
   p.show=(!camera.slab||abs(z-camera.z)<=.04)&&p.x>=-8&&p.y>=-8&&p.x<=W+8&&p.y<=H+8
   if(p.show)visible++
   let val=p.val=cl===3?sqrt(a[i+3]**2+a[i+4]**2+a[i+5]**2):a[i+cl]
   lo=min(lo,val);hi=max(hi,val)
  }
  const byColor=colors.map(()=>[])
  for(let j=0;j<points.length;j++){
   let p=points[j];if(!p.show)continue
   let u=hi-lo<1e-12?.5:(p.val-lo)/(hi-lo)
   p.col=cl===6?(p.val>0?1:5):min(6,floor(7*u));byColor[p.col].push(j)
  }
  c.globalCompositeOperation='lighter'
  if(camera.tails&&age>1){
   c.lineWidth=.82
   for(let l=0;l<7;l++){
    if(!byColor[l].length)continue
    c.strokeStyle=colors[l];c.globalAlpha=.33;c.beginPath()
    for(let j of byColor[l]){
     let p=points[j],x=p.x,y=p.y,j3=3*j
     c.moveTo(x,y)
     for(let k=2;k<=age;k++){
      let v=tails[(tip+19-k)%19],u=v[j3],w=v[j3+1],z=v[j3+2]
      if(abs(u-p.u)>.45||abs(w-p.v)>.45||abs(z-p.w)>.45||camera.slab&&abs(z-camera.z)>.04)break
      let m=x0+S*(u*X[0]+w*X[1]),n=y0+S*(u*Y[0]+w*Y[1]+z*Y[2])
      if((x-m)**2+(y-n)**2<.64&&k<age)continue
      c.lineTo(m,n);x=m;y=n
     }
    }
    c.stroke()
   }
  }
  let links=0
  if(camera.lines){
   const r=s.mode==='star'?.055*(512/s.N)**.333:s.planar?.033:.065*(3200/s.N)**.333
   const map=new Map(),bucket=(x,y,z)=>x+128*y+16384*z
   for(let p of points){
    if(!p.show)continue
    let x=p.bx=floor(p.u/r),y=p.by=floor(p.v/r),z=p.bz=floor(p.w/r)
    let k=bucket(x,y,z);p.nxt=map.get(k);map.set(k,p)
   }
   c.lineWidth=.69;c.globalAlpha=s.mode==='star'?.24:.21
   for(let col=0;col<7;col++){
    if(!byColor[col].length)continue
    c.strokeStyle=colors[col];c.beginPath()
    for(let j of byColor[col]){
     let p=points[j],num=0
     outer:for(let l=-1;l<=1;l++)for(let k=-1;k<=1;k++)for(let m=-1;m<=1;m++){
      for(let b=map.get(bucket(p.bx+l,p.by+k,p.bz+m));b;b=b.nxt){
       if(b.u<=p.u||(b.u-p.u)**2+(b.v-p.v)**2+(b.w-p.w)**2>=r*r)continue
       path(p.x,p.y,b.x,b.y);links++
       if(++num>=4)break outer
      }
     }
    }
    c.stroke()
   }
  }
  let scale=min(1.28,max(.74,W/770))*(s.mode==='star'?1.55:1)
  for(let col=0;col<7;col++){
   for(let j of byColor[col]){
    let p=points[j],d=min(1,max(0,p.depth/(2*half)+.5)),r=scale*(5+d*6)
    c.globalAlpha=.47+.53*d;c.drawImage(sprite[col],p.x-r,p.y-r,r*2,r*2)
   }
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.lineWidth=1
  if(mode==='place'||s.on){
   let [x,y]=proj(...s.center),color=s.on?'#ffcd82':'#c3edf6'
   c.strokeStyle=color;c.fillStyle=color;c.beginPath()
   for(let k of [-1,1]){path(x+4*k,y,x+10*k,y);path(x,y+4*k,x,y+10*k)}
   c.stroke()
   if(mode==='place'){
    c.setLineDash([3,6]);c.globalAlpha=.66;c.beginPath()
    for(let j=0;j<=120;j++){
     let a=j*pi/60,p=s.center.slice();p[(s.axis+1)%3]+=s.width*cos(a);p[(s.axis+2)%3]+=s.width*sin(a);c.lineTo(...proj(...p))
    }
    c.stroke();c.setLineDash([]);c.globalAlpha=1
   }
  }
  if(tag){c.strokeStyle="#ffcf6a";c.lineWidth=1.2;c.beginPath();for(let id of tag.ids){const p=points[id];if(p.show){c.moveTo(p.x+4,p.y);c.arc(p.x,p.y,4,0,2*pi)}}c.stroke()}
  if(chosen>=0&&points[chosen].show){let p=points[chosen];c.strokeStyle='#fff';c.beginPath();c.arc(p.x,p.y,8,0,2*pi);c.stroke()}
  c.font='10px Mono,monospace';c.textAlign='center'
  for(let i=0;i<3;i++){
   let x=42,y=H-42;c.fillStyle=c.strokeStyle=['#ffa973','#73f5de','#79bfff'][i]
   c.beginPath();path(x,y,x+22*X[i],y+22*Y[i]);c.stroke();c.fillText('XYZ'[i],x+31*X[i],y+31*Y[i]+3)
  }
  return {visible,links,lo,hi,chosen}
 }
 return {setup,paint,trace,resize,camera,pick,place,clear:()=>{chosen=-1;age=0},get selected(){return chosen}}
}

