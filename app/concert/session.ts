import type {Profile} from "../models"
import {dayKey,score,shuffle} from "../srsEngine"

export const band=[
 {key:"drum",meaning:"Drum",color:"#ff786e",symbol:"🥁"},
 {key:"guitar",meaning:"Gitar",color:"#54dfc3",symbol:"🎸"},
 {key:"piano",meaning:"Piano",color:"#a997ff",symbol:"🎹"},
 {key:"bell",meaning:"Lonceng",color:"#ffd254",symbol:"🔔"}
] as const
export const tempos=[78,100,124] as const
export type Session={
 phase:"lights"|"echo"|"song"|"finish"
 lit:number[]
 patterns:number[][]
 round:number
 matched:number
 heard:boolean
 misses:number
 notes:number[]
 tempo:number
}
export function begin():Session{
 const order=shuffle([0,1,2,3])
 return {phase:"lights",lit:[],patterns:[order.slice(0,2),[order[2],order[3],order[0]],shuffle(order)],round:0,matched:0,heard:false,misses:0,notes:[],tempo:100}
}
function valid(a:number[]):boolean{
 return Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<4)
}
export function playable(s?:Session):s is Session{
 if(!s||!["lights","echo","song","finish"].includes(s.phase)||!valid(s.lit)||new Set(s.lit).size!==s.lit.length||!valid(s.notes)||s.notes.length>8||!tempos.some(t=>t===s.tempo))return false
 if(!Array.isArray(s.patterns)||s.patterns.length!==3||!s.patterns.every((p,i)=>valid(p)&&p.length===i+2&&new Set(p).size===p.length))return false
 if(![0,1,2,3].includes(s.round)||typeof s.heard!=="boolean"||!Number.isInteger(s.misses)||s.misses<0||!Number.isInteger(s.matched)||s.matched<0)return false
 if(s.phase==="lights")return s.round===0&&s.matched===0&&!s.notes.length
 if(s.lit.length!==4)return false
 if(s.phase==="echo")return !s.notes.length&&(s.round===3?s.matched===0:s.matched<s.patterns[s.round].length)
 return s.round===3&&s.matched===0&&(s.phase!=="finish"||s.notes.length===8)
}
export type Action={type:"next"|"heard"|"undo"|"performed"|"edit"}|{type:"play";pad:number;slot?:number}|{type:"tempo";value:number}
export function change(p:Profile,action:Action):Partial<Profile>|null{
 const s=p.concert
 if(!playable(s))return null
 const patch=(values:Partial<Session>,award=false):Partial<Profile>=>({concert:{...s,...values},...(award?{stars:p.stars+1}:{})})
 if(action.type==="next"){
  if(s.phase==="lights"&&s.lit.length===4)return patch({phase:"echo"})
  if(s.phase==="echo"&&s.round===3)return patch({phase:"song"})
 }
 if(action.type==="heard"&&s.phase==="echo"&&s.round<3)return patch({heard:true})
 if(action.type==="edit"&&s.phase==="finish")return patch({phase:"song"})
 if(action.type==="tempo"&&s.phase==="song"&&tempos.some(t=>t===action.value))return patch({tempo:action.value})
 if(action.type==="undo"&&s.phase==="song"&&s.notes.length)return patch({notes:s.notes.slice(0,-1)})
 if(action.type==="performed"&&s.phase==="song"&&s.notes.length===8){
  return {...patch({phase:"finish"},!p.concertAwarded),concertAwarded:true,days:[...new Set([...p.days,dayKey()])]}
 }
 if(action.type!=="play"||!valid([action.pad]))return null
 const pad=action.pad
 if(s.phase==="lights"){
  if(s.lit.includes(pad))return null
  return patch({lit:[...s.lit,pad]},true)
 }
 if(s.phase==="echo"&&s.heard&&s.round<3){
  const phrase=s.patterns[s.round]
  if(pad!==phrase[s.matched])return patch({misses:s.misses+1})
  const complete=s.matched+1===phrase.length
  const id=band[pad].key==="bell"?"home-bell":"concert-"+band[pad].key
  const answer=complete?patch({matched:0,misses:0,round:s.round+1,heard:false},true):patch({matched:s.matched+1,misses:0})
  return {...answer,progress:{...p.progress,[id]:score(id,p.progress[id],s.misses)}}
 }
 if(s.phase==="song"){
  const i=action.slot??s.notes.length
  if(!Number.isInteger(i)||i<0||i>s.notes.length||i>=8)return null
  const notes=s.notes.slice();notes[i]=pad
  return patch({notes})
 }
 return null
}
