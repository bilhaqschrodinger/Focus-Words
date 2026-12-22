import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from "node:fs"
import {resolve} from "node:path"
import {createHash} from "node:crypto"

const dir=resolve("outputs/web")
mkdirSync(dir,{recursive:true})
const assets=["manifest.webmanifest","owl-192.png","owl-180.png","owl-512.png"]
for(const file of assets)copyFileSync(resolve("public",file),resolve(dir,file))
const html=readFileSync("outputs/FocusWords-Interaktif.html","utf8").replace('<link rel="icon" href="data:,">',`
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/owl-192.png">
<link rel="apple-touch-icon" href="/owl-180.png">
<meta name="theme-color" content="#edf6ff">
<meta name="description" content="Belajar kosakata bahasa Inggris dengan 30 kata, mainan 3D, dan enam petualangan bersama Piko.">
<script>if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))</script>`)
if(!html.includes("manifest.webmanifest")||!html.includes("Kereta Piko"))throw Error("Build tidak lengkap")
writeFileSync(resolve(dir,"index.html"),html)
const version=createHash("sha256").update(html)
for(const file of assets)version.update(readFileSync(resolve(dir,file)))
const sw=`const version="focuswords-${version.digest('hex').slice(0,16)}"
const files=${JSON.stringify(["/",...assets.map(f=>"/"+f)])}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(f=>new Request(f,{cache:"reload"})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("focuswords-")&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=="GET"||url.origin!==location.origin||!files.includes(url.pathname))return
 event.respondWith(fetch(event.request).catch(async()=>{
  const saved=await (await caches.open(version)).match(url.pathname)
  return saved||Response.error()
 }))
})`
writeFileSync(resolve(dir,"sw.js"),sw)
console.log("Web build ready",dir)
