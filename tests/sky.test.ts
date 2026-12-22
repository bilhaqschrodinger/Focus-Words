import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {defaults} from "../app/repository"
import type {Profile} from "../app/models"
import {fresh,advance,cargo,cue,done,earned,maps,restoreFlight,travel,visit,wanted} from "../app/sky/flight"

test("all four flight routes survive resume, including both L rings and both stacking orders",()=>{
 const clips=new Set<string>()
 for(const letters of [["L1","L2"],["L2","L1"]])for(const fruitFirst of [false,true]){
  let p:Profile={...defaults,flight:fresh}
  for(const route of [["fish","cat"],["B","A",...letters,"dog"],fruitFirst?["apple","cheese","bear","horse"]:["cheese","apple","horse","bear"]]){
   for(const id of route){
    const f=restoreFlight(p.flight)
    assert.deepEqual(f,p.flight)
    clips.add(cue(f))
    assert(wanted(f).includes(id))
    const patch=visit(p,id)
    assert(patch)
    p=JSON.parse(JSON.stringify({...p,...patch}))
    assert.equal(visit(p,id),null)
    assert.equal(p.stars,earned(p.flight!))
    if(p.flight!.stage===2&&p.flight!.collected.length===2)assert.deepEqual(cargo(p.flight!),route.slice(0,2))
   }
   clips.add(cue(p.flight!))
   assert(done(p.flight!))
   assert.equal(visit(p,"egg"),null)
   assert.deepEqual(cargo(p.flight!),[])
   p.flight=advance(p.flight!)
  }
  assert.equal(p.stars,8)
  assert.equal(Object.keys(p.progress).length,8)
  assert.equal(p.days.length,1)
  assert.deepEqual(p.flight,fresh)
 }
 assert.equal(clips.size,11)
 for(const clip of clips){
  const file=readFileSync("public/piko/sky-"+clip+".wav")
  assert.equal(file.toString("ascii",0,4),"RIFF")
  assert.equal(file.readUInt32LE(4)+8,file.length)
 }
})
test("wrong landings do not take packages or block retries",()=>{
 const p:Profile={...defaults,flight:{stage:2,collected:["apple","cheese"],errors:0}}
 const patch=visit(p,"horse")
 assert.deepEqual(patch?.flight,{...p.flight,errors:1})
 assert.equal(patch?.stars,undefined)
 assert.deepEqual(cargo(patch!.flight!),["apple","cheese"])
 const success=visit({...p,...patch},"bear")
 assert.equal(success?.progress?.["animals-bear"].totalMistakes,1)
 assert.deepEqual(cargo(success!.flight!),["apple"])
 assert.deepEqual(wanted(success!.flight!),["horse"])
 assert.equal(visit(p,"unknown"),null)
})
test("impossible saves reset safely, movement stops exactly at a target",()=>{
 assert.equal(restoreFlight({stage:1,collected:["A"],errors:0}),fresh)
 assert.equal(restoreFlight({stage:2,collected:["apple","apple"],errors:0}),fresh)
 for(const map of maps)for(const target of map){
  let pos={x:.5,y:.49}
  for(let tick=0;tick<120;tick++)pos=travel(pos,target,.01)
  assert.deepEqual(pos,target)
 }
})
