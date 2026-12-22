import {useEffect,useRef,useState} from "react"
import {Compass,Footprints,MessageCircle,ChevronDown,ChevronLeft,ChevronRight,ChevronUp,X,MapPin} from "lucide-react"
import {useProfile} from "./repository"
import {Story} from "./Story"
import {restore,island,story} from "./episode"
import {stop} from "./audio"
import {route} from "./valley/navigation"
import {run,type WorldState} from "./valley/game"

export function Valley({paused,calm,home,launch}:{paused:boolean;calm:boolean;home:()=>void;launch:()=>void}){
 const {data}=useProfile()
 const b=restore(data.story)
 const goal=route[b.scene]
 const canvas=useRef<HTMLCanvasElement>(null),pin=useRef<HTMLButtonElement>(null),stick=useRef<HTMLButtonElement>(null)
 const engine=useRef<ReturnType<typeof run>|null>(null)
 const [active,interact]=useState("")
 const [near,reachable]=useState(false)
 const [failed,fallback]=useState(false)
 const [loading,loadingSet]=useState(true)
 const final=story[b.scene].kind==="end"
 const open=active===b.scene||b.solved||final
 const state=useRef<WorldState>({book:b,calm,talking:open,paused,speak:()=>{}})
 useEffect(()=>{
  Object.assign(state.current,{book:b,calm,talking:open,paused:paused||open,speak:()=>interact(b.scene)})
 },[b,open,calm,paused])
 useEffect(()=>{
  if(failed)return
  const el=canvas.current!
  function lost(){fallback(true)}
  el.addEventListener("webglcontextlost",lost)
  try{
   engine.current=run(el,pin.current!,stick.current!,state.current,reachable)
   loadingSet(false)
  }catch(error){console.warn("FocusWords 3D",error);fallback(true)}
  return ()=>{el.removeEventListener("webglcontextlost",lost);engine.current?.close();engine.current=null}
 },[failed])
 useEffect(()=>{
  if(!open)return
  function close(e:KeyboardEvent){
   if(!paused&&e.key==="Escape"&&!b.solved&&!final){stop();interact("")}
  }
  window.addEventListener("keydown",close)
  return ()=>window.removeEventListener("keydown",close)
 },[open,paused,b.solved,final])
 if(failed)return <><p role="status" className="flat-message">WebGL 2 tidak tersedia. Cerita berlanjut dalam 2D.</p><Story key={b.scene} launch={launch} home={home} paused={paused}/></>
 return <main className="valley">
  <canvas ref={canvas} aria-label="Bergerak dengan WASD atau tombol panah. Tekan E untuk menuju misi dan berinteraksi."/>
  {loading&&<div className="loading-forest">Menyiapkan petualangan…</div>}
  <div className="map-controls" hidden={open||loading} inert={paused||open}>
   <div className="task" aria-live="polite">
    <div><MapPin size={17}/> {island(b.scene)?"PULAU BINTANG":"LEMBAH BULAN"} <span>{goal.step} / 5</span></div>
    <h1>{goal.label}</h1>
    <div className="steps">{[1,2,3,4,5].map(n=><i key={n} className={n<=goal.step?"golden":""}/>)}</div>
   </div>
   <button className="pin" aria-label={"Tujuan • "+goal.label} ref={pin} onClick={()=>engine.current?.go()}><span>!</span><ChevronDown size={24} strokeWidth={4}/></button>
   <button className="stick" ref={stick} aria-label="Geser untuk berjalan" tabIndex={-1}>
    <ChevronUp/><ChevronLeft/><ChevronDown/><ChevronRight/><i/>
   </button>
   <div className="travel-tips"><b>WASD / ↑↓←→</b> Jalan <span/> Geser kamera <span/> <b>R</b> Atur ulang</div>
   <div className="travel">
    <button className="reorient" aria-keyshortcuts="R" title="R · Atur ulang kamera" aria-label="Atur ulang kamera" onClick={()=>engine.current?.center()}><Compass size={26}/></button>
    <button className="visit" aria-keyshortcuts="E" onClick={()=>engine.current?.go()}>
     {near?<MessageCircle/>:<Footprints/>}<span><small>Tekan <kbd>E</kbd> atau ketuk</small>{near?goal.action:"Ke tujuan"}</span>
    </button>
   </div>
  </div>
  {open&&<div className="conversation">
   <div className="talkbox">
    {!b.solved&&!final&&<button className="exit-talk" aria-keyshortcuts="Escape" aria-label="Kembali menjelajah" onClick={()=>{stop();interact("")}}><kbd>Esc</kbd> <X size={21}/></button>}
    <Story key={b.scene} launch={launch} world home={home} paused={paused}/>
   </div>
  </div>}
 </main>
}
