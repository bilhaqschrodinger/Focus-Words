import * as T from "three"
import {kit,group,monster,type Kit} from "../valley/models"
import {sculpt} from "../toys/mesh"
import {words} from "../episode"
import {maps,ring,type Point} from "./flight"

function toy(id:string){
 const model=sculpt(words.get(id)!.themeId,id)
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.BufferAttribute(model.p,3))
 geo.setAttribute("normal",new T.BufferAttribute(model.n,3))
 const col=model.color
 for(let i=0;i<col.length;i++)col[i]=Math.pow(col[i]/255,2.2)
 geo.setAttribute("color",new T.BufferAttribute(col,3))
 geo.setIndex(new T.BufferAttribute(model.index,1))
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.rotation.set(model.pitch,model.yaw,0)
 return m
}
function aircraft(g:T.Group,k:Kit){
 const p=k.part,red="#ef3826",gold="#ffbe1c",blue="#243959"
 const pilot=group(g,-.13,.046,0)
 monster(pilot,k);pilot.scale.setScalar(.52)
 p(g,"ball",red,0,0,0,1.23,.39,.405)
 p(g,"rod",gold,.852,0,0,.344,.247,.344).rotation.z=Math.PI/2
 p(g,"ball",blue,1.043,0,0,.165,.246,.248)
 const prop=group(g,1.17,0,0)
 p(prop,"ball",blue,0,0,0,.067,.76,.075)
 p(prop,"ball",gold,.08,0,0,.155)
 p(g,"soft",red,-.997,.24,0,.399,.65,.14).rotation.z=.31
 p(g,"soft",gold,-.99,.32,0,.385,.103,.158)
 p(g,"soft",red,-.971,.053,0,.488,.12,1.28)
 for(const side of [-1,1]){
  p(g,"soft","#e93822",.04,-.048,side*.75,.68,.156,1.47)
  p(g,"soft","#ffde53",.04,-.043,side*1.197,.677,.161,.135)
  p(g,"rod",blue,.43,-.361,side*.264,.052,.387,.052)
  p(g,"rod",blue,.43,-.556,side*.264,.13,.119,.13).rotation.x=Math.PI/2
 }
 p(g,"ball","#ffde53",-.613,.018,.353,.137,.128,.04)
 return prop
}
function isle(root:T.Group,k:Kit,recipient:boolean,variant:number){
 const p=k.part
 const base=group(root,0,-.74,0)
 base.rotation.x=.365
 p(base,"cone","#90624c",0,-.57,0,1.275,1.18,1.275).rotation.z=Math.PI
 p(base,"rod","#b77944",0,-.188,0,1.26,.363,1.26)
 p(base,"rod",recipient?"#4b9c6b":"#b7682a",0,.014,0,1.339,.244,1.339)
 p(base,"rod",recipient?"#9ed653":"#ffd177",0,.115,0,1.355,.139,1.355)
 p(base,"rod","#fff1b9",0,.188,0,.897,.048,.897)
 for(let i=0;i<7;i++){
  const x=Math.cos(i*.897+variant)*.825,z=Math.sin(i*.897+variant)*.8
  p(base,"rock",i%2?"#a3705a":"#78594b",x,-.414,z,.399,.36+.077*(i%3),.392)
 }
 if(recipient){
  for(const side of [-1,1]){
   p(base,"rock","#45aa65",side*.94,.31,-.361,.363,.321,.482)
   p(base,"ball","#fffad8",side*1.036,.515,-.179,.104)
   p(base,"ball","#ffbd17",side*.884,.474,-.112,.098)
  }
  p(base,"rod","#774330",.933,.997,-.455,.049,1.762,.049)
  p(base,"box","#f45239",1.212,1.633,-.454,.566,.34,.048)
  p(base,"ball","#ffda46",.933,1.9,-.455,.095)
 }else{
  for(const side of [-1,1]){
   p(base,"soft","#a95c33",side*1.09,.281,0,.21,.316,.246)
   p(base,"ball","!#fff4b0",side*1.09,.465,0,.117)
  }
 }
}

export function createSky(canvas:HTMLCanvasElement,stage:number){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const camera=new T.OrthographicCamera(-1,1,1,-1,1,4400)
 camera.position.z=1800
 const k=kit(),p=k.part
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight("#fffaff","#ced3fa",1.9))
 const light=new T.DirectionalLight("#fff1d6",2.13);light.position.set(-5,9,5);scene.add(light)
 const plane=group(scene),prop=aircraft(plane,k)
 const parcels=[0,1].map(i=>{
  const box=group(plane,-.26+i*.56,-.53,.238)
  p(box,"soft",i?"#ffc442":"#d88329",0,0,0,.486,.392,.371)
  p(box,"box","#ffefad",0,0,0,.087,.395,.379)
  p(box,"box","#ffefad",0,0,0,.49,.081,.38)
  return box
 })
 const backdrop=group(scene)
 let seed=9843
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 for(let i=0;i<24;i++){
  const x=rand()*1.23-.68,y=(rand()-.5)*.843
  if(Math.abs(x+.09)<.39&&Math.abs(y)<.33)continue
  for(let j=0;j<7;j++){
   const size=.027+rand()*.059
   p(backdrop,"ball",stage===2?"#ffd7c8":"#f2fcff",x+j*.029-.1,y+rand()*.032,-.754-rand()*.06,size*.81,size*.72,size)
  }
 }
 k.bake(backdrop)
 const distant=group(scene)
 for(const side of [-1,1]){
  const hill=group(distant,side*4.8,side*.95,0)
  hill.rotation.x=.29
  p(hill,"cone","#766699",0,-.754,0,1,1.32,1).rotation.z=Math.PI
  p(hill,"rod","#5da498",0,0,0,1.026,.28,1.026)
  p(hill,"rod","#9bcb89",0,.157,0,1.055,.125,1.055)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.331
   p(hill,"rod","#896147",x,.45,0,.045,.616,.045)
   p(hill,"cone","#438783",x,.656+.165*(i%2),0,.266,.81+.32*(i%2),.266)
  }
  for(let i=-1;i<2;i++)p(hill,"box",i?"#73dcf5":"#c4ffff",i*.079,-1.03,1.035,.08,2.57,.06)
 }
 const balloons=[-1,1].map((side,i)=>{
  const b=group(scene)
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5
   p(b,"ball",j%2?"#fff7c9":i?"#fc6647":"#f8ba3d",Math.sin(a)*.62,0,Math.cos(a)*.62,.376,.999,.376)
  }
  p(b,"pine","#bc6942",0,-.92,0,.261,.57,.261).rotation.z=Math.PI
  for(const v of [-1,1])p(b,"rod","#715049",v*.17,-1.24,0,.023,.47,.023)
  p(b,"soft","#8e482d",0,-1.52,0,.476,.341,.346)
  return b
 })
 const spots=maps[stage].map((s,i)=>{
  const root=group(scene),holder=group(root)
  if(ring(s.id)){
   p(holder,"ring","#bf632c",0,-.072,-.069,.993)
   p(holder,"ring","#ffca36",0,0,0,.981)
   p(holder,"ring","!#fffad1",0,.018,.068,.889)
  }else{
   const animal=["horse","bear","cat","dog"].includes(s.id)
   isle(root,k,animal,i)
   const obj=toy(s.id);holder.add(obj)
   obj.scale.setScalar(animal?1.22:1.134)
   holder.position.y=animal?.194:.12
  }
  return {root,holder,...s}
 })
 let scale=1,w=0,h=0
 function resize(width:number,height:number,size:number){
  w=width;h=height;scale=size
  renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio,Math.sqrt(1600000/(w*h))))
  renderer.setSize(w,h,false)
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
  camera.updateProjectionMatrix()
  backdrop.scale.set(w,h,850)
  distant.position.z=-335
  distant.scale.set(w*.096,Math.min(w*.091,h*.149),70)
  balloons.forEach((b,i)=>{
   b.position.set(w*(i?.411:-.422),h*(i?.284:-.014),-244)
   b.scale.setScalar(scale*(i?.436:.358))
  })
  plane.scale.setScalar(scale*.88)
  for(const spot of spots){
   spot.root.scale.setScalar(scale)
   spot.root.position.set((spot.x-.5)*w,(.5-spot.y)*h,0)
  }
 }
 let facing=1
 function draw(pos:Point,velocity:Point,time:number,found:string[],count:number){
  plane.position.set(pos.x-w*.5,h*.5-pos.y+Math.sin(time*2)*scale*.032,235)
  if(Math.abs(velocity.x)>.09)facing=velocity.x>0?1:-1
  plane.scale.x=scale*.88*facing
  plane.rotation.set(.39+velocity.y*.12,velocity.x*.18,facing*(-.06-velocity.y*.257))
  parcels.forEach((obj,i)=>obj.visible=i<count)
  prop.rotation.x=time*17
  for(const spot of spots){
   spot.holder.visible=!found.includes(spot.id)
   spot.holder.rotation.y=Math.sin(time*.95+spot.x*4)*.119
  }
  renderer.render(scene,camera)
 }
 return {resize,draw,dispose(){
  scene.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();m.material.dispose();if(m instanceof T.InstancedMesh)m.dispose()}})
  k.release();renderer.dispose()
 }}
}
