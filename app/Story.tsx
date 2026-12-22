import {useRef,useEffect,useState} from "react"
import {ArrowRight,Volume2,RotateCcw,Lightbulb,Check} from "lucide-react"
import {MoonForest} from "./MoonForest"
import {useProfile} from "./repository"
import {Miniature} from "./Depth"
import {Gold} from "./Artwork"
import {chime,speak,stop,unlock} from "./audio"
import {choose,lines,story,restore,start,words,island,islandStart,selectEpisode} from "./episode"
import {route} from "./valley/navigation"
import {shuffle} from "./srsEngine"

export function Story({paused,home,launch,world=false}:{launch:()=>void;paused:boolean;home:()=>void;world?:boolean}){
 const {data,update}=useProfile()
 const {settings:s}=data
 const b=restore(data.story)
 const {scene,solved,wrong,friend}=b
 const node=story[scene]
 const [line,en,result]=lines[scene]
 const target="target" in node?words.get(node.target):undefined
 const [options]=useState(()=>node.kind==="friend"?Object.keys(node.routes):node.kind==="end"?[]:shuffle(node.choices))
 const [locked,setLocked]=useState(s.antiImpulsivityLock&&!solved)
 const heading=useRef<HTMLHeadingElement>(null)
 const next=useRef<HTMLButtonElement>(null)
 const stage=route[scene].step
 const second=island(scene)
 const last=words.get(wrong[wrong.length-1])
 const name=friend==="cat"?"Kucing":"Anjing"
 const recap=second?["bell",friend!,friend==="duck"?"bread":"apple","cup","cake"]:["lamp",friend!,friend==="cat"?"fish":"ball","key","door"]
 const replay=(key:string)=>speak(key,s.speechRate,true)
 useEffect(()=>{
  window.scrollTo(0,0)
  heading.current?.focus({preventScroll:true})
  if(s.speech&&!solved&&node.kind!=="word")replay("say-"+scene)
  return stop
 },[])
 useEffect(()=>{
  if(!s.antiImpulsivityLock){setLocked(false);return}
  const timer=setTimeout(()=>setLocked(false),1000)
  return ()=>clearTimeout(timer)
 },[s.antiImpulsivityLock])
 useEffect(()=>{if(solved)next.current?.focus({preventScroll:true})},[solved])
 function pick(key:string){
  if(paused||(!solved&&locked))return
  const patch=choose(useProfile.getState().data,key)
  if(!patch)return
  stop()
  update(patch)
  if(patch.story?.solved){
   if(s.speech)replay(node.kind==="word"?"say-"+scene:key)
   else if(s.soundEffectsEnabled&&!s.lowStimulationMode){unlock();chime()}
  }else if(patch.story?.wrong.length&&s.speech)replay(key)
 }
 const final=node.kind==="end"
 return <div className="adventure">
  <div className="chapter"><h1 tabIndex={-1} ref={heading}>{world?(final?second?"Pesta dimulai!":"Piko sudah pulang!":"Piko"):second?"Pesta di Pulau Bintang":"Piko dan Pintu Bulan"}</h1>
   <span>{final?"Tamat":stage+" / 5"}</span>
  </div>
  <section className="page">
   {!world&&(second?<div className="beach-card" role="img" aria-label="Pesta di pantai">{friend?words.get(friend)!.visualCue:"🌴"} {final?"🎂":target?.visualCue&&solved?target.visualCue:"🏝️"} {final?"🎉":"🌅"}</div>:<MoonForest state={b}/>)}
   <div className="tale">
    <p>{solved?result:scene==="key"?line.replace("Teman kita","Si "+name):line}</p>
    {final?<><h2 lang="en"><button className="listen" aria-label="Dengarkan Piko" onClick={()=>replay("say-"+scene)}><Volume2/></button>{en}</h2>
     <p>5 kata dalam ceritamu · Ketuk untuk mendengar</p>
     <div className="recap">{recap.map(k=><button key={k} onClick={()=>replay(k)}><b lang="en">{k}</b> {words.get(k)!.indonesian}</button>)}</div>
     {second?<button className="primary next-episode" onClick={launch}>Ke Episode 3 <ArrowRight/></button>:<button className="primary next-episode" onClick={()=>{stop();update(selectEpisode(data,true))}}>Ke Episode 2 <ArrowRight/></button>}
     <button className="quiet" onClick={()=>{stop();update({story:second?islandStart:start})}}><RotateCcw size={21}/>Ulangi Cerita</button>
     <button className="quiet" onClick={home}>Ke Beranda</button></>:
    solved&&target?<div className="discovery" role="status">
     <h2><button className="listen" aria-label="Dengarkan kata" onClick={()=>replay(target.english)}><Volume2/></button>
      <span lang="en">{target.english}</span> = {target.indonesian}</h2>
     {node.kind==="word"&&<p lang="en">{en.replace("___",node.target)}</p>}
     <div className="gain"><Gold size={27}/> +1 bintang</div>
     <button className="primary" ref={next} onClick={()=>pick("next")}>{stage===5?"Lihat Akhir Cerita":"Lanjut"}<ArrowRight/></button>
    </div>:<>
     <h2 lang="en"><button className="listen" aria-label="Dengarkan Piko" onClick={()=>replay("say-"+scene)}><Volume2/></button>
      {node.kind==="picture"?<span>{en.split(node.target)[0]}<em>{node.target}</em>{en.split(node.target)[1]}</span>:en}
     </h2>
     <div className={"picks "+node.kind} role="group" aria-label={node.kind==="friend"?"Pilih teman":"Pilih jawaban"}>
      {options.map(k=>{
       const w=words.get(k)!
       const hint=wrong.length>=2&&k===target?.english
       return <button key={k} disabled={locked||wrong.includes(k)} aria-label={node.kind==="picture"?w.indonesian:k}
        className={hint?"help":""} onClick={()=>pick(k)}>
        {node.kind!=="word"&&<Miniature word={w} depth={s.depth}/>}
        {node.kind!=="picture"&&<b lang="en">{k}</b>}
        {hint&&<Check size={22}/>}
       </button>
      })}
     </div>
     <div className="story-hint" role="status">{last&&target?<><Lightbulb size={20}/><span>{last.english} = {last.indonesian}. {wrong.length>=2?"Pilih yang bertanda centang.":target.clue}</span></>:node.kind==="picture"?"Pilih gambar yang sesuai.":node.kind==="friend"?"Keduanya boleh kamu pilih.":"Pilih kata yang cocok."}</div>
    </>}
   </div>
  </section>
 </div>
}
