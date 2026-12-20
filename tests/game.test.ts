import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {themes} from "../app/content"
import {deck,lettersFor,pickWords,requeue,score,streak} from "../app/srsEngine"
import {readPack} from "../app/validate"
import {defaults,makeStore} from "../app/repository"
import {draft} from "../authoring/gemini"
const all=themes.flatMap(t=>t.words)
const sample=themes[0].words.slice(0,5)
test("3 x 10 unique bilingual words with different MP3 clips",()=>{
 assert.equal(themes.length,3)
 assert.equal(new Set(all.map(w=>w.english)).size,30)
 const sounds=new Set()
 for(const t of themes){
  assert.equal(t.words.length,10)
  assert.equal(new Set(t.words.map(w=>w.indonesian)).size,10)
  for(const w of t.words){
    assert.match(w.english,/^[a-z]{2,6}$/)
    assert(w.clue&&w.exampleSentenceEn&&w.exampleSentenceId)
    assert.match(w.visualCue,/\p{Extended_Pictographic}/u)
    const file=readFileSync("public/voice/"+w.english+".mp3")
    assert(file.length>4000&&file[0]===255)
    sounds.add(file.toString("base64"))
  }
 }
 assert.equal(sounds.size,30)
})
test("each word gets all three tasks and repeated letters work",()=>{
 for(const n of [3,5]){
  const cards=deck(sample.slice(0,n))
  assert.equal(new Set(cards.map(c=>c.id)).size,3*n)
  for(const w of sample.slice(0,n))assert.deepEqual(cards.filter(c=>c.wordId===w.id).map(c=>c.exerciseType),["introduce","match_meaning","spell_word"])
 }
 for(const w of all){
  const input=w.english.slice(w.english.length>=5?1:0)
  const tiles=lettersFor(w.english)
  assert.deepEqual([...tiles].sort(),[...input].sort())
  if(new Set(input).size>1)assert.notEqual(tiles.join(""),input)
 }
})
test("due reviews mix with new words and previous round is avoided when possible",()=>{
 const words=themes[0].words
 const id=words[0].id
 const data={[id]:score(id,undefined,0,0)}
 const picks=pickWords(words,data,5,86400001)
 assert.equal(picks.filter(w=>w.id===id).length,1)
 assert.equal(new Set(picks).size,5)
 assert(pickWords(words,{},5,0,sample.map(w=>w.id)).every(w=>!sample.includes(w)))
})
test("two other cards before every first retry, including the last card",()=>{
 for(const n of [3,5]){
  const words=sample.slice(0,n)
  const cards=deck(words)
  for(let i=n;i<cards.length;i++){
   const c=cards[i],rest=cards.slice(i+1)
   const q=requeue(c,rest,words,{})
   assert(q.slice(0,2).every(x=>x.wordId!==c.wordId))
   assert.equal(q[2].wordId,c.wordId)
   assert(rest.every(x=>q.includes(x)))
   for(const retry of q.filter(x=>x.review))assert.equal(requeue(retry,rest,words,{}),rest)
  }
 }
})
test("mistake history, mastery bounds and date intervals",()=>{
 let p=score("cat",undefined,2,0)
 assert.equal(p.totalMistakes,2);assert.equal(p.totalAttempts,3)
 assert.equal(p.masteryLevel,0);assert.equal(Date.parse(p.nextReviewAt),600000)
 for(let i=0;i<9;i++)p=score("cat",p,0,0)
 assert.equal(p.masteryLevel,5);assert.equal(p.correctStreak,9)
 assert.equal(Date.parse(p.nextReviewAt),14*86400000)
})
test("local streak across year boundary and skipped dates",()=>{
 const days=["2025-12-31","2026-01-01","2026-01-01"]
 assert.equal(streak(days,new Date(2026,0,1)),2)
 assert.equal(streak(days,new Date(2026,0,2)),2)
 assert.equal(streak(days,new Date(2026,0,3)),0)
})
test("repository restoration and storage unavailable",()=>{
 let saved=defaults
 const repo={load:()=>saved,save:(p:typeof defaults)=>{saved=p}}
 makeStore(repo).getState().update({stars:8})
 const second=makeStore(repo);second.getState().load()
 assert.equal(second.getState().data.stars,8)
 const third=makeStore({...repo,save:()=>{throw Error()}})
 third.getState().update({stars:3})
 assert.equal(third.getState().data.stars,3);assert(third.getState().volatile)
})
const words=themes[0].words.map(w=>({...w,encouragement:"Pelan-pelan, ya."}))
test("validation rejects duplicates, invalid spelling, scripts and missing hints",()=>{
 assert.equal(readPack({name:"Demo",words}).words.length,10)
 for(const row of [words[1],{english:"!"},{clue:"<script>"},{encouragement:""},{visualCue:"evil"}])
 assert.throws(()=>readPack({name:"Demo",words:[{...words[0],...row},...words.slice(1)]}))
})
test("adult authoring request and validation with a simulated Gemini response",async()=>{
 const pack=await draft("Hewan","test",undefined,async(url,init)=>{
  assert(!String(url).includes("test"))
  const body=JSON.parse(String(init?.body))
  assert.equal(body.generationConfig.responseJsonSchema.properties.words.minItems,10)
  assert.deepEqual(JSON.parse(body.contents[0].parts[0].text),{topic:"Hewan"})
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({words})}]}}]})
 })
 assert.equal(pack.words.length,10)
 await assert.rejects(draft("Hewan",""))
 await assert.rejects(draft("Hewan","test",undefined,async()=>new Response("",{status:429})))
})
test("the included sample can be approved and reloaded",()=>{
 const p=readPack(JSON.parse(readFileSync("authoring/contoh-tema.json","utf8")))
 assert.deepEqual(readPack(p),p)
})

test("3D edition ships each original cover and one toy per word",()=>{
 assert.equal(defaults.settings.depth,true)
 for(const id of [...themes.map(t=>t.id),...all.map(w=>w.english)]){
  const raw=readFileSync("public/clay/"+id+".webp")
  assert.equal(raw.toString("ascii",8,12),"WEBP")
  assert(raw.length>1000)
 }
})

import {sculpt,Sculpture,elastic,relax,type Pull} from "../app/toys/mesh"
import {raster} from "../app/toys/renderer"

test("All 30 meshes have visible triangles, depth, a distinct rear view and an exact full turn",()=>{
 const d=80,rgba=new Uint8ClampedArray(d*d*4),depth=new Float32Array(d*d)
 for(const w of all){
  const m=new Sculpture(sculpt(w.themeId,w.english))
  const render=()=>{
   m.project()
   assert(m.data.every(Number.isFinite),w.english)
   raster(m,d,rgba,depth)
   assert(depth.filter(Number.isFinite).length>50,w.english)
  }
  render()
  const front=rgba.slice(),initial=m.data.slice()
  const k=depth.indexOf(Math.max(...depth))
  const hit=m.pick(2*(k%d+.5)/d-1,1-2*(Math.floor(k/d)+.5)/d)
  assert(hit&&Math.abs(hit[2]-depth[k])<.005,w.english)
  assert.equal(m.pick(.98,.98),null)
  m.yaw+=Math.PI
  render()
  assert(front.some((v,i)=>Math.abs(v-rgba[i])>2),w.english)
  m.yaw+=Math.PI;m.project()
  assert(m.data.every((v,i)=>Math.abs(v-initial[i])<.0002),w.english)
  m.pitch=Math.PI/2;render()
  m.pitch=-Math.PI/2;render()
 }
})
test("An elastic grab deforms locally, stays in bounds, and settles after release",()=>{
 const m=new Sculpture(sculpt("animals","cat"))
 m.project()
 const anchor=m.pick(0,.19)!
 assert(anchor)
 const pull:Pull={anchor,held:true,velocity:[0,0,0],offset:elastic(200,300)}
 assert(Math.hypot(...pull.offset)<=.255001)
 const before=m.data.slice()
 m.pulls=[pull];m.project()
 assert(m.data.some((v,i)=>i%6===0&&Math.abs(v-before[i])>.04))
 assert(m.data.some((v,i)=>i%6===0&&Math.abs(v-before[i])<.0001))
 m.pulls=[pull,pull,pull,pull];m.project()
 assert(m.data.every((v,i)=>Number.isFinite(v)&&(i%6>1||Math.abs(v)<1)))
 pull.held=false
 for(let i=0;i<60;i++)relax(pull,1/60)
 assert.equal(relax(pull,1/60),false)
 m.pulls=[];m.project()
 assert.deepEqual(m.data,before)
})