import {create} from "../vendor/zustand/react"
import type { Profile } from "./models"
import {readPack} from "./validate"

export const defaults:Profile={stars:0,theme:"animals",days:[],progress:{},settings:{
 antiImpulsivityLock:true,speechRate:1,lowStimulationMode:false,wordsPerSession:5,soundEffectsEnabled:true,speech:true,depth:true
}}
export interface ProfileRepository {load():Profile; save(profile:Profile):void}
const key="focuswords-v1"
const browser:ProfileRepository={
 load(){
  const raw=localStorage.getItem(key)
  if(!raw)return defaults
  const data:Profile=JSON.parse(raw)
  if(!data?.settings||!Array.isArray(data.days)||!data.progress||!Number.isSafeInteger(data.stars))return defaults
  if(data.custom)data.custom=readPack(data.custom)
  const settings={...defaults.settings,...data.settings}
  settings.wordsPerSession=settings.wordsPerSession===3?3:5
  return {...data,settings}
 },
 save(profile){localStorage.setItem(key,JSON.stringify(profile))}
}
export function makeStore(repo:ProfileRepository){
 return create<{data:Profile; volatile:boolean; load:()=>void; update:(patch:Partial<Profile>)=>void}>((set,get)=>({
  data:defaults,volatile:false,
  load(){try{set({data:repo.load()})}catch{set({volatile:true})}},
  update(patch){
   const data={...get().data,...patch}
   try{repo.save(data);set({data,volatile:false})}catch{set({data,volatile:true})}
  }
 }))
}
export const useProfile=makeStore(browser)
