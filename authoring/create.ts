import {writeFile} from "node:fs/promises"
import {draft} from "./gemini.ts"
async function main(){
 const theme=process.argv[2]?.trim()
 if(!theme)throw Error('Gunakan node authoring/create.ts "Nama Tema"')
 const result=await draft(theme,process.env.GEMINI_API_KEY??"",process.env.GEMINI_MODEL)
 const path="draft-"+Date.now()+".json"
 await writeFile(path,JSON.stringify(result,null,2),{flag:"wx"})
 console.log("Draf tersimpan di",path)
 console.log("Periksa terjemahan, contoh, emoji, dan kedua petunjuk setiap kata sebelum membagikan materi.")
}
main().catch(e=>{console.error(e.message);process.exitCode=1})