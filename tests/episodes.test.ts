import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {choose,restore,selectEpisode,island,story,words,type Scene} from "../app/episode"
import type {Profile} from "../app/models"
import {defaults} from "../app/repository"
import {route,distance,step} from "../app/valley/navigation"
import {blocks,resolve,deadzone,plan} from "../app/valley/movement"

test("offline speech includes every puzzle and every English word",()=>{
 const clips=new Set()
 for(const name of [...words.keys(),...Object.keys(story).map(s=>"say-"+s)]){
  const clip=readFileSync("public/piko/"+name+".wav")
  assert.equal(clip.toString("ascii",0,4),"RIFF")
  assert.equal(clip.readUInt32LE(4),clip.length-8)
  assert(clip.length>8000)
  clips.add(clip.toString("base64"))
 }
 assert.equal(clips.size,44)
})
for(const friend of ["duck","bee"])test("episode 2 with "+friend+" and switching between episodes",()=>{
 let p:Profile=defaults
 function select(second:boolean){p={...p,...selectEpisode(p,second)}}
 function pick(k:string){
  const patch=choose(p,k)
  assert(patch,k)
  p=JSON.parse(JSON.stringify({...p,...patch}))
  assert.deepEqual(restore(p.story),p.story)
 }
 pick("cup")
 select(true)
 pick("bell")
 select(false)
 assert.deepEqual(p.story?.wrong,["cup"])
 select(true)
 assert.equal(choose(p,"bell"),null)
 pick("next")
 assert.equal(choose(p,"dog"),null)
 pick(friend)
 for(const k of [friend==="duck"?"bread":"apple","cup","cake"]){
  pick(k);pick("next")
 }
 assert.equal(p.stars,4)
 assert.equal(p.story?.scene,"party")
 assert.equal(p.days.length,1)
 select(true)
 assert.equal(p.story?.scene,"bell")
 select(false)
 assert.deepEqual(p.story?.wrong,["cup"])
})
test("minor joystick noise cannot move the player",()=>{
 assert.deepEqual(deadzone(.1,.1),{x:0,z:0})
 assert.equal(deadzone(0,1).z,1)
})
test("all auto-walk routes go around scenery at low and high frame rates",()=>{
 for(const scene of Object.keys(story) as Scene[]){
  const goal=route[scene],obs=blocks(goal,island(scene),goal.step<=4)
  for(const x of [-5.5,0,5.5])for(const z of [-32.8,-14,4])for(const dt of [.08,.016]){
   let pos=resolve({x,z},obs)
   const path=plan(pos,goal,obs)
   for(let i=0;i<1000&&distance(pos,goal)>2.8;i++){
    while(path[0]&&distance(pos,path[0])<.045)path.shift()
    assert(path[0],scene)
    const next=path[0]
    pos=resolve(step(pos,(next.x-pos.x)/(4.7*dt),(next.z-pos.z)/(4.7*dt),dt,goal),obs)
    for(const o of obs)assert(distance(pos,o)>=o.r-.005,scene)
   }
   assert(distance(pos,goal)<=2.8,scene+" "+x+" "+z)
  }
 }
})
