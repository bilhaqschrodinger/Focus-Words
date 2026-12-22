import * as T from "three"
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js"

export function group(parent:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
export function kit(){
 const shapes={
  ball:new T.SphereGeometry(1,20,14),
  rock:new T.DodecahedronGeometry(1,0),
  pine:new T.CylinderGeometry(.12,1,1,10),
  cone:new T.ConeGeometry(1,1,16),
  rod:new T.CylinderGeometry(1,1,1,12),
  box:new T.BoxGeometry(),
  soft:new RoundedBoxGeometry(1,1,1,2,.19),
  ring:new T.TorusGeometry(1,.11,8,36)
 }
 const paints=new Map<string,T.Material>()
 function part(p:T.Object3D,k:keyof typeof shapes,c:string,x:number,y:number,z:number,w:number,h=w,d=w){
  let m=paints.get(c)
  if(!m){
   m=c[0]==="!"?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshLambertMaterial({color:c})
   paints.set(c,m)
  }
  const o=new T.Mesh(shapes[k],m)
  o.scale.set(w,h,d)
  o.position.set(x,y,z)
  o.castShadow=o.receiveShadow=c[0]!=="!"
  p.add(o)
  return o
 }
 // Batch static scenery by shape, keeping per-instance colours.
 function bake(root:T.Group){
  const sets=new Map<T.BufferGeometry,T.Mesh[]>()
  root.updateWorldMatrix(true,true)
  root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const list=sets.get(o.geometry)??[]
   list.push(o)
   sets.set(o.geometry,list)
  })
  root.clear()
  const mat=new T.MeshLambertMaterial()
  for(const [geometry,list] of sets){
   const inst=new T.InstancedMesh(geometry,mat,list.length)
   list.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);inst.setColorAt(i,(o.material as T.MeshLambertMaterial).color)})
   inst.castShadow=inst.receiveShadow=true
   root.add(inst)
  }
 }
 return {part,bake,release:()=>{paints.forEach(m=>m.dispose());Object.values(shapes).forEach(g=>g.dispose())}}
}
export type Kit=ReturnType<typeof kit>
const leather="#663329",honey="#ffbb41",navy="#26315a",red="#dc3430"
export function explorer(root:T.Group,{part:p}:Kit){
 const torso=group(root,0,.56)
 const limbs:T.Group[]=[]
 for(const i of [-1,1]){
  const foot=group(torso,i*.155,0,0)
  p(foot,"rod",navy,0,-.18,0,.119,.39,.119)
  p(foot,"soft",leather,0,-.415,-.042,.281,.265,.396)
  p(foot,"soft","#302239",0,-.521,-.042,.286,.078,.41)
  p(foot,"rod","#ac6133",0,-.307,0,.15,.087,.15)
  const arm=group(torso,i*.307,.405,0)
  arm.rotation.z=i*.14
  p(arm,"ball","#21648a",0,-.18,0,.124,.25,.14)
  p(arm,"rod",honey,0,-.313,0,.116,.065,.116)
  p(arm,"ball",leather,0,-.397,-.015,.12,.14,.125)
  limbs.push(foot,arm)
 }
 p(torso,"pine","#106080",0,.25,0,.43,.66,.318)
 p(torso,"ball","#3087a0",0,.318,0,.35,.36,.27)
 p(torso,"rod","#12395e",0,-.05,0,.43,.065,.316)
 p(torso,"ball",red,0,.568,0,.459,.132,.369)
 const hood=group(torso,0,.966)
 p(hood,"ball","#e84031",0,0,0,.52,.528,.486)
 p(hood,"ball","#982432",0,-.046,-.215,.464,.434,.342)
 p(hood,"ball","#ffc78d",0,-.07,-.28,.381,.365,.32)
 for(const i of [-1,1]){
  p(hood,"ball","#392034",i*.15,-.092,-.572,.036,.062,.031)
  p(hood,"ball","#ff9272",i*.222,-.154,-.52,.065,.034,.029)
  p(hood,"ball","#542834",i*.176,.192,-.433,.214,.107,.106).rotation.z=i*.39
  p(hood,"cone","#e84031",i*.318,.37,.009,.165,.392,.18).rotation.z=-i*.37
  p(hood,"cone",honey,i*.363,.49,.009,.067,.145,.07).rotation.z=-i*.37
 }
 const pack=group(torso,0,.245,.33)
 p(pack,"soft","#763327",0,0,0,.62,.627,.323)
 p(pack,"soft","#b9612c",0,.019,.046,.578,.55,.307)
 p(pack,"soft","#ed9042",0,.119,.127,.59,.255,.208)
 p(pack,"soft",leather,0,.079,.233,.098,.198,.048)
 p(pack,"soft",honey,0,.051,.265,.087,.081,.033)
 p(pack,"rod","#73daca",0,.341,.027,.115,.706,.115).rotation.z=Math.PI/2
 for(const i of [-1,1]){
  p(pack,"rod",leather,i*.208,.341,.027,.12,.069,.12).rotation.z=Math.PI/2
  p(pack,"soft","#f3a74e",i*.275,-.109,.042,.145,.238,.246)
 }
 const scarf=group(torso,-.354,.59,.26)
 p(scarf,"soft",red,0,-.28,0,.168,.601,.057)
 p(scarf,"box",honey,0,-.508,.03,.17,.042,.01)
 scarf.rotation.z=-.54
 return (stride:number,moving:boolean,time:number)=>{
  torso.position.y=.56+(moving?Math.abs(Math.sin(stride))*.064:Math.sin(time*2)*.009)
  limbs.forEach((o,i)=>o.rotation.x=moving?Math.sin(stride)*[.62,-.49,-.62,.49][i]:0)
  scarf.rotation.x=moving?-1.19+Math.sin(stride)*.13:-.42+Math.sin(time*2)*.055
 }
}
export function monster(root:T.Group,{part:p}:Kit){
 const green="#19c5a5",cream="#fff4bc"
 p(root,"ball",green,0,.75,0,.57,.6,.493)
 p(root,"ball",cream,0,.715,.143,.462,.497,.42)
 p(root,"ball",red,0,.96,0,.635,.147,.585)
 p(root,"ball",honey,-.227,.939,.546,.096)
 p(root,"ball",green,0,1.352,0,.771,.626,.653)
 p(root,"ball",cream,0,1.288,.23,.658,.494,.502)
 for(const i of [-1,1]){
  p(root,"ball",green,i*.349,.163,.064,.252,.161,.262)
  p(root,"ball",green,i*.577,.696,.009,.18,.301,.177).rotation.z=i*.48
  p(root,"cone",honey,i*.544,1.9,0,.195,.596,.195).rotation.z=-i*.33
  p(root,"ball","#202039",i*.24,1.319,.693,.087,.132,.06)
  p(root,"ball","!#ffffff",i*.24-.023,1.363,.746,.03)
  p(root,"ball","#ff8870",i*.379,1.197,.633,.094,.045,.028).rotation.y=i*.55
 }
 p(root,"ball","#542133",0,1.153,.71,.088,.061,.023)
 p(root,"ball","#ff7974",0,1.132,.732,.051,.019,.012)
}
export function pet(root:T.Group,k:Kit,cat:boolean){
 const p=k.part,c=cat?"#f49535":"#bb652c"
 p(root,"ball",c,0,.37,0,.352,.375,.34)
 p(root,"rod","#29b6c4",0,.48,0,.367,.089,.361)
 p(root,"ball",c,0,.789,.071,.481,.39,.416)
 p(root,"ball","#fff0cb",0,.688,.415,.229,.161,.114)
 p(root,"ball","#412238",0,.739,.53,.068,.047,.028)
 for(const i of [-1,1]){
  p(root,"ball","#302431",i*.17,.822,.455,.047,.066,.03)
  p(root,"ball","#fff0cb",i*.177,.095,.136,.155,.123,.177)
  if(cat)p(root,"cone",c,i*.27,1.102,.073,.169,.38,.186).rotation.z=-i*.33
  else p(root,"ball","#692c21",i*.419,.776,.094,.141,.328,.186).rotation.z=i*.2
 }
 p(root,"ball",c,.368,.352,-.188,.086,.312,.084).rotation.z=-.57
}
