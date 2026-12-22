import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {defaults} from "../app/repository"
import {band,begin,change,playable,tempos,type Action} from "../app/concert/session"
import {mix,hz,wav} from "../app/concert/music"
import type {Profile} from "../app/models"

function step(profile:Profile,action:Action):Profile{
 const patch=change(profile,action)
 assert.ok(patch)
 const next=JSON.parse(JSON.stringify({...profile,...patch}))
 assert(playable(next.concert))
 return next
}
function lights(){
 let p:Profile={...defaults,concert:begin()}
 assert.equal(change(p,{type:"next"}),null)
 for(const pad of [2,1,0,3]){
  p=step(p,{type:"play",pad})
  assert.equal(change(p,{type:"play",pad}),null)
 }
 assert.equal(p.stars,4)
 return step(p,{type:"next"})
}
test("concert guards invalid input and impossible saved sessions",()=>{
 const s=begin()
 for(const bad of [{tempo:0},{phase:"finish" as const},{round:2},{lit:[2,2]},{notes:[5]},{patterns:[[1,2]]},{matched:-1},{phase:"echo" as const}]){
  assert.equal(playable({...s,...bad}),false)
 }
 assert.equal(change({...defaults,concert:s},{type:"play",pad:4}),null)
 assert.equal(change(defaults,{type:"heard"}),null)
})
test("echo needs a demonstration, keeps the matched prefix, and records recovery",()=>{
 let p=lights()
 const [a,b]=p.concert!.patterns[0]
 assert.equal(change(p,{type:"play",pad:a}),null)
 p=step(p,{type:"heard"})
 p=step(p,{type:"play",pad:a})
 p=step(p,{type:"play",pad:a})
 assert.equal(p.concert!.matched,1)
 assert.equal(p.concert!.misses,1)
 p=step(p,{type:"heard"})
 p=step(p,{type:"play",pad:b})
 assert.equal(p.stars,5)
 assert.equal(p.concert!.round,1)
 assert.equal(p.concert!.heard,false)
 assert.equal(Object.values(p.progress).reduce((n,q)=>n+q.totalMistakes,0),1)
})
test("all concert missions resume, a remix cannot earn the same finale twice",()=>{
 let p=lights()
 for(const phrase of p.concert!.patterns){
  p=step(p,{type:"heard"})
  for(const pad of phrase)p=step(p,{type:"play",pad})
 }
 assert.equal(p.stars,7)
 assert.equal(Object.keys(p.progress).length,4)
 p=step(p,{type:"next"})
 assert.equal(change(p,{type:"performed"}),null)
 assert.equal(change(p,{type:"tempo",value:480}),null)
 p=step(p,{type:"tempo",value:78})
 for(let i=0;i<8;i++)p=step(p,{type:"play",pad:i%4})
 assert.equal(change(p,{type:"play",pad:1}),null)
 p=step(p,{type:"play",pad:2,slot:0})
 p=step(p,{type:"undo"})
 p=step(p,{type:"play",pad:3})
 assert.deepEqual(p.concert!.notes,[2,1,2,3,0,1,2,3])
 p=step(p,{type:"performed"})
 assert.equal(p.stars,8);assert.equal(p.days.length,1)
 assert.equal(change(p,{type:"performed"}),null)
 p=step(p,{type:"edit"})
 p=step(p,{type:"play",pad:0,slot:1})
 p=step(p,{type:"performed"})
 assert.equal(p.stars,8);assert.equal(p.concert!.tempo,78)
 assert.equal(p.concert!.phase,"finish")
})
test("four unique sounds and eight recorded Piko cues are available offline",()=>{
 const samples=band.map((_,i)=>mix([i],100))
 assert.equal(new Set(samples.map(a=>a[753])).size,4)
 for(const key of [...band.map(b=>b.key),"light","echo","song","finish"]){
  const f=readFileSync("public/piko/band-"+key+".wav")
  assert.equal(f.toString("ascii",0,4),"RIFF")
  assert(f.length>8000)
 }
})
test("rendered WAV uses the same complete audio as stage playback at every tempo",()=>{
 const notes=[1,2,3,0,0,1,1,2]
 for(const tempo of tempos){
  const b=Buffer.from(wav(notes,tempo)),pcm=mix(notes,tempo,true)
  assert.equal(b.toString("ascii",8,12),"WAVE")
  assert.equal(b.readUInt32LE(24),hz)
  assert.equal(b.readUInt32LE(40),b.length-44)
  assert.equal(b.length,44+pcm.length*2)
  let peak=0
  pcm.forEach((n,i)=>{
   peak=Math.max(peak,Math.abs(n))
   assert.equal(b.readInt16LE(44+i*2),Math.round(n*32767)||0)
  })
  assert(peak>.25&&peak<.77)
 }
})
