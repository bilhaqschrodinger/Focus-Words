import {words} from "../episode"
import {score,dayKey} from "../srsEngine"
import type {Profile} from "../models"

export type Spot={id:string;x:number;y:number}
export type Flight={stage:number;collected:string[];errors:number}
export const fresh:Flight={stage:0,collected:[],errors:0}
export const names=["Pos pertama","Cincin huruf","Bekal piknik"]
export const plots=[
 "Angin menerbangkan paket dari kantor pos! Bantu Piko mengantar ikan untuk kucing.",
 "Label bola milik anjing terurai. Terbang menembus cincin untuk menyusun BALL.",
 "Ada dua paket dalam satu pesawat. Pilih urutan muat. Paket teratas turun lebih dulu."
]
export const maps:Spot[][]=[
 [{id:"cat",x:.72,y:.19},{id:"dog",x:.28,y:.19},{id:"fish",x:.17,y:.71},{id:"book",x:.5,y:.8},{id:"cake",x:.83,y:.71}],
 [{id:"L1",x:.18,y:.73},{id:"B",x:.23,y:.21},{id:"A",x:.75,y:.71},{id:"L2",x:.78,y:.22},{id:"dog",x:.5,y:.22}],
 [{id:"bear",x:.22,y:.2},{id:"horse",x:.78,y:.2},{id:"cheese",x:.82,y:.73},{id:"apple",x:.18,y:.73},{id:"egg",x:.5,y:.82}]
]
export const ring=(id:string)=>/^(B|A|L1|L2)$/.test(id)
export const done=(s:Flight)=>s.collected.length===[2,5,4][s.stage]
export const earned=(s:Flight)=>[0,2,4][s.stage]+(s.stage===1?Math.max(0,s.collected.length-3):s.collected.length)
export function wanted(s:Flight):string[]{
 const c=s.collected,n=c.length
 if(done(s))return []
 if(s.stage===0)return [n?"cat":"fish"]
 if(s.stage===1){
  if(n===2||n===3)return ["L1","L2"].filter(k=>!c.includes(k))
  return [n===0?"B":n===1?"A":"dog"]
 }
 if(n<2)return ["cheese","apple"].filter(k=>!c.includes(k))
 return [c[3-n]==="cheese"?"bear":"horse"]
}
export function cargo(s:Flight){
 const n=s.collected.length
 if(done(s))return []
 if(s.stage===0)return n?["fish"]:[]
 if(s.stage===1)return n===4?["ball"]:[]
 return s.collected.slice(0,Math.min(n,4-n))
}
export function restoreFlight(value?:Flight):Flight{
 if(!value||![0,1,2].includes(value.stage)||!Array.isArray(value.collected)||!Number.isSafeInteger(value.errors)||value.errors<0)return fresh
 const state={stage:value.stage,collected:[] as string[],errors:value.errors}
 for(const id of value.collected){
  if(!wanted(state).includes(id))return fresh
  state.collected.push(id)
 }
 return state
}
export function cue(s:Flight){
 const ids=wanted(s),id=ids[0]
 if(!id)return s.stage===2?"done":"win"
 if(ring(id))return "ball"
 return ids.length===2?"pack":id
}
export const prompts:Record<string,string>={
 fish:"Pick up the fish!",cat:"Take the fish to the cat!",ball:"Fly through the rings!",dog:"Take the ball to the dog!",
 pack:"Pack the cheese and the apple!",cheese:"Pick up the cheese!",apple:"Pick up the apple!",
 horse:"Take the apple to the horse!",bear:"Take the cheese to the bear!",win:"Great flying!",done:"We did it!"
}
export function visit(profile:Profile,id:string):Partial<Profile>|null{
 const s=restoreFlight(profile.flight)
 if(done(s)||s.collected.includes(id)||!maps[s.stage].some(p=>p.id===id))return null
 if(!wanted(s).includes(id))return {flight:{...s,errors:s.errors+1}}
 const flight={...s,collected:[...s.collected,id]}
 const word=ring(id)?flight.collected.length===4?"ball":null:id
 if(!word)return {flight}
 const w=words.get(word)!
 const result:Partial<Profile>={flight:{...flight,errors:0},stars:profile.stars+1,
  progress:{...profile.progress,[w.id]:score(w.id,profile.progress[w.id],s.errors)}}
 if(done(flight)&&flight.stage===2)result.days=[...new Set([...profile.days,dayKey()])]
 return result
}
export function advance(s:Flight):Flight{
 return done(s)?{...fresh,stage:(s.stage+1)%3}:s
}
export type Point={x:number;y:number}
export function travel(p:Point,target:Point,limit:number):Point{
 const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)
 return d<=limit?target:{x:p.x+dx*limit/d,y:p.y+dy*limit/d}
}
