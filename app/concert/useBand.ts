import {useEffect,useRef,useState} from "react"
import {musicContext,speak,stop} from "../audio"
import {hz,mix} from "./music"
import {band} from "./session"
import type {AdhdSettings} from "../models"

export function useBand(settings:AdhdSettings,paused:boolean,calm:boolean){
 const [active,light]=useState(-1)
 const [beat,mark]=useState(-1)
 const [muted,mute]=useState(false)
 const frame=useRef(0),timer=useRef(0),audio=useRef<AudioBufferSourceNode|null>(null)
 const running=useRef(false)
 function cancel(){
  running.current=false
  cancelAnimationFrame(frame.current)
  clearTimeout(timer.current)
  audio.current?.stop()
  audio.current=null
  stop()
 }
 function halt(){
  cancel();light(-1);mark(-1)
 }
 useEffect(()=>{
  if(paused)halt()
  const hide=()=>{if(document.hidden)halt()}
  document.addEventListener("visibilitychange",hide)
  return ()=>{document.removeEventListener("visibilitychange",hide);cancel()}
 },[paused])
 function render(notes:number[],tempo:number,backing:boolean,duck:boolean){
  const ctx=muted?undefined:musicContext()
  if(!ctx)return
  const samples=mix(notes,tempo,backing)
  const clip=ctx.createBuffer(1,samples.length,hz)
  clip.getChannelData(0).set(samples)
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  gain.gain.value=(calm?.48:.88)*(duck?.48:1)
  source.buffer=clip
  source.connect(gain).connect(ctx.destination)
  audio.current=source
  const start=ctx.currentTime
  source.start(start)
  return {ctx,start}
 }
 function tap(pad:number,name:boolean){
  if(running.current||paused)return
  cancel()
  const say=name&&settings.speech
  render([pad],100,false,say)
  if(say)speak("band-"+band[pad].key,settings.speechRate,true)
  light(pad)
  timer.current=window.setTimeout(()=>light(-1),calm?600:420)
 }
 function play(notes:number[],tempo:number,demo:boolean,complete:()=>void){
  if(!notes.length||paused||running.current)return
  cancel()
  running.current=true
  const say=demo&&settings.speech
  const sound=render(notes,tempo,!demo,say)
  const start=performance.now()
  let last=-1
  function tick(){
   if(!running.current)return
   const elapsed=sound&&sound.ctx.state==="running"?sound.ctx.currentTime-sound.start:(performance.now()-start)/1000
   const index=Math.min(notes.length-1,Math.floor(elapsed*tempo/60))
   if(index!==last){
    const pad=notes[index]
    last=index;mark(index);light(pad)
    if(say)speak("band-"+band[pad].key,settings.speechRate,true)
   }
   if(elapsed>=60*notes.length/tempo+(demo?0:.56)){
    halt();complete();return
   }
   frame.current=requestAnimationFrame(tick)
  }
  tick()
 }
 return {tap,play,beat,active,halt,muted,toggle:()=>{halt();mute(!muted)}}
}
