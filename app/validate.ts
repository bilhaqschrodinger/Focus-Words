import type {Pack,VocabWord} from "./models"
function clean(s:unknown,max:number){
 if(typeof s!=="string"||!s.trim()||s.length>max||/[<>\u0000-\u001f]/.test(s))throw Error("Teks tidak valid")
 return s.trim()
}
export function readPack(value:unknown):Pack{
 const input=value as Pack
 if(!input||!Array.isArray(input.words)||input.words.length!==10)throw Error("Perlu 10 kata")
 const name=clean(input.name,22)
 const id="custom-"+name.toLowerCase().replace(/\s+/g,"-")
 const words=input.words.map((w):VocabWord=>{
  const english=clean(w.english,6).toLowerCase()
  const visualCue=clean(w.visualCue,12)
  if(!/^[a-z]{2,6}$/.test(english)||!/^\p{Extended_Pictographic}\uFE0F?$/u.test(visualCue))throw Error("Periksa kata atau emoji")
  return {id:id+"-"+english,themeId:id,english,visualCue,indonesian:clean(w.indonesian,18),
   exampleSentenceEn:clean(w.exampleSentenceEn,85),exampleSentenceId:clean(w.exampleSentenceId,85),
   clue:clean(w.clue,68),encouragement:clean(w.encouragement,54),difficulty:english.length>=5?"elementary":"beginner"}
 })
 for(const prop of ["english","indonesian","visualCue"] as const)
 if(new Set(words.map(w=>w[prop].toLowerCase())).size!==10)throw Error("Ada kata ganda")
 return {name,id,subtitle:"Tema sendiri",words}
}