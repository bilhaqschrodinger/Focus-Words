import {Clay,type V,type Model,sin,cos} from "./geometry"
import {animal} from "./animals"
import {item} from "./items"

export function sculpt(theme:string,word:string){
 const clay=new Clay()
 if(theme==="animals")animal(clay,word)
 else item(clay,word)
 return clay.finish()
}
export type Pull={anchor:V;offset:V;velocity:V;held:boolean}
export function relax(p:Pull,elapsed:number){
 const dt=Math.min(1/30,elapsed)/3
 for(let step=0;step<3;step++)for(let axis=0;axis<3;axis++){
  p.velocity[axis]-=(260*p.offset[axis]+24*p.velocity[axis])*dt
  p.offset[axis]+=dt*p.velocity[axis]
 }
 return p.offset.some((value,i)=>Math.abs(value)>.001||Math.abs(p.velocity[i])>.014)
}
export function elastic(x:number,y:number,limit=.255):V{
 const distance=Math.hypot(x,y)
 const k=distance?limit*Math.tanh(distance/limit)/distance:0
 return [x*k,y*k,0]
}
// The same object coordinates and z-buffer convention serve the GPU and software paths.
// Positions in clip space, followed by sRGB, are packed into each row.
export class Sculpture{
 data:Float32Array
 model:Model
 yaw:number
 pitch:number
 pulls:Pull[]=[]
 blink=0
 constructor(model:Model){
  this.model=model;this.data=new Float32Array(model.p.length*2)
  this.yaw=model.yaw;this.pitch=model.pitch
 }
 project(){
  const {p,n,color,eyes}=this.model
  const out=this.data,cy=cos(this.yaw),sy=sin(this.yaw),cp=cos(this.pitch),sp=sin(this.pitch)
  for(let i=0;i<p.length;i+=3){
   const k=i*2
   const x=p[i]*cy+p[i+2]*sy,z=-p[i]*sy+p[i+2]*cy
   let y=p[i+1]
   if(this.blink)for(const e of eyes)if(i>=e.start&&i<e.end)y+=(e.y-y)*this.blink
   let X=x,Y=cp*y-sp*z,Z=sp*y+cp*z
   let nx=n[i]*cy+n[i+2]*sy,nz=-n[i]*sy+n[i+2]*cy
   let ny=cp*n[i+1]-sp*nz
   nz=sp*n[i+1]+cp*nz
   let warm=0
   for(const {anchor,offset} of this.pulls){
    const dx=x-anchor[0],dy=cp*y-sp*z-anchor[1],dz=sp*y+cp*z-anchor[2]
    const square=dx*dx+dy*dy+dz*dz
    if(square>.52)continue
    const inv=22, weight=Math.exp(-square*inv*.5)
    X+=offset[0]*weight;Y+=offset[1]*weight;Z+=offset[2]*weight
    const gradient=weight*inv*(nx*offset[0]+ny*offset[1]+nz*offset[2])
    nx+=dx*gradient;ny+=dy*gradient;nz+=dz*gradient
    warm+=weight*(Math.abs(offset[0])+Math.abs(offset[1])+Math.abs(offset[2]))
   }
   if(this.pulls.length){
    // Multiple fingers on one patch should never pull vertices out of the frame.
    const bound=(value:number)=>Math.abs(value)<.88?value:Math.sign(value)*(.88+.105*Math.tanh((Math.abs(value)-.88)/.105))
    X=bound(X);Y=bound(Y)
    const length=Math.sqrt(nx*nx+ny*ny+nz*nz)||1
    nx/=length;ny/=length;nz/=length
   }
   // Orthographic view keeps long words and small touch targets stable during a turn.
   out[k]=X;out[k+1]=Y;out[k+2]=Z
   const diffuse=Math.max(0,(.42-.485*nx+.692*ny+.53*nz)/1.42)
   const light=.685+.373*diffuse+.035*ny
   const glint=Math.max(0,-.28*nx+.387*ny+.878*nz)
   const rim=Math.max(0,.818*nx+.41*ny-.446*nz)
   const shine=38*Math.pow(glint,34)+13*Math.pow(glint,7)+50*rim**4
   out[k+3]=Math.min(255,color[i]*light+shine+warm*46)
   out[k+4]=Math.min(255,color[i+1]*light+shine+warm*21)
   out[k+5]=Math.min(255,color[i+2]*(light+.032*(1-diffuse))+shine)
  }
 }
 // Barycentric ray hit at the nearest visible triangle, including any current deformation.
 pick(x:number,y:number):V|null{
  const I=this.model.index,d=this.data
  let best=-Infinity
  for(let t=0;t<I.length;t+=3){
   const a=I[t]*6,b=I[t+1]*6,c=I[t+2]*6
   const bx=d[b]-d[a],by=d[b+1]-d[a+1],cx=d[c]-d[a],cy=d[c+1]-d[a+1]
   const det=bx*cy-by*cx
   if(Math.abs(det)<1e-10)continue
   const u=((x-d[a])*cy-(y-d[a+1])*cx)/det,v=((y-d[a+1])*bx-(x-d[a])*by)/det
   if(u<0||v<0||u+v>1)continue
   best=Math.max(best,d[a+2]*(1-u-v)+d[b+2]*u+d[c+2]*v)
  }
  return best===-Infinity?null:[x,y,best]
 }
}