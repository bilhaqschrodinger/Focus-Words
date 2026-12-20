export type V = [number,number,number]
export const pi=Math.PI, tau=pi*2, {sin,cos,sqrt,abs}=Math
export const plus=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const minus=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const scale=(a:V,k:number):V=>[a[0]*k,a[1]*k,a[2]*k]
export const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=(a:V):V=>scale(a,1/(sqrt(dot(a,a))||1))
export const mix=(a:V,b:V,t:number):V=>plus(scale(a,1-t),scale(b,t))
export type Paint=string|((p:V)=>string)
type Occluder={at:V;r:number;from:number;to:number}
const tint=(c:string):V=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)) as V
const clamp=(x:number)=>Math.max(0,Math.min(x,1))
export class Clay{
 points:number[]=[]
 normals:number[]=[]
 shades:number[]=[]
 triangles:number[]=[]
 eyes:{start:number;end:number;y:number}[]=[]
 shadows:Occluder[]=[]
 yaw=-.24
 pitch=.16
 surface(uCount:number,vCount:number,paint:Paint,point:(u:number,v:number)=>V){
  const k=this.points.length/3, d=.0001
  const color=typeof paint==='string'?tint(paint):null
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
   const u=i/uCount,v=j/vCount,p=point(u,v)
   const vv=Math.max(d,Math.min(1-d,v))
   const du=minus(point(Math.min(1,u+d),vv),point(Math.max(0,u-d),vv))
   const dv=minus(point(u,Math.min(1,v+d)),point(u,Math.max(0,v-d)))
   const n=unit(cross(du,dv))
   this.points.push(...p);this.normals.push(...n)
   this.shades.push(...(color??tint((paint as (p:V)=>string)(p))))
   if(i<uCount&&j<vCount){
    const a=k+j*(uCount+1)+i,b=a+uCount+1
    this.triangles.push(a,a+1,b,b,a+1,b+1)
   }
  }
 }
 blob(c:Paint,x:number,y:number,z:number,w:number,h=w,d=w,roll=0,lean=0,n=22,taper=0){
  const from=this.points.length,ct=cos(roll),st=sin(roll),cl=cos(lean),sl=sin(lean)
  this.surface(n,Math.ceil(n*.65),c,(u,v)=>{
   const a=u*tau,b=(v-.5)*pi, t=sin(b), f=cos(b)*(1-t*taper)
   const X=sin(a)*w*f,Y=t*h,Z=cos(a)*d*f
   const H=Y*cl-Z*sl
   return [x+X*ct-H*st,y+X*st+H*ct,z+Z*cl+Y*sl]
  })
  if(Math.min(w,h,d)>.065)this.shadows.push({at:[x,y,z],r:Math.min(w,h,d)*.65+Math.max(w,h,d)*.29,from,to:this.points.length})
 }
 // Revolved radial profile, bottom to top. The profile may fold inward for a hollow vessel.
 lathe(c:Paint,x:number,y:number,z:number,profile:number[][],width=1,depth=1,tilt=0,n=44){
  this.surface(n,profile.length-1,c,(u,v)=>{
   const t=v*(profile.length-1),j=Math.min(profile.length-2,Math.floor(t)),k=t-j
   const r=profile[j][0]*(1-k)+profile[j+1][0]*k
   const Y=profile[j][1]*(1-k)+profile[j+1][1]*k,Z=r*cos(tau*u)*depth
   return [x+width*r*sin(tau*u),y+Y*cos(tilt)-Z*sin(tilt),z+Y*sin(tilt)+Z*cos(tilt)]
  })
 }
 box(c:Paint,x:number,y:number,z:number,w:number,h:number,d:number,r=.055,roll=0){
  const bounds=[w/2,h/2,d/2],rad=Math.min(...bounds,r)
  for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
    const a=(axis+1)%3,b=(axis+2)%3
    const map=(t:number,L:number)=>t<.25?-L+rad*t*4:t>.75?L-rad*(1-t)*4:(t-.5)*4*(L-rad)
    this.surface(16,16,c,(u,v)=>{
     const p:V=[0,0,0];p[axis]=side*bounds[axis]
     p[a]=side*map(u,bounds[a]);p[b]=map(v,bounds[b])
     const core=p.map((v,i)=>Math.sign(v)*Math.min(abs(v),bounds[i]-rad)) as V
     const [X,Y,Z]=plus(core,scale(unit(minus(p,core)),rad))
     return [x+X*cos(roll)-Y*sin(roll),y+X*sin(roll)+Y*cos(roll),z+Z]
    })
  }
 }
 // Parallel-transport rings along a Bezier spine with rounded ends.
 tube(c:string,path:V[],r:number,end=r,detail=16){
  const at=(t:number)=>{
   const pts=[...path]
   for(let a=pts.length-1;a>0;a--)for(let j=0;j<a;j++)pts[j]=mix(pts[j],pts[j+1],t)
   return pts[0]
  }
  let axis:V=Math.abs(unit(minus(at(.01),at(0)))[2])<.96?[0,0,1]:[1,0,0]
  const rings:{p:V;right:V;up:V}[]=[]
  for(let i=0;i<=detail;i++){
   const t=i/detail,dir=unit(minus(at(t+.001),at(t-.001)))
   const right=unit(cross(axis,dir))
   axis=unit(cross(dir,right))
   const radius=r+(end-r)*t
   rings.push({p:at(t),right:scale(right,radius),up:scale(axis,radius)})
  }
  this.surface(14,detail,c,(u,v)=>{
   const q=v*detail,j=Math.min(detail-1,Math.floor(q))
   function pos(a:typeof rings[number]){return plus(a.p,plus(scale(a.right,cos(u*tau)),scale(a.up,sin(u*tau))))}
   return mix(pos(rings[j]),pos(rings[j+1]),q-j)
  })
  this.blob(c,...path[0],r,r,r,0,0,12)
  this.blob(c,...path[path.length-1],end,end,end,0,0,12)
 }
 eye(x:number,y:number,z:number,r=.078){
   const start=this.points.length
   this.blob("372733",x,y,z,r,r*1.19,r*.72,0,0,18)
   this.blob("fffdfa",x-r*.25,y+r*.38,z+r*.59,r*.29,r*.29,r*.18,0,0,10)
   this.eyes.push({start,end:this.points.length,y})
 }
 finish(){
  const p=this.points,N=this.normals,C=this.shades
  const low:V=[Infinity,Infinity,Infinity],high:V=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<p.length;i++){low[i%3]=Math.min(low[i%3],p[i]);high[i%3]=Math.max(high[i%3],p[i])}
  const center=mix(low,high,.5)
  let radius=0
  for(let i=0;i<p.length;i+=3){
   let shade=1
   for(const {at,r,from,to} of this.shadows){
    if(i>=from&&i<to)continue
    const x=at[0]-p[i],y=at[1]-p[i+1],z=at[2]-p[i+2],q=x*x+y*y+z*z
    if(q>r*r*6)continue
    const gap=Math.max(0,sqrt(q)-r)
    shade*=1-.32*clamp(.5+(x*N[i]+y*N[i+1]+z*N[i+2])/(sqrt(q)||1))*Math.exp(-gap*5/r)
   }
   for(let k=0;k<3;k++){C[i+k]*=Math.max(.63,shade);p[i+k]-=center[k]}
   radius=Math.max(radius,sqrt(p[i]**2+p[i+1]**2+p[i+2]**2))
  }
  const factor=.855/radius
  for(let i=0;i<p.length;i++)p[i]*=factor
  for(const e of this.eyes)e.y=(e.y-center[1])*factor
  return {p:new Float32Array(p),n:new Float32Array(N),color:new Float32Array(C),index:new Uint32Array(this.triangles),eyes:this.eyes,yaw:this.yaw,pitch:this.pitch}
 }
}
export type Model=ReturnType<Clay["finish"]>