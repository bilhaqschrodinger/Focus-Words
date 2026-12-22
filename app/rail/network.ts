import type {Profile} from "../models"
import {dayKey,score} from "../srsEngine"

export type Stop="farm"|"beach"|"castle"
type Line={order:number[];goal:Stop;en:string;id:string;fixed:Record<number,string>;controls:Record<number,string[]>;stations:Record<number,Stop>;key?:number;bridge?:number}
const curve=(first:number)=>{
 const shapes=["NE","ES","SW","WN"]
 return shapes.slice(first).concat(shapes.slice(0,first))
}
export const lines:Line[]=[
 {order:[16,9],goal:"farm",en:"Cross the bridge. Go to the farm!",id:"Seberangi jembatan menuju peternakan.",bridge:10,
  fixed:{15:"WE",10:"WE",11:"WE",12:"WE"},controls:{16:curve(2),9:curve(0)},stations:{13:"farm"}},
 {order:[16,9,2],goal:"beach",en:"Switch the track. Go to the beach!",id:"Alihkan jalur menuju pantai.",
  fixed:{15:"WE",17:"WE",18:"WE",19:"WE",3:"WE",4:"WE",5:"WE"},
  controls:{16:["WE","WN"],9:["WE","NS"],2:curve(3)},stations:{20:"farm",6:"beach"}},
 {order:[15,8,1,4,19],goal:"castle",en:"Pick up the key. Go to the castle!",id:"Ambil kunci lalu menuju kastel.",key:3,
  fixed:{16:"WE",17:"WE",18:"WE/NE",2:"WE",3:"WE",11:"NS",26:"NE"},
  controls:{15:["WE","WN"],8:["WE","NS"],1:curve(3),4:curve(0),19:["WS","WE"]},
  stations:{20:"castle",27:"beach"}}
]
export const stops={farm:"Farm",beach:"Beach",castle:"Castle"}
export const keys=(line:Line)=>line.order
export const isSwitch=(choices?:string[])=>!!choices&&choices.length===2&&choices.every(c=>c.includes("W"))
export type Rail={level:number;turns:number[];undo:number[][];arrived:boolean;tries:number}
export function initial(level=0):Rail{
 return {level,turns:keys(lines[level]).map(()=>0),undo:[],arrived:false,tries:0}
}
export function tracks(line:Line,turns:number[],i:number){
 const n=keys(line).indexOf(i)
 return n<0?line.fixed[i]?.split("/")??[]:[line.controls[i][turns[n]]]
}
const compass="NESW",delta=[-7,1,7,-1]
export const center=(i:number)=>[i%7*120+60,Math.floor(i/7)*120+60]
function edge(i:number,d:string){
 const [x,y]=center(i),a=compass.indexOf(d)
 return (x+[0,60,0,-60][a])+" "+(y+[-60,0,60,0][a])
}
export function segment(i:number,from:string,to:string){
 return "M"+edge(i,from)+" Q"+center(i).join(" ")+" "+edge(i,to)
}
export type Result="win"|"gap"|"key"|"detour"
export function trace(line:Line,turns:number[]){
 let i=14,dir="E",key=false,path="M60 300 L120 300"
 const route=[i]
 const end=(result:Result)=>({path,result,route,brake:result==="gap"?42:85})
 const seen=new Set<string>()
 while(!seen.has(i+dir)){
  seen.add(i+dir)
  const d=compass.indexOf(dir)
  if((d===1&&i%7===6)||(d===3&&i%7===0))return end("gap")
  i+=delta[d]
  const entry=compass[(d+2)%4]
  if(line.stations[i]&&entry==="W"){
   route.push(i)
   path+=" L"+center(i).join(" ")
   return end(line.stations[i]!==line.goal?"detour":line.key!==undefined&&!key?"key":"win")
  }
  const pair=tracks(line,turns,i).find(p=>p.includes(entry))
  if(!pair)return end("gap")
  route.push(i)
  if(i===line.key)key=true
  dir=pair.replace(entry,"")
  path+=" Q"+center(i).join(" ")+" "+edge(i,dir)
 }
 return end("gap")
}
export function validRail(s?:Rail):s is Rail{
 if(!s||![0,1,2].includes(s.level)||typeof s.arrived!=="boolean"||!Number.isSafeInteger(s.tries)||s.tries<0)return false
 const line=lines[s.level],ids=keys(line)
 const valid=(a:number[])=>Array.isArray(a)&&a.length===ids.length&&ids.every((id,j)=>Number.isInteger(a[j])&&a[j]>=0&&a[j]<line.controls[id].length)
 return valid(s.turns)&&Array.isArray(s.undo)&&s.undo.length<=100&&s.undo.every(valid)&&(!s.arrived||trace(line,s.turns).result==="win")
}
function rotate(line:Line,turns:number[],j:number){
 const a=turns.slice()
 a[j]=(a[j]+1)%line.controls[keys(line)[j]].length
 return a
}
// Each edge in the search is one clockwise turn or switch toggle.
export function solve(line:Line,turns:number[]){
 const queue=[{turns,moves:[] as number[]}],seen=new Set([turns.join()])
 for(let n=0;n<queue.length;n++){
  const q=queue[n]
  if(trace(line,q.turns).result==="win")return {moves:q.moves,explored:n+1}
  keys(line).forEach((id,j)=>{
   const next=rotate(line,q.turns,j)
   if(!seen.has(next.join())){
    seen.add(next.join());queue.push({turns:next,moves:[...q.moves,id]})
   }
  })
 }
 throw Error("No rail solution")
}
export function railMove(profile:Profile,action:number|"undo"|"reset"|"finish"|"next"):Partial<Profile>|null{
 const s=profile.rail
 if(!validRail(s))return null
 if(s.arrived)return action==="next"?{rail:initial((s.level+1)%lines.length)}:null
 const line=lines[s.level]
 if(action==="undo")return s.undo.length?{rail:{...s,turns:s.undo[s.undo.length-1],undo:s.undo.slice(0,-1)}}:null
 if(action==="reset")return {rail:{...initial(s.level),tries:s.tries}}
 if(action==="finish"){
  if(trace(line,s.turns).result!=="win")return {rail:{...s,tries:s.tries+1}}
  const progress={...profile.progress}
  for(const word of [["bridge","farm"],["track","beach"],["key","castle"]][s.level]){
   const id="rail-"+word
   progress[id]=score(id,progress[id],s.tries)
  }
  return {rail:{...s,arrived:true,undo:[]},progress,stars:profile.stars+1,days:[...new Set([...profile.days,dayKey()])]}
 }
 if(action==="next")return null
 const j=keys(line).indexOf(action)
 if(j<0)return null
 return {rail:{...s,turns:rotate(line,s.turns,j),undo:[...s.undo.slice(-99),s.turns]}}
}
