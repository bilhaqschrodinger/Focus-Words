"use client"
import {useEffect,useRef,useState} from "react"
import {ArrowRight,Check,GitFork,House,Lightbulb,Play,RotateCcw,RotateCw,Square,Ticket,TrainFront,Undo2,Volume2} from "lucide-react"
import {useProfile} from "../repository"
import {chime,speak,stop,unlock} from "../audio"
import {keys,isSwitch,lines,railMove,solve,trace,type Result} from "./network"
import {trainModel} from "./engine"
import {MapArt} from "./MapArt"

const failures={gap:"Rel belum tersambung. Putar rel kuning lalu coba lagi.",detour:"Salah stasiun. Ubah arah rel bercabang.",key:"Kastel terkunci. Lewati kunci emas dulu."}
const stories=["Mimi menunggu di seberang sungai. Dua relnya berputar saat badai.","Bobi sudah membawa bola. Ia menunggu Piko di tepi laut.","Jalur tercepat melewati gerbang yang terkunci. Coba rute atas."]
const learned=[["Bridge · Jembatan","Farm · Peternakan"],["Track · Rel","Beach · Pantai"],["Key · Kunci","Castle · Kastel"]]
const tips=["Ketuk rel kuning untuk memutarnya.","Ketuk rel bercabang untuk memilih arah. Garis putus-putus berarti jalur mati.","Atur dua percabangan dan sambungkan jalur kunci."]
function Vehicle({path,brake,depth,calm,running,parked,pause,finish,onKey}:{path:string;brake:number;depth:boolean;calm:boolean;running:boolean;parked:boolean;pause:boolean;finish:()=>void;onKey:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),engine=useRef<ReturnType<typeof trainModel>|null>(null)
 const route=useRef<SVGPathElement>(null),flat=useRef<SVGGElement>(null)
 const distance=useRef(0)
 const [fallback,setFallback]=useState(false)
 const handlers=useRef({finish,onKey})
 useEffect(()=>{handlers.current={finish,onKey}})
 useEffect(()=>{
  const el=canvas.current!
  if(!depth)return
  const lost=(e:Event)=>{e.preventDefault();setFallback(true)}
  try{engine.current=trainModel(el);setFallback(false)}catch{setFallback(true)}
  el.addEventListener("webglcontextlost",lost)
  return ()=>{el.removeEventListener("webglcontextlost",lost);engine.current?.dispose();engine.current=null}
 },[depth])
 useEffect(()=>{
  const p=route.current!,len=p.getTotalLength()
  let id=0,prev=0,key=false
  function show(d:number){
   const point=p.getPointAtLength(d)
   const a=p.getPointAtLength(Math.max(0,d-1)),b=p.getPointAtLength(Math.min(len,d+1))
   const angle=Math.atan2(b.y-a.y,b.x-a.x)
   if(!fallback&&depth)engine.current?.draw(point.x,point.y,angle,d)
   flat.current?.setAttribute("transform","translate("+point.x+" "+point.y+") rotate("+angle*180/Math.PI+")")
   if(running&&!key&&Math.hypot(point.x-420,point.y-60)<35){key=true;handlers.current.onKey()}
  }
  if(!running)distance.current=parked?Math.max(0,len-85):0
  show(distance.current)
  function step(now:number){
   const end=Math.max(0,len-brake)
   const speed=calm?170:254
   if(prev)distance.current=Math.min(end,distance.current+Math.min(90,now-prev)*speed/1000)
   prev=now
   show(distance.current)
   if(distance.current>=end){handlers.current.finish();return}
   id=requestAnimationFrame(step)
  }
  if(running&&!pause)id=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(id)
 },[running,path,brake,parked,pause,calm,depth,fallback])
 return <>
  <canvas className="rail-vehicle" ref={canvas} hidden={!depth||fallback} aria-hidden="true"/>
  <svg className="rail-flat" viewBox="0 0 840 480" aria-hidden="true">
   <path ref={route} d={path} fill="none"/>
   <g ref={flat} visibility={depth&&!fallback?"hidden":"visible"}>
    <rect x="-50" y="-23" width="100" height="46" rx="10" fill="#243d54"/>
    <rect x="-13" y="-19" width="54" height="38" rx="8" fill="#178f8a"/>
    <circle cx="25" r="12" fill="#303146" stroke="#ffdc70" strokeWidth="5"/>
    <rect x="-49" y="-28" width="44" height="56" rx="9" fill="#ef4d44" stroke="#8f2943" strokeWidth="4"/>
    <path d="M-18 -18V18" stroke="#fef4dc" strokeWidth="9"/>
   </g>
  </svg>
 </>
}

export function Railway({paused,calm,home}:{paused:boolean;calm:boolean;home:()=>void}){
 const {data,update}=useProfile(),s=data.rail!,prefs=data.settings
 const line=lines[s.level],ids=keys(line),trip=trace(line,s.turns)
 const [moving,drive]=useState(false),[picked,pick]=useState(false)
 const [hidden,hide]=useState(false)
 useEffect(()=>{
  const change=()=>{hide(document.hidden);if(document.hidden)stop()}
  document.addEventListener("visibilitychange",change)
  return ()=>document.removeEventListener("visibilitychange",change)
 },[])
 const [report,tell]=useState<Exclude<Result,"win">|null>(null)
 const [hint,show]=useState<number|null>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const last=s.level===2
 const cue=s.arrived?last?"done":"win":line.goal
 const voice=(word:string)=>speak("rail-"+word,prefs.speechRate,true)
 useEffect(()=>{
  if(paused)return
  heading.current?.focus({preventScroll:true})
  if(prefs.speech&&!moving)voice(cue)
  return stop
 },[cue,paused])
 function act(action:Parameters<typeof railMove>[1]){
  const patch=railMove(useProfile.getState().data,action)
  if(patch)update(patch)
 }
 function clear(){
  drive(false);pick(false);tell(null);show(null);stop()
 }
 function edit(a:number|"undo"|"reset"|"next"){
  if(moving||paused)return
  clear();act(a)
 }
 function depart(){
  if(paused)return
  if(s.arrived){edit("next");return}
  if(moving){clear();return}
  unlock();clear();drive(true)
 }
 function finish(){
  drive(false);act("finish")
  if(trip.result!=="win"){
   tell(trip.result);pick(false)
   if(prefs.speech)voice(trip.result)
  }else if(!calm&&prefs.soundEffectsEnabled)chime()
 }
 function requestHint(){
  if(paused||moving||s.arrived)return
  tell(null);show(solve(line,s.turns).moves[0]??-1)
 }
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||paused)return
   const k=e.key.toLowerCase()
   if(k==="escape")clear()
   if(k==="e")depart()
   if(k==="r")voice(cue)
   if(k==="h")requestHint()
   if(k==="z"&&!s.arrived)edit("undo")
   if(!s.arrived&&/^[1-5]$/.test(k)&&ids[+k-1]!==undefined)edit(ids[+k-1])
  }
  window.addEventListener("keydown",key)
  return ()=>window.removeEventListener("keydown",key)
 })
 const message=s.arrived?last?"Kastel terbuka! Tiga perjalanan selesai.":s.level?"Piko tiba di pantai!":"Piko sampai di peternakan!":
  moving?picked&&last?"Kunci didapat! Menuju kastel.":"Kereta melaju…":
  report?failures[report]:hint===-1?"Jalur siap! Jalankan kereta.":hint!==null?"Ketuk rel nomor "+(ids.indexOf(hint)+1)+" sekali.":tips[s.level]
 return <main className="railway" inert={paused}>
  <div className="rail-top"><span><TrainFront/></span><div><small>EPISODE 06</small><h1>Kereta Piko</h1></div></div>
  <div className="rail-layout">
   <section className="rail-field" aria-label="Peta jalur kereta">
    <div className="rail-board">
     <MapArt s={s} hint={hint??-1} picked={picked||s.arrived}/>
     {ids.map((i,j)=>{
      const branch=isSwitch(line.controls[i])
      return <button key={i} style={{left:i%7*100/7+"%",top:Math.floor(i/7)*25+"%"}}
       className={"rail-piece"+(hint===i?" advised":"")} disabled={moving||s.arrived}
       data-rail={i} aria-keyshortcuts={String(j+1)} aria-label={(branch?"Alihkan":"Putar")+" rel "+(j+1)+", arah "+line.controls[i][s.turns[j]]}
       onClick={()=>edit(i)}><span>{branch?<GitFork/>:<RotateCw/>}{j+1}</span></button>
     })}
     {report==="gap"&&<svg viewBox="0 0 840 480" className="rail-flat" aria-hidden="true">
      <defs><marker id="rail-warning" viewBox="0 0 44 44" refX="22" refY="22" markerWidth="44" markerHeight="44" markerUnits="userSpaceOnUse"><circle cx="22" cy="22" r="19" fill="#ac3d28" stroke="white" strokeWidth="4"/><text x="22" y="33" fontSize="32" textAnchor="middle" fontWeight="1000" fill="white">!</text></marker></defs>
      <path d={trip.path} fill="none" stroke="transparent" markerEnd="url(#rail-warning)"/>
     </svg>}
     <Vehicle brake={trip.brake} path={trip.path} depth={prefs.depth} calm={calm} pause={paused||hidden} running={moving} parked={s.arrived} finish={finish} onKey={()=>pick(true)}/>
    </div>
   </section>
   <section className="rail-ticket">
    <div className="rail-stub"><Ticket/>Misi {s.level+1} / 3
     <div>{lines.map((l,i)=><span key={l.goal} className={i<s.level||i===s.level&&s.arrived?"stamped":i===s.level?"current":""}>{i<s.level||i===s.level&&s.arrived?<Check/>:i+1}</span>)}</div>
    </div>
    <div className="rail-order">
     <div><h2 lang="en" tabIndex={-1} ref={heading}>{s.arrived?last?"The castle is open!":"We made it!":line.en}</h2>
     <p>{s.arrived?message:line.id}</p></div>
     <button className="rail-speak" aria-label="Dengarkan lagi" onClick={()=>voice(cue)}><Volume2/><kbd>R</kbd></button>
    </div>
    {!s.arrived&&<div className="rail-note" aria-live="polite"><p>{stories[s.level]}</p><strong>{message}</strong></div>}
    {s.arrived&&<div className="rail-words">{learned[s.level].map(word=><span key={word}><Check size={17}/>{word}</span>)}</div>}
    <div className="rail-btns">
     {!s.arrived&&<div className="rail-tools">
      <button disabled={moving||!s.undo.length} onClick={()=>edit("undo")} aria-label="Urungkan" title="Urungkan (Z)"><Undo2/>Urungkan</button>
      <button disabled={moving} onClick={()=>edit("reset")} title="Atur ulang"><RotateCcw/>Ulang</button>
      <button disabled={moving} onClick={requestHint} title="Petunjuk (H)"><Lightbulb/>Petunjuk</button>
     </div>}
     <button className="rail-go" onClick={depart}>{s.arrived?last?<><RotateCcw/>Main lagi</>:<>Misi berikutnya<ArrowRight/></>:moving?<><Square fill="currentColor"/>Berhenti</>:<><Play fill="currentColor"/>Jalankan</>}<kbd>E</kbd></button>
     {s.arrived&&<button className="rail-home" onClick={home}><House/>Beranda</button>}
    </div>
   </section>
  </div>
 </main>
}
