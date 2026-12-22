import * as T from "three"
import {kit,explorer,group,monster,pet} from "./models"
import {land,landscape} from "./landscape"
import {clamp,distance,route,step,type Point} from "./navigation"
import {blocks,deadzone,plan,resolve,posts} from "./movement"
import {beach,guests,partyProps} from "./island"
import {island,type Bookmark} from "../episode"

export type WorldState={book:Bookmark; talking:boolean; paused:boolean; calm:boolean; speak:()=>void}
export function run(canvas:HTMLCanvasElement,marker:HTMLButtonElement,stick:HTMLButtonElement,state:WorldState,onNear:(near:boolean)=>void){
 const second=island(state.book.scene)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.08,162)
 scene.fog=new T.FogExp2(second?"#ec93a1":"#b9dcf7",second?.018:.023)
 scene.add(new T.HemisphereLight(second?"#ffdbf5":"#fff6fd","#cec5e3",second?2:1.49))
 const sun=new T.DirectionalLight(second?"#ffd197":"#fff0ce",2.45)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:69})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.035
 sun.shadow.bias=-.00035
 sun.shadow.radius=2
 scene.add(sun,sun.target)
 const k=kit(),p=k.part
 const {ground,sky,rotor}=second?beach(scene,k):landscape(scene,k)
 const hero=group(scene),piko=group(scene),cat=group(scene),dog=group(scene),chest=group(scene),gate=group(scene)
 const stride=explorer(hero,k)
 monster(piko,k)
 if(second){guests(cat,dog,k);partyProps(chest,gate,k)}
 else{pet(cat,k,true);pet(dog,k,false)}
 function place(o:T.Object3D,x:number,z:number,h=0){o.position.set(x,land(x,z)+h,z)}
 const lid=group(chest,0,.67,-.46),door=group(gate)
 if(second){
  place(chest,route.cup.x,route.cup.z)
  place(gate,route.cake.x,route.cake.z,.17)
 }else{
 place(chest,route.key.x,route.key.z)
 p(chest,"soft","#85391a",0,.373,0,1.45,.71,1)
 p(lid,"soft","#c96420",0,.18,.46,1.47,.446,.99)
 for(const i of [-1,1]){
  p(chest,"box","#f3b145",i*.513,.356,0,.104,.71,1.04)
  p(lid,"soft","#ffd263",i*.513,.18,.46,.113,.465,1.026)
 }
 p(chest,"soft","#ffca42",0,.547,.544,.27,.29,.121)
 p(chest,"ball","#422343",0,.558,.614,.055)
 place(gate,0,-34)
 for(const i of [-1,1]){
  p(gate,"box","#415581",i*2.15,1.378,0,.77,3.16,.98)
  p(gate,"box","#ffc35c",i*2.15,2.816,0,.91,.225,1.13)
  p(gate,"soft","#465080",i*2.15,.275,0,1.07,.76,1.22)
 }
 for(let i=0;i<=14;i++){
  const a=i*Math.PI/14
  p(gate,"soft",i===7?"#f7b340":"#6477aa",Math.cos(a)*2.15,3+Math.sin(a)*2.15,0,.793,.487,1.003).rotation.z=a
 }
 p(door,"box","#493571",0,1.462,0,3.71,3.22,.37)
 p(door,"rod","#493571",0,2.958,0,1.868,.376,1.868).rotation.x=1.571
 p(door,"ring","!#ffdb61",0,3,.232,1.044)
 p(door,"ball","!#ffe693",0,3,.251,.669,.669,.051)
 p(door,"ball","#493571",.238,3.196,.297,.571,.571,.046)
 for(const s of [-1,1])p(door,"box","#af762a",s*1.786,1.38,.24,.115,3.225,.118)
 }
 const lamp=group(scene)
 p(lamp,"rod","!#fff09a",0,0,0,.165,.388,.165)
 p(lamp,"cone","#ec8829",0,.31,0,.269,.233,.269)
 p(lamp,"rod","#8a4a26",0,-.22,0,.218,.082,.218)
 const glow=new T.PointLight("#ffad38",3.5,3);lamp.add(glow)
 const initial=route[state.book.scene]
 let pos:Point={x:initial.step===1?0:initial.x,z:initial.z+(initial.step===1?5:4.4)}
 let path:Point[]=[],obstacles=blocks(initial,second,initial.step<=4)
 let approach=false,near=false,level="",yaw=0,pitch=.136,walking=0,t=0
 let cx=pos.x,cz=pos.z
 const timer=new T.Timer()
 timer.connect(document)
 const keys=new Set<string>(),joystick={x:0,z:0}
 const events=new AbortController(),opts={signal:events.signal}
 let stickId:number|undefined
 let pointer:{id:number;x:number;y:number;yaw:number;pitch:number;drag:boolean}|undefined
 function release(){
  stickId=undefined
  joystick.x=joystick.z=0
  stick.style.setProperty("--dx","0px");stick.style.setProperty("--dy","0px")
 }
 function reset(){
  release();keys.clear();pointer=undefined;path=[];approach=false
 }
 function go(){
  if(state.paused)return
  if(near){state.speak();return}
  reset()
  path=plan(pos,route[state.book.scene],obstacles);approach=path.length>0;pitch=.16
 }
 window.addEventListener("keydown",e=>{
  if(state.paused||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.repeat)return
  if(e.code==="KeyE"){e.preventDefault();go();return}
  if(e.code==="KeyR"){yaw=0;pitch=.136;return}
  if(e.code==="Escape"){reset();return}
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyS","KeyA","KeyD"].includes(e.code)){
   e.preventDefault();keys.add(e.code)
  }
 },opts)
 window.addEventListener("keyup",e=>keys.delete(e.code),opts)
 window.addEventListener("blur",reset,opts)
 document.addEventListener("visibilitychange",reset,opts)
 canvas.addEventListener("pointerdown",e=>{
  if(state.paused||pointer||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,drag:false}
 },opts)
 canvas.addEventListener("pointermove",e=>{
  if(!pointer||pointer.id!==e.pointerId||!canvas.hasPointerCapture(e.pointerId)||state.paused)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  if(Math.hypot(dx,dy)>6)pointer.drag=true
  if(pointer.drag){
   yaw=pointer.yaw-dx*.006;pitch=clamp(pointer.pitch+dy*.004,.105,.64)
  }
 },opts)
 canvas.addEventListener("lostpointercapture",e=>{if(e.pointerId===pointer?.id)pointer=undefined},opts)
 const ray=new T.Raycaster()
 canvas.addEventListener("pointerup",e=>{
  if(e.pointerId!==pointer?.id)return
  if(!pointer||pointer.drag||state.paused){pointer=undefined;return}
  pointer=undefined
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera)
  const goal=route[state.book.scene]
  const npc=goal.step===1?[piko]:goal.step===2?[cat,dog]:goal.step===3?[state.book.friend==="cat"||state.book.friend==="duck"?cat:dog]:goal.step===4?[chest]:[gate]
  if(ray.intersectObjects(npc,true).length){go();return}
  const hit=ray.intersectObject(ground)[0]?.point
  if(hit){
   if(distance(hit,goal)<1.9){go();return}
   path=plan(pos,hit,obstacles);approach=false
  }
 },opts)
 function steer(e:PointerEvent){
  if(e.pointerId!==stickId||!stick.hasPointerCapture(e.pointerId)||state.paused)return
  const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dz=e.clientY-b.top-b.height/2
  const len=Math.max(b.width*.32,Math.hypot(dx,dz))
  Object.assign(joystick,deadzone(dx/len,dz/len))
  stick.style.setProperty("--dx",joystick.x*b.width*.29+"px");stick.style.setProperty("--dy",joystick.z*b.width*.29+"px")
 }
 stick.addEventListener("pointerdown",e=>{if(state.paused||stickId!==undefined)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e)},opts)
 stick.addEventListener("pointermove",steer,opts)
 for(const event of ["pointerup","pointercancel","lostpointercapture"] as const)stick.addEventListener(event,e=>{if(e.pointerId===stickId)release()},opts)
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1800000/(w*h))))
  renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.fov=w<h?63:53;camera.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 let lastFreeze=""
 function frame(now:number){
  timer.update(now)
  const dt=Math.min(.08,timer.getDelta()),b=state.book,goal=route[b.scene]
  const freeze=state.paused?b.scene+":"+state.talking+":"+b.solved+":"+canvas.width+":"+canvas.height:""
  if(freeze&&lastFreeze===freeze)return
  lastFreeze=freeze
  if(level!==b.scene){
   if(level==="end"||level==="party"){pos={x:0,z:0};cx=cz=0}
   obstacles=blocks(goal,second,goal.step<=4)
   pos=resolve(pos,obstacles)
   level=b.scene;near=false;reset();onNear(false);yaw=0;pitch=.136
  }
  if(state.paused)reset()
  if(!state.calm&&!state.paused)t+=dt
  const key=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  let x=key("KeyD","ArrowRight")-key("KeyA","ArrowLeft")+joystick.x
  let z=key("KeyS","ArrowDown")-key("KeyW","ArrowUp")+joystick.z
  if(Math.hypot(x,z)>.035){
   path=[];approach=false
   const dx=x*Math.cos(yaw)+z*Math.sin(yaw)
   z=z*Math.cos(yaw)-x*Math.sin(yaw);x=dx
  }else{
   while(path[0]&&distance(pos,path[0])<.045)path.shift()
   const next=path[0]
   const speed=Math.max(4.7*dt,.00001)
   x=next?(next.x-pos.x)/speed:0;z=next?(next.z-pos.z)/speed:0
  }
  if(approach&&path.length){
   const target=Math.atan2(pos.x-goal.x,pos.z-goal.z)
   yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*(1-Math.exp(-5*dt))
  }
  const prev=pos
  if(x||z)pos=resolve(step(pos,x,z,dt,goal),obstacles)
  const moving=distance(pos,prev)>.0001
  if(moving){
   walking+=distance(pos,prev)*2.84
   const turn=Math.atan2(prev.x-pos.x,prev.z-pos.z)-hero.rotation.y
   hero.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-16*dt))
  }
  place(hero,pos.x,pos.z);stride(walking,moving,t)
  const d=distance(pos,goal)
  if(near!==(d<=2.8)){near=d<=2.8;onNear(near)}
  if(near&&approach&&!state.paused){reset();state.speak()}
  const lag=state.calm?1:1-Math.exp(-10*dt)
  cx+=(pos.x-cx)*lag;cz+=(pos.z-cz)*lag
  const range=camera.aspect<.8?6.28:5.65
  const anchor=new T.Vector3(cx,land(cx,cz)+Math.min(2.016,range*.36),cz)
  const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  // Shorten the camera arm near the valley edges and the Moon Gate.
  let radius=range
  for(let i=1.6;i<=range;i+=.23){
   const x=anchor.x+dir.x*i,z=anchor.z+dir.z*i
   if(Math.abs(x)>6.97||z< -33.15||land(x,z)>anchor.y+dir.y*i-.22||(!second&&posts.some(([px,pz])=>(px-x)**2+(pz-z)**2<.31))){radius=i;break}
  }
  if(radius<range)anchor.y=land(cx,cz)+1+(radius-1.6)*.24
  camera.position.copy(anchor).addScaledVector(dir,radius)
  camera.lookAt(anchor)
  const talk=state.talking
  hero.visible=!talk
  if(talk){
   const final=goal.step===5&&b.solved||b.scene==="end"||b.scene==="party"
   const depth=final?5.6:[0,5.23,4.58,4.44,second?5.3:3.95,second?7.6:11.83][goal.step]
   const height=final?1.34:[0,1.14,.68,.83,second?.91:.73,second?1.62:2.7][goal.step]
   const target=new T.Vector3(goal.x,land(goal.x,goal.z)+height,final?(second?-31:-35):goal.z)
   camera.position.copy(target).add(new T.Vector3(0,.64,depth))
   camera.lookAt(target)
   const w=canvas.clientWidth,h=canvas.clientHeight
   camera.setViewOffset(w,h,0,h*(h<600?.29:.235),w,h)
  }else if(camera.view?.enabled)camera.clearViewOffset()
  sky.position.copy(camera.position)
  sun.position.set(cx+11,22,cz-10);sun.target.position.set(cx,0,cz)
  rotor.rotation.z=.48+t*.18
  const happy=goal.step===5&&b.solved||b.scene==="end"||b.scene==="party"
  door.visible=!happy
  chest.visible=goal.step<=4;lid.rotation.x=b.scene==="key"&&b.solved?-1.29:0
  piko.visible=!talk||goal.step===1||happy
  if(goal.step===1)place(piko,goal.x,goal.z,.054*Math.sin(t*3))
  else if(happy)place(piko,0,second?-31:-35,.18+.18*Math.sin(t*4))
  else place(piko,Math.min(5.4,pos.x+1.57),pos.z+(pos.x>4.2?1.36:-.42),.065+.06*Math.sin(t*3))
  piko.rotation.y=talk?0:goal.step===1||happy?Math.atan2(pos.x-piko.position.x,pos.z-piko.position.z):hero.rotation.y+Math.PI
  lamp.visible=!second&&piko.visible&&(b.scene!=="lamp"||b.solved)
  lamp.position.copy(piko.position);lamp.position.x+=talk?-.74:.74;lamp.position.y+=.59
  cat.visible=goal.step===2||b.friend===(second?"duck":"cat")&&(!talk||goal.step===3)
  dog.visible=goal.step===2||b.friend===(second?"bee":"dog")&&(!talk||goal.step===3)
  for(const pet of [cat,dog]){
   if(goal.step===2)place(pet,goal.x+(pet===cat?-.69:.69),goal.z)
   else if(goal.step===3)place(pet,goal.x,goal.z)
   else place(pet,Math.max(-5.4,pos.x-1.23),pos.z+(pos.x< -4.25?1.25:-.12))
   if(second&&pet===dog)pet.position.y+=.19+Math.sin(t*3)*.074
   pet.rotation.y=talk?0:goal.step<=3?Math.atan2(pos.x-pet.position.x,pos.z-pet.position.z):hero.rotation.y+Math.PI
  }
  camera.updateMatrixWorld()
  const pin=new T.Vector3(goal.x,land(goal.x,goal.z)+goal.y+.45,goal.z).project(camera)
  const w=canvas.clientWidth,h=canvas.clientHeight
  marker.style.left=clamp((pin.x+1)*w/2,37,w-37)+"px"
  marker.style.top=clamp((1-pin.y)*h/2,106,h-117)+"px"
  marker.hidden=pin.z>1||Math.abs(pin.x)>1.12
  renderer.render(scene,camera)
 }
 renderer.setAnimationLoop(frame)
 return {
  go,center(){yaw=0;pitch=.136},
  close(){
   events.abort();observer.disconnect();renderer.setAnimationLoop(null);timer.dispose()
   scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Points){o.geometry.dispose();o.material.dispose();if(o instanceof T.InstancedMesh)o.dispose()}})
   sun.shadow.dispose();k.release();renderer.dispose()
  }
 }
}
