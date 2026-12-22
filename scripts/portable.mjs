import {readFileSync as read,readdirSync as list,writeFileSync as write,mkdirSync} from "node:fs"
import postcss from "postcss"
import tailwind from "@tailwindcss/postcss"
import {resolve} from "node:path"
import {execFileSync} from "node:child_process"
const bin=process.platform==="win32"?resolve("node_modules/@esbuild/win32-"+process.arch+"/esbuild.exe"):resolve("node_modules/.bin/esbuild")
mkdirSync("outputs",{recursive:true})
mkdirSync("work",{recursive:true})
execFileSync(bin,["scripts/entry.tsx","--bundle","--minify","--legal-comments=inline","--platform=browser","--define:process.env.NODE_ENV=\"production\"","--outfile=work/app.js"],{stdio:"inherit"})
const js=read("work/app.js","utf8").replace(/<\/script/gi,"<\\/script")
const css=(await postcss([tailwind({optimize:true})]).process(read("app/game.css","utf8"),{from:resolve("app/game.css")})).css
const voice=Object.fromEntries(list("public/piko").filter(n=>n.endsWith(".wav")).map(n=>[n.slice(0,-4),"data:audio/wav;base64,"+read("public/piko/"+n).toString("base64")]))
const art=Object.fromEntries(list("public/clay").filter(n=>n.endsWith(".webp")).map(n=>[n.slice(0,-5),"data:image/webp;base64,"+read("public/clay/"+n).toString("base64")]))
if(Object.keys(art).length!==33 || Object.keys(voice).length!==80 || !Object.keys(voice).every(w=>w.startsWith("say-")||w.startsWith("sky-")||w.startsWith("band-")||w.startsWith("cafe-")||w.startsWith("rail-")||art[w]))throw Error("Aset belum lengkap")
const html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>FocusWords 3D Interaktif · Bermain dan Belajar</title><link rel="icon" href="data:,">
<style>@font-face{font-family:Nunito;src:url(data:font/ttf;base64,${read("app/Nunito.ttf").toString("base64")}) format("truetype");font-weight:200 1000;font-display:swap}${css}</style></head>
<body><div id="root"></div><script>window.focusVoices=${JSON.stringify(voice)};window.focusArt=${JSON.stringify(art)};</script><script>${js}</script>
<!--${["app/OFL.txt","vendor/zustand/LICENSE","public/voice/LICENSE.txt",...["three","react","react-dom","framer-motion","lucide-react","tailwindcss","motion-dom","motion-utils","scheduler"].map(d=>"node_modules/"+d+"/LICENSE")].map(p=>{try{return read(p,"utf8")}catch{return read(p+".md","utf8")}}).join("\n").replaceAll("--","—")}--></body></html>`
write("outputs/FocusWords-Interaktif.html",html)
console.log("Built FocusWords-Interaktif.html",html.length,"characters,",Object.keys(art).length,"illustrations,",Object.keys(voice).length,"voice clips")