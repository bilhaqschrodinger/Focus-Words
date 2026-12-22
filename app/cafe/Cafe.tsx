"use client"
import {useEffect,useRef,useState,type PointerEvent} from "react"
import {ArrowRight,Check,ChefHat,Hand,House,RotateCcw,Star,Volume2} from "lucide-react"
import {useProfile} from "../repository"
import {chime,speak,stop,unlock} from "../audio"
import {cook,flavors,guests,isFlavor,openCafe,recipe,task,words,type OrderAction,type CafeState,type Task} from "./orders"
import {counter,spot} from "./counter"
import {Seaside,Swirl} from "./Seaside"

type Carry={x:number;y:number}|null
function Diorama({s,calm,depth,over,carry}:{carry:Carry;s:CafeState;calm:boolean;depth:boolean;over:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [flat,fallback]=useState(false)
 const view=useRef({s,calm,over,carry})
 useEffect(()=>{view.current={s,calm,over,carry}},[s,calm,over,carry])
 useEffect(()=>{
  if(!depth)return
  const el=canvas.current!
  let stage:ReturnType<typeof counter>
  try{stage=counter(el);fallback(false)}catch{fallback(true);return}
  let id=0,last=-100,prev:typeof view.current|undefined,w=0,h=0
  function draw(time:number){
   const v=view.current
   if(time-last>=32&&(!v.calm||prev!==v||w!==el.clientWidth||h!==el.clientHeight)){
    w=el.clientWidth;h=el.clientHeight;prev=v
    stage.draw(v.s,v.calm,time/1000,v.over,v.carry)
    last=time
   }
   id=requestAnimationFrame(draw)
  }
  const lost=(e:Event)=>{e.preventDefault();cancelAnimationFrame(id);fallback(true)}
  el.addEventListener("webglcontextlost",lost)
  draw(0)
  return ()=>{cancelAnimationFrame(id);el.removeEventListener("webglcontextlost",lost);stage.dispose()}
 },[depth])
 const parts=recipe(s).slice(0,s.step)
 return <>
  <canvas ref={canvas} hidden={flat||!depth} aria-hidden="true"/>
  {(flat||!depth)&&<div className="cafe-simple" aria-hidden="true">
   <span>{["🐱","🐶","👨‍🍳"][s.guest]}</span>
   <div>{parts.filter(isFlavor).map((f,i)=><i key={f} className={"flat-scoop pos"+(s.guest?i:2)}><Swirl flavor={f}/></i>)}
    {s.pour>0&&<b style={{width:(s.pour*12)+"%"}}/>}
    {s.dots>0&&<em>{"✦ ".repeat([1,2,4].filter(x=>s.dots&x).length)}</em>}
    {parts.includes("cherry")&&<strong>🍒</strong>}
    <div className="flat-cup"/>
   </div>
  </div>}
 </>
}
const icons:Partial<Record<Task,string>>={pour:"🍯",sprinkle:"🌈",cherry:"🍒",serve:"🍨"}
type Drag={id:number;action:OrderAction;x:number;y:number;moved:boolean}
const inside=(el:HTMLElement|null,x:number,y:number,pad=0)=>{
 if(!el)return false
 const r=el.getBoundingClientRect()
 return x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad
}

export function Cafe({paused,calm,home,launch}:{launch:()=>void;paused:boolean;calm:boolean;home:()=>void}){
 const {data,update}=useProfile()
 const s=data.cafe!,settings=data.settings,t=task(s),order=recipe(s),name=guests[s.guest]
 const served=t==="done"||t==="thanks"
 const [ghost,move]=useState<{x:number;y:number;over:boolean;action:OrderAction}|null>(null)
 const [holding,hold]=useState(false)
 const timer=useRef(0),drag=useRef<Drag|null>(null)
 const bowl=useRef<HTMLDivElement>(null),guest=useRef<HTMLDivElement>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const dots=useRef<(HTMLButtonElement|null)[]>([])
 const painter=useRef<{id:number;x:number;y:number}|null>(null)
 function clearPour(){
  clearInterval(timer.current);timer.current=0;hold(false)
 }
 function release(){
  clearPour();drag.current=null;move(null);painter.current=null
 }
 function say(){speak("cafe-"+t,settings.speechRate,true)}
 useEffect(()=>{
  release()
  if(paused)return
  heading.current?.focus({preventScroll:true})
  if(settings.speech)say()
  return stop
 },[t,paused,s.guest])
 useEffect(()=>{
  const reset=()=>release()
  window.addEventListener("blur",reset)
  document.addEventListener("visibilitychange",reset)
  return ()=>{clearInterval(timer.current);window.removeEventListener("blur",reset);document.removeEventListener("visibilitychange",reset)}
 },[])
 function act(a:OrderAction){
  if(paused)return
  const p=useProfile.getState().data
  const patch=cook(p,a)
  if(!patch?.cafe)return
  if(patch.cafe.step!==p.cafe!.step&&a!=="next"&&settings.soundEffectsEnabled&&!calm)chime()
  update(patch)
 }
 function startPour(){
  if(paused||timer.current||t!=="pour")return
  unlock();hold(true);act("pour")
  timer.current=window.setInterval(()=>{
   if(task(useProfile.getState().data.cafe!)!=="pour")return clearPour()
   act("pour")
  },245)
 }
 function draggable(action:OrderAction){
  return {
   onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>{
    if(!e.isPrimary||e.button!==0||drag.current)return
    unlock();e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={action,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
   },
   onPointerMove:(e:PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current
    if(!d||e.pointerId!==d.id)return
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)d.moved=true
    if(d.moved)move({action,x:e.clientX,y:e.clientY,over:inside(action==="serve"?guest.current:bowl.current,e.clientX,e.clientY,16)})
   },
   onPointerUp:(e:PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current
    if(!d||d.id!==e.pointerId)return
    release()
    if((!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<=7)||inside(action==="serve"?guest.current:bowl.current,e.clientX,e.clientY,16))act(action)
   },
   onLostPointerCapture:()=>{if(drag.current)release()},
   onPointerCancel:release,
   onClick:(e:React.MouseEvent)=>{if(e.detail===0)act(action)}
  }
 }
 function brush(e:PointerEvent){
  const start=painter.current
  if(!start||start.id!==e.pointerId)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  // Interpolate quick swipes so a low event rate does not skip the middle star.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10))
  dots.current.forEach((el,i)=>{
   if(!el||s.dots&(1<<i))return
   const r=el.getBoundingClientRect()
   for(let j=1;j<=n;j++){
    const x=start.x+j*dx/n,y=start.y+j*dy/n
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){act(i as 0|1|2);break}
   }
  })
  painter.current={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(paused||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   const k=e.key.toLowerCase()
   if(k==="escape")release()
   if(k==="r")say()
   if(/^[123]$/.test(k)){
    const i=Number(k)-1
    if(isFlavor(t))act(flavors[i])
    if(t==="sprinkle")act(i as 0|1|2)
   }
   if(k==="e"){
    if(t==="pour")startPour()
    if(t==="cherry"||t==="serve")act(t)
    if(t==="thanks")act("next")
   }
  }
  const up=(e:KeyboardEvent)=>{if(e.key.toLowerCase()==="e")clearPour()}
  window.addEventListener("keydown",key);window.addEventListener("keyup",up)
  return ()=>{window.removeEventListener("keydown",key);window.removeEventListener("keyup",up)}
 })
 const tip=isFlavor(t)?(s.misses?"Coba rasa "+words[t][1].toLowerCase()+". ":"")+"Seret es krim ke mangkuk atau ketuk rasanya.":
  t==="sprinkle"?"Usap ketiga bintang atau ketuk satu per satu.":
  t==="pour"?"Tahan tombol sampai penuh atau ketuk beberapa kali.":
  t==="cherry"?"Seret ceri ke es krim atau ketuk ceri.":
  t==="serve"?"Seret mangkuk ke "+name+" atau ketuk Sajikan.":
  t==="done"?"Semua pesanan selesai! Tiga pelanggan, tiga bintang.":name+" suka es krimmu! Ada pelanggan baru."
 return <main className="cafe" data-task={t} inert={paused}>
  <div className="cafe-nav">
   <div><small>EPISODE 05</small><h1>Kafe Es Krim Piko</h1></div>
   <div className="cafe-queue"><ChefHat size={23}/> Pesanan {s.guest+1} / 3</div>
  </div>
  <section className="cafe-shop" aria-label="Meja kafe tepi laut">
   <Seaside/>
   <div className="cafe-table"/>
   <div className="cafe-awning"/>
   <div className="cafe-stage">
    <div className="guest-shadow"/>
    <div className="cafe-shadow"/>
    <Diorama carry={ghost?.action==="serve"?ghost:null} s={s} calm={calm} depth={settings.depth} over={!!ghost?.over&&!calm}/>
    <div className={"cafe-guest"+(ghost?.action==="serve"?" waiting":"")} ref={guest}>
     {served&&<div className="cafe-heart" aria-hidden="true">♥</div>}
     <strong>{name}</strong>
    </div>
    <aside className="cafe-ticket">
     <h3>{served?"Selesai!":"Pesanan "+name}</h3>
     <ol>{order.slice(0,-1).map((part,i)=><li key={i} className={i===s.step?"active":i<s.step?"ready":""}>
      <span>{isFlavor(part)?<Swirl flavor={part}/>:icons[part]}</span>
      <b lang="en">{isFlavor(part)?part:part==="sprinkle"?"Sprinkles":part==="pour"?"Caramel":"Cherry"}</b>
      {i<s.step&&<Check size={17}/>}
     </li>)}</ol>
     <div className="cafe-count">{s.guest+1} / 3</div>
    </aside>
    <div className={"cafe-bowl"+(ghost&&ghost.action!=="serve"?" receiving":"")} ref={bowl}/>
    {t==="serve"&&<button className="carry-dish" aria-label={"Sajikan untuk "+name} {...draggable("serve")}/>}
    {holding&&<div className="caramel-stream" aria-hidden="true"/>}
    {t==="sprinkle"&&<div className="cafe-brush" onPointerDown={e=>{
     if(!e.isPrimary||e.button!==0)return
     painter.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);brush(e)
    }} onPointerMove={brush} onPointerUp={()=>{painter.current=null}} onPointerCancel={()=>{painter.current=null}}>
     {([0,1,2] as const).map(i=>{
      const [x,y]=spot(i,s.guest===2)
      return <button key={i} ref={el=>{dots.current[i]=el}} className={s.dots&(1<<i)?"dusted":""}
       style={{left:"calc(50% + "+x+" * var(--unit))",top:"calc(60% - "+y+" * var(--unit))"}}
       aria-label={"Meses "+(i+1)} aria-keyshortcuts={String(i+1)} aria-pressed={!!(s.dots&(1<<i))} tabIndex={s.dots&(1<<i)?-1:0}
       onClick={()=>act(i)}><Star size={24} fill="#ffda59"/><kbd>{i+1}</kbd></button>
     })}
    </div>}
   </div>
  </section>
  <section className="cafe-tools">
   <div className="cafe-guide">
    <button className="cafe-voice" aria-label="Dengarkan lagi" onClick={say}><Volume2/><kbd>R</kbd></button>
    <div aria-live="polite"><h2 ref={heading} tabIndex={-1} lang="en">{isFlavor(t)?"Scoop the "+t+" ice cream!":words[t][0]}</h2>
    <p>{tip}</p></div>
   </div>
   <div className="cafe-tray">
    {isFlavor(t)&&flavors.map((f,i)=><button key={f} data-flavor={f} className={"cafe-tub "+(s.misses&&f===t?"guided":"")} {...draggable(f)}>
     <Swirl flavor={f}/><span><b lang="en">{f}</b><small>{words[f][1]}</small></span><kbd>{i+1}</kbd>
    </button>)}
    {t==="pour"&&<div className="cafe-pour">
     <button className="cafe-cta" aria-keyshortcuts="E" onPointerDown={e=>{if(e.isPrimary&&e.button===0){e.currentTarget.setPointerCapture(e.pointerId);startPour()}}}
      onPointerUp={clearPour} onLostPointerCapture={clearPour} onPointerCancel={clearPour} onClick={e=>{if(e.detail===0)act("pour")}}>
      🍯 Tuang karamel <kbd>E</kbd></button>
     <div role="progressbar" aria-label="Saus karamel" aria-valuenow={s.pour} aria-valuemin={0} aria-valuemax={6}>
      <i style={{width:s.pour/6*100+"%"}}/><span>{s.pour} / 6</span>
     </div>
    </div>}
    {t==="sprinkle"&&<div className="cafe-swiping"><Hand/> Tabur meses {([1,2,4].filter(x=>s.dots&x)).length} / 3</div>}
    {t==="cherry"&&<button className="cafe-cta" {...draggable("cherry")}>🍒 Taruh ceri <kbd>E</kbd></button>}
    {t==="serve"&&<button className="cafe-cta" {...draggable("serve")}>🍨 Sajikan <kbd>E</kbd></button>}
    {t==="thanks"&&<button className="cafe-cta" onClick={()=>act("next")}>Pelanggan berikutnya <ArrowRight/><kbd>E</kbd></button>}
    {t==="done"&&<>
     <button className="cafe-cta" onClick={()=>update({cafe:openCafe(true)})}><RotateCcw/>Pesanan baru</button>
     <button className="cafe-cta" onClick={launch}>Episode 6 <ArrowRight/></button>
     <button className="cafe-back" onClick={home}><House/> Beranda</button>
    </>}
   </div>
  </section>
  {ghost&&(!settings.depth||ghost.action!=="serve")&&<div className="cafe-float" style={{left:ghost.x,top:ghost.y}}>{ghost.action==="serve"?"🍨":ghost.action==="cherry"?"🍒":<Swirl flavor={ghost.action as typeof flavors[number]}/>}</div>}
 </main>
}
