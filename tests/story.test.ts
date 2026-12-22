import {test} from "node:test"
import assert from "node:assert/strict"
import {choose,lines,words,restore,start,story,type Scene} from "../app/episode"
import {defaults} from "../app/repository"
import type {Profile} from "../app/models"

test("all scenes have valid lines, vocabulary and a path to the ending",()=>{
 const seen=new Set<Scene>()
 function walk(scene:Scene,path:Scene[]){
  assert(!path.includes(scene))
  seen.add(scene)
  const node=story[scene]
  assert(node && lines[scene][0] && lines[scene][1])
  if(node.kind==="end")return
  if(node.kind==="friend"){
   for(const [key,to] of Object.entries(node.routes)){assert(words.has(key));walk(to,[...path,scene])}
  }else{
   assert(node.choices.includes(node.target))
   assert.equal(new Set(node.choices).size,3)
   for(const key of node.choices)assert(words.has(key))
   walk(node.next,[...path,scene])
  }
 }
 walk("lamp",[]);walk("bell",[])
 assert.equal(seen.size,Object.keys(story).length)
})
for(const friend of ["cat","dog"] as const)test(friend+" path survives reload and awards each solved word once",()=>{
 let p:Profile=defaults
 function pick(k:string){
  const patch=choose(p,k)
  assert(patch)
  p=JSON.parse(JSON.stringify({...p,...patch}))
  assert.deepEqual(restore(p.story),p.story)
 }
 pick("cup")
 assert.equal(choose(p,"cup"),null)
 assert.equal(choose(p,"next"),null)
 pick("lamp")
 assert.equal(choose(p,"lamp"),null)
 assert.equal(p.progress["home-lamp"].totalMistakes,1)
 pick("next")
 pick(friend)
 assert.equal(p.story?.friend,friend)
 for(const key of [friend==="cat"?"fish":"ball","key","door"]){
  pick(key);pick("next")
 }
 assert.equal(p.story?.scene,"end")
 assert.equal(p.stars,4)
 assert.equal(p.days.length,1)
 assert.equal(choose(p,"next"),null)
})
test("old profiles and broken bookmarks recover",()=>{
 assert.equal(restore(defaults.story),start)
 assert.equal(restore({...start,scene:"ball",friend:"cat"}),start)
 assert.equal(restore({...start,wrong:["lamp"]}),start)
})
