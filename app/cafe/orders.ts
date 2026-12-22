import type {Profile} from "../models"
import {dayKey,score,shuffle} from "../srsEngine"

export const flavors=["strawberry","vanilla","chocolate"] as const
export type Flavor=typeof flavors[number]
export const paints={strawberry:"#ff86a2",vanilla:"#ffe29a",chocolate:"#975036"}
export const guests=["Mimi","Bobi","Piko"]
export const words={
 strawberry:["Scoop strawberry","Stroberi"],vanilla:["Scoop vanilla","Vanila"],chocolate:["Scoop chocolate","Cokelat"],
 pour:["Pour the caramel sauce","Tuang saus karamel"],sprinkle:["Add some sprinkles","Taburkan meses"],cherry:["Put a cherry on top","Taruh ceri di atas"],
 serve:["Serve the ice cream","Sajikan es krim"],thanks:["Yummy! Thank you!","Enak! Terima kasih!"],done:["We did it!","Kafe Piko sukses!"]
}
export type Task=keyof typeof words
export type CafeState={menu:Flavor[];guest:number;step:number;pour:number;dots:number;misses:number}
export function openCafe(remix=false):CafeState{
 return {menu:remix?shuffle(flavors):[...flavors],guest:0,step:0,pour:0,dots:0,misses:0}
}
export function recipe(s:CafeState):Task[]{
 const [a,b,c]=s.menu
 return s.guest===0?[a,"sprinkle","serve"]:s.guest===1?[b,c,"pour","serve"]:[c,a,b,"pour","sprinkle","cherry","serve"]
}
export function task(s:CafeState):Task{
 return recipe(s)[s.step]??(s.guest===2?"done":"thanks")
}
export const isFlavor=(t:Task):t is Flavor=>flavors.some(f=>f===t)
export function validCafe(s?:CafeState):s is CafeState{
 if(!s||!Array.isArray(s.menu)||s.menu.length!==3||!flavors.every(f=>s.menu.includes(f)))return false
 if(![0,1,2].includes(s.guest)||![s.step,s.pour,s.dots,s.misses].every(n=>Number.isSafeInteger(n)&&n>=0))return false
 const r=recipe(s)
 if(s.step>r.length||s.pour>6||s.dots>7)return false
 const check=(n:number,max:number,t:Task)=>r.slice(0,s.step).includes(t)?n===max:task(s)===t?n<max:n===0
 return check(s.pour,6,"pour")&&check(s.dots,7,"sprinkle")
}
export type OrderAction=Flavor|"pour"|"serve"|"cherry"|"next"|0|1|2
export function cook(profile:Profile,action:OrderAction):Partial<Profile>|null{
 const s=profile.cafe
 if(!validCafe(s))return null
 const t=task(s)
 if(t==="thanks"&&action==="next")return {cafe:{...openCafe(),menu:s.menu,guest:s.guest+1}}
 const next={...s}
 if(t==="pour"&&action==="pour"){
  if(++next.pour<6)return {cafe:next}
 }else if(t==="sprinkle"&&typeof action==="number"&&[0,1,2].includes(action)){
  const bit=1<<action
  if(s.dots&bit)return null
  next.dots|=bit
  if(next.dots!==7)return {cafe:next}
 }else if(isFlavor(t)&&typeof action==="string"&&action!=="next"&&isFlavor(action)){
  if(t!==action)return {cafe:{...s,misses:s.misses+1}}
 }else if(!(t==="serve"&&action==="serve"||t==="cherry"&&action==="cherry"))return null
 next.step++;next.misses=0
 const id="cafe-"+t
 return {cafe:next,stars:profile.stars+(t==="serve"?1:0),
  progress:{...profile.progress,[id]:score(id,profile.progress[id],s.misses)},
  ...(task(next)==="done"?{days:[...new Set([...profile.days,dayKey()])]}:{})}
}
