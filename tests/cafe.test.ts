import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {defaults} from "../app/repository"
import type {Profile} from "../app/models"
import {cook,flavors,isFlavor,openCafe,recipe,task,validCafe,words,type OrderAction} from "../app/cafe/orders"

function doAction(p:Profile,a:OrderAction){
 const patch=cook(p,a)
 assert.ok(patch?.cafe,"unexpected rejection "+a)
 const next:Profile=JSON.parse(JSON.stringify({...p,...patch}))
 assert.ok(validCafe(next.cafe))
 return next
}
test("all six cafe menus can resume between gestures and award only for delivery",()=>{
 for(const a of flavors)for(const b of flavors){
  if(a===b)continue
  const c=flavors.find(f=>f!==a&&f!==b)!
  let p:Profile={...defaults,cafe:{...openCafe(),menu:[a,b,c]},stars:16}
  for(let guest=0;guest<3;guest++){
   assert.equal(p.cafe!.guest,guest)
   const steps=recipe(p.cafe!)
   assert.equal(steps.filter(isFlavor).length,guest+1)
   for(const t of steps){
    assert.equal(t,task(p.cafe!))
    assert.equal(p.stars,16+guest)
    assert.equal(cook(p,"next"),null)
    if(t!=="serve")assert.equal(cook(p,"serve"),null)
    if(t==="sprinkle"){
     for(const i of [2,0,1] as const){
      p=doAction(p,i)
      assert.equal(cook(p,i),null)
     }
    }else if(t==="pour"){
     for(let i=0;i<6;i++){
      assert.equal(p.cafe!.pour,i)
      p=doAction(p,"pour")
     }
     assert.equal(cook(p,"pour"),null)
    }else if(isFlavor(t)||t==="serve"||t==="cherry")p=doAction(p,t)
   }
   assert.equal(cook(p,"serve"),null)
   assert.equal(p.stars,17+guest)
   if(guest<2)p=doAction(p,"next")
  }
  assert.equal(task(p.cafe!),"done")
  assert.equal(p.days.length,1)
  assert.equal(Object.keys(p.progress).length,7)
  assert.equal(cook(p,"next"),null)
 }
})
test("wrong flavor retains the cup and only scores when corrected",()=>{
 const start={...defaults,cafe:{...openCafe(),guest:1}}
 const first=doAction(start,"vanilla")
 const wrong=doAction(first,"strawberry")
 assert.equal(wrong.cafe!.step,1)
 assert.equal(wrong.cafe!.misses,1)
 assert.deepEqual(first.progress,wrong.progress)
 const fixed=doAction(wrong,"chocolate")
 assert.equal(fixed.progress["cafe-chocolate"].totalMistakes,1)
 assert.equal(fixed.cafe!.misses,0)
 assert.equal(task(fixed.cafe!),"pour")
})
test("unavailable tools and corrupt cafe saves cannot skip steps",()=>{
 const s=openCafe()
 for(const action of ["next","serve","pour","cherry",0,1,2] as const)assert.equal(cook({...defaults,cafe:s},action),null)
 assert.equal(cook(defaults,"strawberry"),null)
 for(const patch of [{step:-1},{step:4},{guest:7},{dots:1},{step:1,dots:7},{pour:2},{step:2,dots:0},{misses:NaN},{menu:s.menu.slice(1)},{menu:[flavors[0],flavors[0],flavors[1]]}]){
  assert.equal(validCafe({...s,...patch}),false)
 }
 for(let i=0;i<10;i++)assert.ok(validCafe(openCafe(true)))
})
test("every cafe prompt has an embedded local English recording",()=>{
 for(const name of Object.keys(words)){
  const clip=readFileSync("public/piko/cafe-"+name+".wav")
  assert.equal(clip.toString("ascii",0,4),"RIFF")
  assert.equal(clip.toString("ascii",8,12),"WAVE")
  assert(clip.length>20000)
 }
})
