import {useState,type PointerEvent} from "react"
import type {VocabWord} from "./models"
import {Scene} from "./Artwork"

declare global {
  interface Window {focusArt?:Record<string,string>}
}

function asset(id:string){
  const packed=typeof window!=="undefined" && window.focusArt?.[id]
  return packed || "/clay/"+id+".webp"
}

export function Miniature({word,depth}:{word:VocabWord;depth:boolean}){
  const [failed,setFailed]=useState(false)
  if(!depth||failed||word.themeId.startsWith("custom-"))return <>{word.visualCue}</>
  return <img className="miniature" src={asset(word.english)} alt="" draggable={false} onError={()=>setFailed(true)}/>
}

export function ThemeCover({id}:{id:string}){
  const [failed,setFailed]=useState(false)
  if(failed)return <Scene id={id}/>
  return <span className={"scene cover cover-"+id} aria-hidden="true">
    <img src={asset(id)} alt="" draggable={false} onError={()=>setFailed(true)}/>
  </span>
}

// Only the theme picker follows the mouse. Never move a target during a question.
export function tilt(event:PointerEvent<HTMLButtonElement>){
  if(event.pointerType!=="mouse"||event.buttons!==0)return
  const card=event.currentTarget
  const box=card.getBoundingClientRect()
  const center=(value:number)=>Math.min(1,Math.max(-1,value*2-1))
  const x=center((event.clientX-box.left)/box.width)
  const y=center((event.clientY-box.top)/box.height)
  card.style.setProperty("--pitch",(-y*3.6).toFixed(2)+"deg")
  card.style.setProperty("--yaw",(x*4.8).toFixed(2)+"deg")
  card.style.setProperty("--spot-x",Math.round((x+1)*50)+"%")
  card.style.setProperty("--spot-y",Math.round((y+1)*50)+"%")
}

export function flatten(event:PointerEvent<HTMLButtonElement>){
  for(const key of ["--pitch","--yaw","--spot-x","--spot-y"])event.currentTarget.style.removeProperty(key)
}