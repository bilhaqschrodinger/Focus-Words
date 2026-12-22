import {clamp,distance,type Point} from "./navigation"

export const lights=[[-3.3,-3],[3.85,-8],[-4.44,-13],[4.5,-23],[-3,-29],[3,-32]]
export const posts=[...lights,...[-9,-22].flatMap(z=>[[-4.45,z],[4.45,z]])]
export type Block=Point&{r:number}
export function blocks(goal:Point,island:boolean,box:boolean):Block[]{
 const result:Block[]=[{...goal,r:1.25}]
 if(island&&box&&goal.z!==-25)result.push({x:-1.6,z:-25,r:1.54})
 if(!island){
  for(const [x,z] of posts)result.push({x,z,r:.59})
  if(box&&goal.z!==-26)result.push({x:1.2,z:-26,r:1.22})
 }
 return result
}
export function resolve(p:Point,obstacles:Block[]){
 let {x,z}=p
 for(let i=0;i<3;i++){
  for(const o of obstacles){
   const d=Math.hypot(x-o.x,z-o.z)
   if(d>=o.r)continue
   const a=Math.atan2(x-o.x,z-o.z)
   x=o.x+Math.sin(a)*o.r
   z=o.z+Math.cos(a)*o.r
  }
  x=clamp(x,-5.5,5.5);z=clamp(z,-32.8,4)
 }
 return {x,z}
}
// Route taps around solid scenery. A direct segment is the common case.
function clear(a:Point,b:Point,obs:Block[]){
 const x=b.x-a.x,z=b.z-a.z
 return obs.every(o=>{
  const t=clamp(((o.x-a.x)*x+(o.z-a.z)*z)/(x*x+z*z||1),0,1)
  return Math.hypot(a.x+t*x-o.x,a.z+t*z-o.z)>=o.r-.001
 })
}
export function plan(a:Point,target:Point,obs:Block[]):Point[]{
 const end=resolve(target,obs)
 if(clear(a,end,obs))return [end]
 const nodes=[a,end]
 for(const o of obs)for(let i=0;i<8;i++){
  const angle=i*Math.PI/4
  const pt={x:o.x+Math.cos(angle)*(o.r+.18),z:o.z+Math.sin(angle)*(o.r+.18)}
  if(distance(resolve(pt,obs),pt)<.001)nodes.push(pt)
 }
 const costs=nodes.map(()=>Infinity),visited=new Set<number>(),prev:number[]=[]
 costs[0]=0
 while(true){
  let n=-1
  for(let i=0;i<nodes.length;i++)if(!visited.has(i)&&costs[i]<(n<0?Infinity:costs[n]))n=i
  if(n===-1)return []
  if(n===1)break
  visited.add(n)
  nodes.forEach((p,i)=>{
   const cost=costs[n]+distance(nodes[n],p)
   if(cost<costs[i]&&clear(nodes[n],p,obs)){costs[i]=cost;prev[i]=n}
  })
 }
 const path=[]
 for(let n=1;n!==0;n=prev[n])path.unshift(nodes[n])
 return path
}
export function deadzone(x:number,z:number){
 const d=Math.hypot(x,z)
 const amount=d<=.16?0:Math.min(1,(d-.16)/.84)/d
 return {x:x*amount,z:z*amount}
}
