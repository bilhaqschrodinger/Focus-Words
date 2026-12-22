import {useEffect,useLayoutEffect,useRef,useState} from "react"
import {Check,Lightbulb,Volume2,Send,ArrowRight,RotateCcw,Package,Plane} from "lucide-react"
import {useProfile} from "../repository"
import {words} from "../episode"
import {speak,stop,unlock,chime} from "../audio"
import {advance,cargo,cue,done,earned,maps,names,plots,prompts,restoreFlight,ring,visit,wanted} from "./flight"
import {fly,type InputState} from "./controls"

export function SkyPost({paused,calm,home,launch}:{launch:()=>void;paused:boolean;calm:boolean;home:()=>void}){
 const {data,update}=useProfile()
 const s=data.settings,flight=restoreFlight(data.flight),{stage,collected,errors}=flight
 const prompt=cue(flight),complete=done(flight),last=stage===2
 const [hint,show]=useState(false)
 const [message,setMessage]=useState("")
 const board=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),pilot=useRef<HTMLDivElement>(null)
 const engine=useRef<ReturnType<typeof fly>|null>(null)
 const next=useRef<HTMLButtonElement>(null)
 const say=()=>speak("sky-"+prompt,s.speechRate,true)
 const input=useRef<InputState>({flight,paused,calm,land:()=>{},repeat:say})
 const needed=wanted(flight),load=cargo(flight)
 function land(id:string){
  const profile=useProfile.getState().data
  const before=restoreFlight(profile.flight)
  if(paused||before.stage!==stage||complete)return
  const patch=visit(profile,id)
  if(!patch?.flight)return
  const right=patch.flight.collected.length>before.collected.length
  const name=words.get(id)
  if(!right){
   const help=ring(id)?"Cari huruf "+wanted(before)[0][0]+" dulu.":name!.english+" = "+name!.indonesian+". Coba lagi, ya."
   setMessage(help)
   if(s.speech&&name)speak(name.english,s.speechRate,true)
  }else{
   show(false)
   setMessage("")
   if(s.soundEffectsEnabled&&!calm&&(!s.speech||cue(before)===cue(patch.flight))){unlock();chime()}
  }
  input.current.flight=patch.flight
  if(done(patch.flight))input.current.paused=true
  update(patch)
 }
 useLayoutEffect(()=>{
  Object.assign(input.current,{flight,calm,paused:paused||complete,land,repeat:say})
  engine.current?.refresh()
 })
 useLayoutEffect(()=>{
  if(complete)return
  const el=board.current!
  el.classList.remove("simple")
  const game=fly(el,canvas.current!,pilot.current!,input.current,s.depth)
  engine.current=game
  return ()=>{game.dispose();engine.current=null}
 },[stage,complete,s.depth])
 useEffect(()=>{
  if(s.speech&&!paused)say()
  if(complete)next.current?.focus({preventScroll:true})
  return stop
 },[stage,prompt])
 useEffect(()=>{window.scrollTo(0,0)},[stage])
 const assist=hint||errors>=2
 const log=load.length?load.length===2?"Dua paket sudah masuk. Antar yang paling atas dulu.":stage===2&&collected.length===1?"Satu paket lagi sebelum berangkat.":"Paket sudah di pesawat. Cari pulau penerima.":stage===1&&collected.length?"Huruf terkumpul "+collected.length+" dari 4.":plots[stage]
 const tip=prompt==="ball"?"Lewati cincin sesuai urutan huruf.":load.length&&(stage!==2||collected.length>=2)?"Antar paket paling atas ke penerima.":prompt==="pack"?"Ambil dua bekal. Kamu bebas memilih urutannya.":"Arahkan pesawat ke barang yang disebut Piko."
 const learned=last?["fish","cat","ball","dog","cheese","apple","horse","bear"]:stage===0?["fish","cat"]:["ball","dog"]
 return <main className={"sky-post sky-"+stage+(s.depth?"":" flat-sky")} inert={paused}>
  <section className="air-head">
   <div className="air-title"><small>POS AWAN PIKO · {stage+1}/3</small><h1>{names[stage]}</h1></div>
   <div className="air-order">
    <button onClick={say} aria-label="Dengarkan Piko" aria-keyshortcuts="R" title="R · Dengarkan lagi"><Volume2/></button>
    <div aria-live="polite"><strong lang="en">{prompts[prompt]}</strong><span>{complete?"Paket sudah sampai!":tip}</span></div>
    {!complete&&<button className="air-hint" onClick={()=>show(!hint)} aria-label="Tunjukkan tujuan" aria-pressed={assist}><Lightbulb/></button>}
   </div>
  </section>
  {complete?<section className="air-finish">
    <div className="wing-emblem"><Plane size={48}/></div>
    <h2>{last?"Semua paket sampai!":stage===0?"Kucing sudah kenyang!":"Bola kembali ke anjing!"}</h2>
    <p>{last?"Kuda mendapat apel. Beruang mendapat keju. Piknik bisa dimulai!":plots[stage+1]}</p>
    <strong>★ {earned(flight)} bintang terkumpul</strong>
    <div className="recap">{learned.map(id=><button key={id} onClick={()=>speak(id,s.speechRate,true)}><b lang="en">{id}</b>{words.get(id)!.indonesian}</button>)}</div>
    <button className="primary" ref={next} onClick={()=>{stop();setMessage("");show(false);update({flight:advance(flight)})}}>{last?<><RotateCcw/>Terbang Lagi</>:<>Misi {stage+2}<ArrowRight/></>}</button>
    {last&&<button className="quiet" onClick={launch}>Ke Episode 4 <ArrowRight/></button>}
    <button className="quiet" onClick={home}>Ke Beranda</button>
   </section>:<>
   <div className="airspace" ref={board} role="group" aria-label="Kendalikan pesawat dengan tombol panah, WASD, sentuhan atau mouse">
    <canvas ref={canvas} aria-hidden="true"/>
    <svg aria-hidden="true" className="sky-trail"><polyline fill="none" stroke="white" strokeWidth="4" strokeDasharray="4 10" strokeLinecap="round"/></svg>
    <div className="sky-goal" hidden/>
    {maps[stage].map(({id,x,y})=>{
     const gone=collected.includes(id),letter=ring(id)
     const label=letter?id[0]:words.get(id)!.indonesian
     return <button key={id} data-spot={id} aria-label={label} disabled={gone}
      onKeyDown={e=>{
       if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)engine.current?.go(id)}
      }}
      onClick={e=>{if(e.detail===0)engine.current?.go(id)}}
      className={"sky-spot"+(letter?" letter":"")+(assist&&needed.includes(id)?" guide-spot":"")}
      style={{left:x*100+"%",top:y*100+"%"}}>
      {gone?!letter&&<Check/>:letter?id[0]:<span>{words.get(id)!.visualCue}</span>}
     </button>
    })}
    <div className="sky-pilot" ref={pilot}><span>🛩️</span></div>
   </div>
   <section className="air-strip">
    <div className="air-bag"><Package size={21}/>
     {prompt==="ball"?<div className="air-letters">{"BALL".split("").map((letter,i)=><b key={i} className={i<collected.length?"got":i===collected.length?"current":""}>{letter}</b>)}</div>:
     load.length?<div className="air-load">{[...load].reverse().map(id=><b key={id} lang="en">{words.get(id)!.visualCue} {id}</b>)}</div>:<b>Bagasi kosong</b>}
    </div>
    <div className="air-status" role="status">{message||(assist?"Ikuti lingkaran kuning.":log)}</div>
    <div className="air-help"><Send size={18}/><span>Seret atau ketuk<small>WASD / ↑ ↓ ← → · R untuk suara</small></span></div>
   </section>
  </>}
 </main>
}
