import test from "node:test"
import assert from "node:assert/strict"
import {step,route,distance} from "../app/valley/navigation"
import {story} from "../app/episode"

test("all 3D waypoints reachable from every edge, even at low frame rates",()=>{
 assert.deepEqual(Object.keys(route).sort(),Object.keys(story).sort())
 for(const goal of Object.values(route))for(const x of [-5.5,5.5])for(const z of [4,-32.8]){
  let pos={x,z}
  for(let n=0;n<150&&distance(pos,goal)>2.8;n++){
   pos=step(pos,goal.x-pos.x,goal.z-pos.z,.1,goal)
  }
  assert(distance(pos,goal)<=2.8,goal.label)
 }
})
test("speed is consistent across frame rates and diagonals",()=>{
 for(const hz of [30,60,144])for(const x of [0,1]){
  let pos={x:0,z:0}
  for(let n=0;n<hz;n++)pos=step(pos,x,-1,1/hz,route.door)
  assert(Math.abs(distance(pos,{x:0,z:0})-4.7)<.001)
 }
})
test("camera corridor and stand-off distance hold under sustained input",()=>{
 let pos={x:0,z:0}
 for(let n=0;n<500;n++)pos=step(pos,1,1,.5,route.key)
 assert.deepEqual(pos,{x:5.5,z:4})
 for(let n=0;n<500;n++)pos=step(pos,-1,-1,.5,route.key)
 assert.deepEqual(pos,{x:-5.5,z:-32.8})
 const goal=route.lamp
 const close=step({x:goal.x,z:goal.z+1.3},0,-1,.1,goal)
 assert(distance(goal,close)>=1.249)
})
