import {useEffect,useRef,useState} from "react"
import {Rotate3D,Hand,RotateCcw,ChevronLeft,ChevronRight,Volume2} from "lucide-react"
import type {Pack,VocabWord} from "../models"
import {speak,stop} from "../audio"
import {Miniature} from "../Depth"
import {attachToy} from "./touch"

export function Toy({word,calm,paused,compact=false}:{word:VocabWord;calm:boolean;paused:boolean;compact?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 const toy=useRef<ReturnType<typeof attachToy>|null>(null)
 const [pull,setPull]=useState(false)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  if(!ref.current||failed)return
  try{
   toy.current=attachToy(ref.current,word.themeId,word.english,calm,()=>setFailed(true))
   toy.current.mode(pull)
  }catch{setFailed(true)}
  return ()=>{toy.current?.destroy();toy.current=null}
 },[word.id,calm,failed])
 useEffect(()=>{if(paused)toy.current?.clear()},[paused])
 function select(stretch:boolean){
  toy.current?.mode(stretch)
  setPull(stretch)
 }
 if(failed)return <div className="visual" role="img" aria-label={word.indonesian}><Miniature depth word={word}/></div>
 return <div className={"visual toy theme-"+word.themeId+(compact?" small":"")} role="group" aria-label={word.indonesian}>
 <div ref={ref} className="model" tabIndex={0} role="application" aria-roledescription="model 3D"
  aria-label={word.indonesian+". Gunakan tombol panah untuk "+(pull?"menarik":"memutar")+". Tekan Home untuk kembali ke posisi awal."}/>
 {!compact&&<><div className="toy-tools" role="group" aria-label="Gerakan objek">
 <div className="modes">
 <button aria-pressed={!pull} onClick={()=>select(false)}><Rotate3D size={21}/>Putar</button>
 <button aria-pressed={pull} onClick={()=>select(true)}><Hand size={20}/>Tarik</button>
 </div>
 <button className="restore" title="Posisi awal" aria-label="Kembali ke posisi awal" onClick={()=>{select(false);toy.current?.reset()}}><RotateCcw size={21}/></button>
 </div>
 <p className="gesture" aria-live="polite">{pull?"Tarik pelan, lalu lepas.":"Geser mainan untuk memutar."}</p></>}
 </div>
}

export function Explorer({pack,calm,rate,paused}:{pack:Pack;calm:boolean;rate:number;paused:boolean}){
 const [index,setIndex]=useState(0)
 const word=pack.words[index]
 function shift(delta:number){
  stop()
  setIndex((index+delta+pack.words.length)%pack.words.length)
 }
 useEffect(()=>{return stop},[])
 return <main className="explorer">
 <div className="explore-name" aria-live="polite" aria-atomic="true">
 <div><h1 lang="en">{word.english}</h1><p>{word.indonesian}</p></div>
 <button className="speaker" aria-label="Dengarkan kata" onClick={()=>speak(word.english,rate,true)}><Volume2 size={26}/></button>
 </div>
 <Toy key={word.id} word={word} calm={calm} paused={paused}/>
 <div className="browse">
 <button className="icon" aria-label="Mainan sebelumnya" onClick={()=>shift(-1)}><ChevronLeft/></button>
 <span>{index+1} dari {pack.words.length}</span>
 <button className="icon" aria-label="Mainan berikutnya" onClick={()=>shift(1)}><ChevronRight/></button>
 </div>
 </main>
}