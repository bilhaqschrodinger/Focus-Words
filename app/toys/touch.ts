import {sculpt,Sculpture,elastic,relax,type Pull} from "./mesh"
import {renderer} from "./renderer"
import type {V} from "./geometry"

type Grip={x:number;y:number;yaw:number;pitch:number;anchor:V;pull?:Pull;drag:boolean}

export function attachToy(host:HTMLElement,theme:string,word:string,calm:boolean,onError:()=>void){
 const mesh=new Sculpture(sculpt(theme,word))
 const fingers=new Map<number,Grip>()
 let stretch=false,frame=0,last=0,blinkAt=-1,side=0
 let canvas:HTMLCanvasElement,paint:ReturnType<typeof renderer>
 function install(cpu:boolean){
  canvas=document.createElement("canvas")
  canvas.setAttribute("aria-hidden","true")
  host.replaceChildren(canvas)
  paint=renderer(canvas,mesh,cpu)
  if(!cpu)canvas.addEventListener("webglcontextlost",lost)
 }
 function lost(){
  canvas.removeEventListener("webglcontextlost",lost)
  try{install(true);request()}catch{onError()}
 }
 try{install(false)}catch{lost()}
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(now:number){
  frame=0
  const elapsed=last?(now-last)/1000:0
  last=now
  mesh.pulls=mesh.pulls.filter(p=>p.held||relax(p,elapsed))
  if(blinkAt>=0&&now-blinkAt>=205)blinkAt=-1
  mesh.blink=blinkAt<0?0:.9*Math.sin(Math.PI*Math.max(0,now-blinkAt)/205)**2
  mesh.project()
  if(side&&paint)paint.draw(side)
  if(blinkAt>=0||mesh.pulls.some(p=>!p.held))request()
 }
 function resize(){
  side=Math.min(1080,Math.round(host.clientWidth*Math.max(1.5,window.devicePixelRatio||1)))
  request()
 }
 function clear(){
  for(const id of fingers.keys())if(host.hasPointerCapture(id))host.releasePointerCapture(id)
  fingers.clear()
  delete host.dataset.grip
  mesh.pulls=[];blinkAt=-1
  request()
 }
 function reset(){
  clear()
  mesh.yaw=mesh.model.yaw;mesh.pitch=mesh.model.pitch
 }
 function mode(value:boolean){clear();stretch=value}
 function press(anchor:V){
  if(calm)return
  if(mesh.model.eyes.length)blinkAt=performance.now()
  if(mesh.pulls.length<4)mesh.pulls.push({anchor,held:false,offset:[0,-.034,-.096],velocity:[0,-.68,0]})
  request()
 }
 function down(e:PointerEvent){
  if(e.button!==0||fingers.size>=(stretch?4:1))return
  const rect=host.getBoundingClientRect()
  const anchor=mesh.pick((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
  if(!anchor)return
  e.preventDefault()
  host.setPointerCapture(e.pointerId)
  host.dataset.grip="true"
  const grip:Grip={x:e.clientX,y:e.clientY,yaw:mesh.yaw,pitch:mesh.pitch,anchor,drag:false}
  fingers.set(e.pointerId,grip)
  mesh.pulls=mesh.pulls.filter(p=>p.held)
  blinkAt=-1
  if(stretch){
   grip.pull={anchor,offset:[0,0,0],velocity:[0,0,0],held:true}
   mesh.pulls.push(grip.pull)
  }
  request()
 }
 function move(e:PointerEvent){
  const g=fingers.get(e.pointerId)
  if(!g)return
  const dx=e.clientX-g.x,dy=e.clientY-g.y
  if(!g.drag&&Math.hypot(dx,dy)<4)return
  g.drag=true
  const unit=1/Math.max(1,host.clientWidth)
  if(g.pull){
   const offset=elastic(dx*unit*2,-dy*unit*2,calm?.12:.254)
   // Keep the fingertip and the deformed surface within the view.
   for(let i=0;i<2;i++)offset[i]=Math.max(-.939-g.anchor[i],Math.min(.939-g.anchor[i],offset[i]))
   g.pull.offset=offset
  }else{
   mesh.yaw=g.yaw+dx*unit*Math.PI*1.68
   mesh.pitch=Math.min(Math.PI/2,Math.max(-Math.PI/2,g.pitch+dy*unit*Math.PI))
  }
  request()
 }
 function up(e:PointerEvent){
  const g=fingers.get(e.pointerId)
  if(!g)return
  if(e.type==="pointerup")move(e)
  fingers.delete(e.pointerId)
  if(!fingers.size)delete host.dataset.grip
  if(g.pull){
   if(calm||!g.drag||e.type!=="pointerup")mesh.pulls=mesh.pulls.filter(p=>p!==g.pull)
   else g.pull.held=false
  }
  if(!g.drag&&e.type==="pointerup")press(g.anchor)
  request()
 }
 function key(e:KeyboardEvent){
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home"," ","Enter"].includes(e.key))return
  e.preventDefault()
  if(e.key==="Home"){reset();return}
  const center:V=mesh.pick(0,0)??mesh.pick(0,.25)??mesh.pick(0,-.3)??[0,0,.2]
  if(e.key===" "||e.key==="Enter"){if(!e.repeat)press(center);return}
  const x=Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft")
  const y=Number(e.key==="ArrowUp")-Number(e.key==="ArrowDown")
  clear()
  if(stretch){
   const d=calm?.1:.19
   mesh.pulls=[{anchor:center,offset:[x*d,y*d,0],velocity:[0,0,0],held:true}]
   host.dataset.grip="true"
  }else{
   mesh.yaw+=x*Math.PI/8
   mesh.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,mesh.pitch-y*Math.PI/8))
  }
  request()
 }
 function keyup(e:KeyboardEvent){
  if(stretch&&e.key.startsWith("Arrow")&&!fingers.size){
   delete host.dataset.grip
   if(calm)mesh.pulls=[]
   else mesh.pulls.forEach(p=>{p.held=false})
   request()
  }
 }
 const events:Partial<{[K in keyof HTMLElementEventMap]:(e:HTMLElementEventMap[K])=>void}>={
  pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,
  keydown:key,keyup,blur:clear,contextmenu:e=>e.preventDefault()
 }
 for(const [name,fn] of Object.entries(events))host.addEventListener(name,fn as EventListener)
 window.addEventListener("blur",clear)
 document.addEventListener("visibilitychange",clear)
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 resize()
 return {mode,reset,clear,destroy(){
  observer.disconnect()
  for(const [name,fn] of Object.entries(events))host.removeEventListener(name,fn as EventListener)
  window.removeEventListener("blur",clear)
  document.removeEventListener("visibilitychange",clear)
  clear();cancelAnimationFrame(frame)
  canvas.removeEventListener("webglcontextlost",lost)
  paint?.destroy()
  canvas.remove()
 }}
}