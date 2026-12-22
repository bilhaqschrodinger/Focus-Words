import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {defaults} from "../app/repository"
import type {Profile} from "../app/models"
import {initial,keys,lines,railMove,solve,trace,validRail} from "../app/rail/network"

function step(p:Profile,a:Parameters<typeof railMove>[1]):Profile{
 const patch=railMove(p,a)
 assert.ok(patch)
 const next=JSON.parse(JSON.stringify({...p,...patch}))
 assert(validRail(next.rail))
 return next
}
test("each railway puzzle has a single solved board, increasing minimum moves and hints from every state",()=>{
 let previous=0
 for(const [level,line] of lines.entries()){
  const result=solve(line,initial(level).turns)
  console.log(line.goal,result.moves.length,"minimum moves,",result.explored,"states explored")
  assert(result.moves.length>previous)
  previous=result.moves.length
  const boards=keys(line).reduce<number[][]>((all,k)=>all.flatMap(a=>line.controls[k].map((_,i)=>[...a,i])),[[]])
  assert.equal(boards.filter(turns=>trace(line,turns).result==="win").length,1)
  for(const turns of boards){
   let p:Profile={...defaults,rail:{...initial(level),turns}}
   for(const move of solve(line,turns).moves)p=step(p,move)
   assert.equal(trace(line,p.rail!.turns).result,"win")
  }
 }
})
test("rail undo restores board, history and score for 1,000 moves",()=>{
 let seed=3734
 for(let j=0;j<1000;j++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const level=seed%3,ids=keys(lines[level])
  const p=step({...defaults,rail:initial(level)},ids[(seed>>>9)%ids.length])
  assert.deepEqual(step(step(p,ids[(seed>>>17)%ids.length]),"undo"),p)
 }
})
test("broken path, wrong station and locked castle are recoverable, restart and replay never double award",()=>{
 let p:Profile={...defaults,rail:initial()}
 for(const [level,line] of lines.entries()){
  if(level===2)p=step(p,19)
  assert.equal(trace(line,p.rail!.turns).result,["gap","detour","key"][level])
  p=step(p,"finish")
  assert.equal(p.stars,level)
  p=step(p,"reset")
  assert.equal(p.rail!.tries,1)
  for(const id of solve(line,p.rail!.turns).moves)p=step(p,id)
  p=step(p,"finish")
  assert.equal(p.stars,level+1)
  assert.equal(railMove(p,"finish"),null)
  assert.equal(railMove(p,"undo"),null)
  p=step(p,"next")
 }
 assert.deepEqual(p.rail,initial())
 assert.equal(Object.keys(p.progress).length,6)
 assert.equal(p.days.length,1)
})
test("invalid railway saves rejected, every voice available offline",()=>{
 for(const change of [{level:-1},{level:9},{turns:[0]},{turns:[0,4]},{undo:[[0,-1]]},{arrived:true},{tries:-1}]){
  assert(!validRail({...initial(),...change}))
 }
 for(const name of ["gap","detour","key","farm","beach","castle","win","done"]){
  const f=readFileSync("public/piko/rail-"+name+".wav")
  assert.equal(f.toString("ascii",0,4),"RIFF")
  assert(f.length>10000)
 }
})
