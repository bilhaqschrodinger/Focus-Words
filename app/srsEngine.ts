import type {SessionCard,VocabWord,WordProgress,ExerciseType} from "./models"

export function shuffle<T>(items:readonly T[]):T[]{
 const result=[...items]
 for(let i=result.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[result[i],result[j]]=[result[j],result[i]]
 }
 return result
}
export function pickWords(words:VocabWord[],history:Record<string,WordProgress>,count:number,now=Date.now(),avoid:string[]=[]){
 const pool=shuffle(words).sort((a,b)=>Number(avoid.includes(a.id))-Number(avoid.includes(b.id)))
 const seen=pool.filter(w=>history[w.id]).sort((a,b)=>Date.parse(history[a.id].nextReviewAt)-Date.parse(history[b.id].nextReviewAt))
 const fresh=pool.filter(w=>!history[w.id])
 const due=seen.filter(w=>Date.parse(history[w.id].nextReviewAt)<=now)
 const picks=[...new Set([...due.slice(0,Math.floor(count/2)),...fresh,...due,...seen.filter(w=>!avoid.includes(w.id)),...seen])]
 return picks.slice(0,count).sort((a,b)=>a.english.length-b.english.length)
}
export function score(wordId:string,old:WordProgress|undefined,misses:number,now=Date.now()):WordProgress{
 const level=old?.masteryLevel??0
 const masteryLevel=misses?Math.max(0,level-1):Math.min(5,level+1)
 const interval=misses?600000:[0,1,2,4,7,14][masteryLevel]*86400000
 return {wordId, masteryLevel,correctStreak:misses?0:(old?.correctStreak??0)+1,
   totalAttempts:(old?.totalAttempts??0)+misses+1,totalMistakes:(old?.totalMistakes??0)+misses,
   lastReviewedAt:new Date(now).toISOString(),nextReviewAt:new Date(now+interval).toISOString()}
}
function card(wordId:string,exerciseType:ExerciseType,tag=""):SessionCard{
 return {id:wordId+exerciseType+tag,wordId,exerciseType,resolved:false,attemptsInSession:0,review:!!tag}
}
export function deck(words:VocabWord[]){
 return (["introduce","match_meaning","spell_word"] as const).flatMap(type=>words.map(w=>card(w.id,type)))
}
// Preserve all original cards. A review never creates more reviews.
export function requeue(current:SessionCard,remaining:SessionCard[],words:VocabWord[],progress:Record<string,WordProgress>){
 if(current.review)return remaining
 const rest=[...remaining]
 const before:SessionCard[]=[]
 for(let i=0;i<2;i++){
   const index=rest.findIndex(c=>c.wordId!==current.wordId&&c.wordId!==before[0]?.wordId)
   if(index>=0)before.push(...rest.splice(index,1))
   else{
     const easy=words.filter(w=>w.id!==current.wordId&&w.id!==before[0]?.wordId)
     .sort((a,b)=>(progress[b.id]?.masteryLevel??0)-(progress[a.id]?.masteryLevel??0)||a.english.length-b.english.length)[0]
     before.push(card(easy.id,"match_meaning","-bridge"+current.id+i))
   }
 }
 const next=rest[0]
 if(next?.wordId===current.wordId)return [...before,...rest]
 return [...before,card(current.wordId,current.exerciseType,"-again"),...rest]
}
export function dayKey(date=new Date()){
 return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,"0")).join("-")
}
export function streak(days:string[],today=new Date()){
 const dates=new Set(days),d=new Date(today)
 if(!dates.has(dayKey(d)))d.setDate(d.getDate()-1)
 let count=0
 while(dates.has(dayKey(d))){count++;d.setDate(d.getDate()-1)}
 return count
}
export function lettersFor(word:string){
 const chars=word.slice(word.length>=5?1:0).split("")
 const mixed=shuffle(chars)
 if(mixed.join("")===chars.join(""))mixed.push(mixed.shift()!)
 return mixed
}