"use client"
import {useEffect,useRef,useState,type CSSProperties} from "react"
import {ArrowRight,Check,Download,House,Music2,Pencil,Play,RotateCcw,Square,Undo2,Volume2,VolumeX} from "lucide-react"
import {useProfile} from "../repository"
import {speak,stop} from "../audio"
import {band,begin,change,tempos,type Action} from "./session"
import {makeStage} from "./stage"
import {wav} from "./music"
import {useBand} from "./useBand"

const paint=(i:number)=>({"--tone":band[i]?.color} as CSSProperties)
function Theater({active,lit,calm,depth}:{active:number;lit:number[];calm:boolean;depth:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [flat,fallback]=useState(false)
 const state=useRef({active,lit,calm})
 useEffect(()=>{state.current={active,lit,calm}},[active,lit,calm])
 useEffect(()=>{
  const el=canvas.current!
  if(!depth)return
  let stage:ReturnType<typeof makeStage>
  try{stage=makeStage(el);fallback(false)}catch{fallback(true);return}
  let id=0,last=-100,previous:typeof state.current|undefined,width=0,height=0
  function loop(t:number){
   const s=state.current
   if(t-last>=32&&(!s.calm||previous?.active!==s.active||previous?.lit!==s.lit||!previous?.calm||width!==el.clientWidth||height!==el.clientHeight)){
    previous=s;width=el.clientWidth;height=el.clientHeight
    stage.draw(s.active,s.lit,t/1000,s.calm);last=t
   }
   id=requestAnimationFrame(loop)
  }
  function lost(e:Event){e.preventDefault();fallback(true);cancelAnimationFrame(id)}
  el.addEventListener("webglcontextlost",lost)
  loop(0)
  return ()=>{cancelAnimationFrame(id);el.removeEventListener("webglcontextlost",lost);stage.dispose()}
 },[depth])
 return <>
  <canvas ref={canvas} hidden={!depth||flat} aria-hidden="true"/>
  {(!depth||flat)&&<div className="paper-band" aria-hidden="true"><b>🎧</b>{band.map(b=><span key={b.key}>{b.symbol}</span>)}</div>}
 </>
}

function download(notes:number[],bpm:number){
 const url=URL.createObjectURL(new Blob([wav(notes,bpm)],{type:"audio/wav"}))
 const a=document.createElement("a")
 a.href=url;a.download="Laguku-bersama-Piko.wav"
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}

export function Concert({paused,calm,home,launch}:{launch:()=>void;paused:boolean;calm:boolean;home:()=>void}){
 const {data,update}=useProfile()
 const s=data.concert!,settings=data.settings
 const {phase,lit,round,matched,notes,tempo,heard,misses}=s
 const lights=phase==="lights",echo=phase==="echo",song=phase==="song",finish=phase==="finish"
 const pattern=s.patterns[round]??[]
 const music=useBand(settings,paused,calm)
 const playing=music.beat>=0
 const [lastPad,remember]=useState(-1)
 const [slot,select]=useState(-1)
 const [reset,confirm]=useState(false)
 const title=useRef<HTMLHeadingElement>(null)
 const level=lights?0:echo?1:2
 const complete=lights?lit.length===4:echo&&round===3
 const hint=echo&&!complete&&misses>0&&heard&&!playing?pattern[matched]:-1
 const featured=music.active>=0?music.active:lights?lastPad:-1
 const names=["Nyalakan panggung","Tiru irama Piko","Ciptakan lagu"]
 const line=lights?"Play all four instruments!":echo?"Listen, then play it back!":song?"Let’s make a song together!":"We did it! What a show!"
 function act(action:Action){
  const patch=change(useProfile.getState().data,action)
  if(patch)update(patch)
 }
 useEffect(()=>{
  remember(-1);select(-1);confirm(false)
  title.current?.focus({preventScroll:true})
  if(settings.speech)speak("band-"+(lights?"light":phase),settings.speechRate,true)
  return stop
 },[phase])
 function tap(i:number){
  if(playing||paused||reset||finish||echo&&(!heard||complete))return
  music.tap(i,lights);remember(i)
  act({type:"play",pad:i,slot:slot>=0?slot:undefined})
  select(-1)
 }
 function listen(){
  if(playing){music.halt();return}
  if(echo&&!complete)music.play(pattern,settings.speechRate===1?48:38,true,()=>act({type:"heard"}))
  if(song||finish){
   select(-1)
   music.play(notes,tempo,false,()=>{if(song&&notes.length===8)act({type:"performed"})})
  }
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(paused||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
   if(e.key==="Escape"){music.halt();confirm(false);return}
   if(reset)return
   if(/^[1-4]$/.test(e.key)){e.preventDefault();tap(Number(e.key)-1)}
   if(e.key.toLowerCase()==="r"&&!lights&&!complete){e.preventDefault();listen()}
  }
  window.addEventListener("keydown",key)
  return ()=>window.removeEventListener("keydown",key)
 })
 const tip=complete?lights?"Semua lampu menyala!":"Hebat! Tiga pola selesai.":
  lights?featured<0?"Piko mau pentas! Nyalakan lampu dengan tiap alat musik.":"Mainkan alat yang belum menyala.":
  echo?playing?"Dengar dan lihat urutannya.":!heard?round?"Bagus! Dengarkan pola berikutnya.":"Dengarkan contoh dari Piko.":hint>=0?"Coba "+band[hint].key+" untuk nada ini.":"Sekarang giliranmu. Tiru urutannya!":
  playing?"Lagu ciptaanmu sedang dimainkan.":finish?"Piko dan teman-teman menari mengikuti lagumu!":
  slot>=0?"Pilih alat untuk mengganti nada "+(slot+1)+".":notes.length===8?"Ketuk nada untuk mengubahnya atau tekan Mainkan.":"Mainkan 8 nada bebas. Ketuk nada untuk menggantinya."
 const track=echo?pattern:notes
 return <main className="concert" inert={paused}>
  <div className="gig-top">
   <div><small>EPISODE 04</small><h1 ref={title} tabIndex={-1}>Konser Cahaya Piko</h1></div>
   <div className="gig-road" aria-label={"Misi "+(level+1)+" dari 3"}>{names.map((name,i)=><span key={name} title={name} className={level===i?"now":level>i?"past":""}>{level>i||finish?<Check/>:i+1}</span>)}</div>
  </div>
  <section className="theater" aria-label="Panggung Piko">
   <div className="gig-drape" aria-hidden="true"/><div className="gig-drape right" aria-hidden="true"/>
   <div className="gig-deck" aria-hidden="true"/>
   <div className="gig-inner">
    {band.map((b,i)=><div key={i} aria-hidden="true" className={"gig-beam "+(music.active===i?"hot":lit.includes(i)?"on":"")} style={{...paint(i),left:(i*25)+"%"}}/>)}
    <Theater active={music.active} lit={lit} calm={calm} depth={settings.depth}/>
    <div className="gig-pads">
     {band.map(({key,meaning},i)=><button key={key} data-pad={i} style={paint(i)}
      className={(music.active===i?"hot ":hint===i?"hint ":"")+(lit.includes(i)?"lit":"")}
      disabled={playing||reset||finish||echo&&(!heard||complete)}
      aria-label={key+", "+meaning+", tombol "+(i+1)} aria-keyshortcuts={String(i+1)}
      onClick={()=>tap(i)}>
      <span><kbd>{i+1}</kbd><b lang="en">{key}</b>{lights&&lit.includes(i)&&<Check size={18}/>}</span>
     </button>)}
    </div>
   </div>
  </section>
  <section className="gig-desk">
   <div className="gig-sheet">
    <div className="gig-line">
     <button className="gig-sound" aria-label={music.muted?"Nyalakan musik":"Bisukan musik"} aria-pressed={music.muted} onClick={music.toggle}>{music.muted?<VolumeX/>:<Volume2/>}</button>
     <div><h2>{finish?"Konser selesai":names[level]} <strong>{lights?lit.length+"/4":echo?"Pola "+Math.min(round+1,3)+"/3":notes.length+"/8"}</strong></h2>
     <p aria-live="polite">{tip}</p></div>
    </div>
    {lights?<div className="gig-say">
     {featured>=0?<span><b lang="en">{band[featured].key}</b> · {band[featured].meaning}</span>:<span lang="en">{line}</span>}
     <div className="gig-lamps">{band.map((b,i)=><i key={i} className={lit.includes(i)?"on":""} style={paint(i)}>{lit.includes(i)?<Check size={16}/>:i+1}</i>)}</div>
    </div>:!complete&&<div className={"gig-track "+(echo?"gig-echo":"")} aria-label={echo?"Pola Piko":"Laguku"}>
     {Array.from({length:echo?track.length:8},(_,j)=>{
      const i=track[j],visible=i!==undefined&&(!echo||j<matched||playing&&j<=music.beat||hint>=0&&j===matched)
      return <button key={j} disabled={!song||playing||!visible} style={paint(visible?i:-1)} onClick={()=>select(j===slot?-1:j)}
       className={(visible?"filled ":"")+(music.beat===j||!playing&&(slot>=0?slot===j:echo?heard&&matched===j:notes.length===j)?"current":"")}
       aria-label={"Nada "+(j+1)+(visible?" "+band[i].key:"")}>
       {visible?<><span>{band[i].symbol}</span><small lang="en">{band[i].key}</small></>:j+1}
      </button>
     })}
    </div>}
    <div className="gig-actions">
     {complete?<button className="gig-go advance" onClick={()=>{music.halt();act({type:"next"})}}>{lights?"Tiru irama":"Buat lagu"}<ArrowRight/></button>:
      lights?<div className="gig-key"><Music2 size={19}/>Ketuk alat<span>atau tekan 1–4</span></div>:
      reset?<><span>Mulai dari awal dan hapus lagu ini?</span><button onClick={()=>confirm(false)}>Batal</button><button onClick={()=>{music.halt();update({concert:begin(),concertAwarded:false})}}>Mulai ulang</button></>:
      <>
       {song&&<>
        <label><span>Tempo</span><select aria-label="Tempo" disabled={playing} value={tempo} onChange={e=>act({type:"tempo",value:Number(e.target.value)})}>
         {tempos.map((t,i)=><option key={t} value={t}>{["Pelan","Sedang","Cepat"][i]}</option>)}
        </select></label>
        <button className="undo" disabled={playing||!notes.length} onClick={()=>{select(-1);act({type:"undo"})}}><Undo2 size={19}/>Hapus akhir</button>
       </>}
       {echo&&<span className="echo-text" lang="en">{line}</span>}
       <button className="gig-go listen-button" disabled={!echo&&!notes.length} onClick={listen} aria-keyshortcuts="R">
        {playing?<><Square size={16} fill="currentColor"/>Stop</>:<><Play size={18} fill="currentColor"/>{echo?heard?"Dengar lagi":"Dengarkan":finish?"Putar lagi":notes.length===8?"Mainkan":"Coba"}</>}<kbd>R</kbd>
       </button>
       {finish&&!playing&&<>
        <button onClick={()=>download(notes,tempo)}><Download size={19}/>Simpan WAV</button>
        <button className="remix" onClick={()=>act({type:"edit"})}><Pencil size={18}/>Edit</button>
        <button onClick={()=>confirm(true)}><RotateCcw size={18}/>Ulangi misi</button>
        <button onClick={launch}>Episode 5 <ArrowRight size={18}/></button>
        <button onClick={home} aria-label="Ke beranda"><House size={19}/></button>
       </>}
      </>}
    </div>
   </div>
  </section>
 </main>
}
