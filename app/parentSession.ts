export const durations=[15,30,45] as const
export type Minutes=typeof durations[number]
export const sessionKey="focuswords-parent-v1"
export type ParentSession={
 salt:string
 verifier:string
 duration:Minutes
 ends:number
 attempts:number
 retryAt:number
}
export function readSession(raw:string|null):ParentSession|null{
 if(!raw)return null
 try{
  const s=JSON.parse(raw)
  if(!durations.includes(s.duration)||!Number.isSafeInteger(s.ends)||s.ends<=0||
     !Number.isInteger(s.attempts)||s.attempts<0||s.attempts>=5||
     !Number.isSafeInteger(s.retryAt)||s.retryAt<0||
     !/^[a-f0-9]{32}$/.test(s.salt)||!/^[a-f0-9]{64}$/.test(s.verifier))return null
  return s
 }catch{return null}
}
export function remaining(s:ParentSession,now=Date.now()){
 return Math.max(0,Math.min(s.duration*60,Math.ceil((s.ends-now)/1000)))
}
export function formatTime(seconds:number){
 return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":")
}
export function afterMiss(s:ParentSession,now=Date.now()):ParentSession{
 return s.attempts>=4?{...s,attempts:0,retryAt:now+30000}:{...s,attempts:s.attempts+1,retryAt:0}
}
export function validPin(pin:string){return /^[0-9]{6}$/.test(pin)}
const hex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("")
async function derive(pin:string,salt:string){
 const encoder=new TextEncoder()
 const base=await crypto.subtle.importKey("raw",encoder.encode(pin),"PBKDF2",false,["deriveBits"])
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),hash:"SHA-256",iterations:600000},base,256)
 return hex(new Uint8Array(bits))
}
export async function createSession(duration:Minutes,pin:string):Promise<ParentSession>{
 if(!validPin(pin)||!durations.includes(duration))throw Error("Invalid session")
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)))
 const verifier=await derive(pin,salt)
 return {salt,verifier,duration,ends:Date.now()+duration*60000,attempts:0,retryAt:0}
}
export async function checkPin(s:ParentSession,pin:string){
 if(s.retryAt>Date.now()||!validPin(pin))return false
 return (await derive(pin,s.salt))===s.verifier
}
