import {wanted,cargo,maps,ring,travel,type Flight,type Point} from "./flight"
import {createSky} from "./render"

export interface InputState{
 flight:Flight;paused:boolean;calm:boolean
 land:(id:string)=>void;repeat:()=>void
}
export function fly(board:HTMLDivElement,canvas:HTMLCanvasElement,pilot:HTMLDivElement,state:InputState,depth:boolean){
 const stage=state.flight.stage,spots=maps[stage]
 let graphics:ReturnType<typeof createSky>|undefined
 if(depth)try{graphics=createSky(canvas,stage)}catch{graphics=undefined}
 const controller=new AbortController(),opts={signal:controller.signal}
 function fallback(){
  graphics?.dispose();graphics=undefined;board.classList.add("simple")
 }
 if(!graphics)fallback()
 canvas.addEventListener("webglcontextlost",fallback,opts)
 let dirty=true
 let w=0,h=0,unit=1,pos={x:0,y:0},time=0,last=0,frame=0
 const keys=new Set<string>()
 let trail:Point[]=[],pointer:number|undefined,inside="",lastLanding="",hover=0
 const wake=board.querySelector<SVGPolylineElement>("polyline")!
 const cursor=board.querySelector<HTMLElement>(".sky-goal")!
 function reset(){
  keys.clear();trail=[];pointer=undefined;inside="";hover=0
  wake.setAttribute("points","");cursor.hidden=true
 }
 function resize(){
  const oldW=w,oldH=h
  const x=w?pos.x/w:.5,y=h?pos.y/h:.49
  w=board.clientWidth;h=board.clientHeight
  if(!w||!h)return
  unit=Math.min(w*.092,h*.125,62)
  board.style.setProperty("--u",unit+"px")
  pos={x:x*w,y:y*h}
  if(oldW&&oldH)trail=trail.map(p=>bound({x:p.x*w/oldW,y:p.y*h/oldH}))
  graphics?.resize(w,h,unit);dirty=true
 }
 const observer=new ResizeObserver(resize);observer.observe(board);resize()
 const spotPos=(id:string)=>{
  const spot=spots.find(s=>s.id===id)!
  return {x:spot.x*w,y:spot.y*h}
 }
 const distance=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.y-a.y)
 function bound(p:Point){
  return {x:Math.max(unit,Math.min(w-unit,p.x)),y:Math.max(unit,Math.min(h-unit,p.y))}
 }
 function point(e:PointerEvent){
  const rect=board.getBoundingClientRect()
  return bound({x:e.clientX-rect.left,y:e.clientY-rect.top})
 }
 function go(id:string){
  if(state.paused)return
  reset();trail.push(spotPos(id));lastLanding=""
 }
 board.addEventListener("pointerdown",e=>{
  if(pointer!==undefined||state.paused||e.button!==0)return
  e.preventDefault();board.setPointerCapture(e.pointerId)
  reset();pointer=e.pointerId;lastLanding=""
  const spot=(e.target as Element).closest<HTMLElement>("[data-spot]")?.dataset.spot
  trail.push(spot?spotPos(spot):point(e))
 },opts)
 board.addEventListener("pointermove",e=>{
  if(pointer!==e.pointerId||state.paused)return
  const p=point(e)
  if(!trail.length||distance(trail[trail.length-1],p)>unit*.29){
   if(trail.length>=90)trail.splice(0,1)
   trail.push(p)
  }
 },opts)
 board.addEventListener("pointerup",e=>{if(e.pointerId===pointer)pointer=undefined},opts)
 board.addEventListener("pointercancel",reset,opts)
 window.addEventListener("blur",reset,opts)
 document.addEventListener("visibilitychange",reset,opts)
 window.addEventListener("keydown",e=>{
  if(state.paused||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==="Escape"){reset();return}
  if(e.code==="KeyR"&&!e.repeat){state.repeat();return}
  if(!["KeyW","KeyS","KeyD","KeyA","ArrowLeft","ArrowRight","ArrowDown","ArrowUp"].includes(e.code))return
  e.preventDefault()
  if(!e.repeat){keys.add(e.code);trail=[];pointer=undefined}
 },opts)
 window.addEventListener("keyup",e=>keys.delete(e.code),opts)
 function tick(now:number){
  frame=requestAnimationFrame(tick)
  const dt=Math.min(.074,(now-last)/1000);last=now
  if(!w||!h)return
  if(state.paused){if(pointer!==undefined||trail.length||keys.size)reset();return}
  const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  const dx=held("ArrowRight","KeyD")-held("ArrowLeft","KeyA"),dy=held("ArrowDown","KeyS")-held("ArrowUp","KeyW")
  const start=pos
  const speed=Math.max(210,Math.min(615,Math.hypot(w,h)*.46))
  let available=speed*dt
  if(dx||dy)pos=bound(travel(pos,{x:pos.x+dx*w,y:pos.y+dy*w},available))
  else while(trail.length&&available>0){
   const length=distance(pos,trail[0])
   pos=travel(pos,trail[0],available);available-=length
   if(available>=0)trail.shift()
  }
  const moving=distance(pos,start)>.001
  const active=spots.find(s=>!state.flight.collected.includes(s.id)&&distance(pos,spotPos(s.id))<unit*(ring(s.id)?.84:.94))
  if(active?.id!==inside){inside=active?.id??"";hover=0}
  if(!inside)lastLanding=""
  if(inside&&inside!==lastLanding){
   hover+=dt
   const intentional=!moving&&!trail.length&&pointer===undefined&&!keys.size
   const correct=wanted(state.flight).includes(inside)
   if(intentional||(correct&&(ring(inside)||hover>.124||distance(pos,spotPos(inside))<unit*.45))){
    lastLanding=inside
    state.land(inside)
    dirty=true
   }
  }
  if(!state.calm)time+=dt
  if(!moving&&!dirty&&state.calm&&!trail.length)return
  dirty=moving
  pilot.style.left=pos.x+"px";pilot.style.top=pos.y+"px"
  cursor.hidden=!trail.length
  if(trail.length){
   const end=trail[trail.length-1]
   cursor.style.left=end.x+"px";cursor.style.top=end.y+"px"
  }
  wake.setAttribute("points",trail.length?[pos,...trail].map(p=>p.x+","+p.y).join(" "):"")
  const velocity={x:(pos.x-start.x)/Math.max(1,speed*dt),y:(pos.y-start.y)/Math.max(1,speed*dt)}
  graphics?.draw(pos,velocity,time,state.flight.collected,cargo(state.flight).length)
 }
 frame=requestAnimationFrame(tick)
 return {go,refresh:()=>{dirty=true},dispose(){
  controller.abort();observer.disconnect();cancelAnimationFrame(frame);graphics?.dispose()
 }}
}
