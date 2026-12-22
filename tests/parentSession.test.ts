import test from "node:test"
import assert from "node:assert/strict"
import {afterMiss,checkPin,createSession,durations,formatTime,readSession,remaining,validPin} from "../app/parentSession"
test("parent timer uses exactly 15, 30 or 45 minutes and survives restoration",async()=>{
 for(const n of durations){
  const now=Date.now(),s=await createSession(n,"071324")
  assert(s.ends>=now+n*60000&&s.ends<=Date.now()+n*60000)
  const saved=JSON.stringify(s)
  assert(!saved.includes('"071324"'))
  assert.deepEqual(readSession(saved),s)
  assert.equal(formatTime(remaining(s,now)),n+":00")
  assert.equal(remaining(s,s.ends-1),1)
  assert.equal(remaining(s,s.ends),0)
  assert.equal(remaining(s,s.ends+20000),0)
  assert.equal(formatTime(remaining(s,s.ends-91000)),"01:31")
  assert.equal(readSession(JSON.stringify({...s,duration:20})),null)
 }
})
test("session-specific PIN checks, leading zeroes and cooldown survive reload",async()=>{
 const s=await createSession(15,"012345"),other=await createSession(15,"012345")
 assert.notEqual(s.verifier,other.verifier)
 assert.equal(await checkPin(s,"123450"),false)
 assert.equal(await checkPin(s,"012345"),true)
 let x=s
 const now=Date.now()
 for(let n=0;n<5;n++)x=afterMiss(x,now)
 assert.equal(x.retryAt,now+30000)
 assert.equal(await checkPin(readSession(JSON.stringify(x))!,"012345"),false)
 assert.equal(await checkPin({...x,retryAt:now},"012345"),true)
 assert.equal(await checkPin({...s,ends:now-10000},"012345"),true)
})
test("malformed PINs and invalid session metadata are rejected",async()=>{
 for(const bad of ["1234","1234567","abcdef","12 456","abcd56",""]){
  assert(!validPin(bad));await assert.rejects(createSession(30,bad))
 }
 for(const raw of ["","bad","{}","null",null])assert.equal(readSession(raw),null)
})
