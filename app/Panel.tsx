import {useEffect,useRef,useState} from "react"
import {ShieldCheck,X,Check,Upload,ChartNoAxesColumn,Settings,House} from "lucide-react"
import {useProfile} from "./repository"
import {AndroidGuide} from "./AndroidGuide"
import {streak} from "./srsEngine"
import {readPack} from "./validate"
import type {AdhdSettings,Pack} from "./models"
export type View="stats"|"settings"|"leave"|null
type Props={active:boolean;parents:()=>void;view:NonNullable<View>;playing:boolean;close:()=>void;leave:()=>void}
export function Panel({view,playing,close,leave,active,parents}:Props){
 const dialog=useRef<HTMLDialogElement>(null)
 const input=useRef<HTMLInputElement>(null)
 const {data,update}=useProfile()
 const s=data.settings
 const [pack,setPack]=useState<Pack>()
 const [error,setError]=useState("")
 const history=Object.values(data.progress)
 const mastered=history.filter(x=>x.masteryLevel>=5).length
 useEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 function set(patch:Partial<AdhdSettings>){update({settings:{...s,...patch}})}
 function toggle(name:"antiImpulsivityLock"|"lowStimulationMode"|"soundEffectsEnabled"|"speech"|"depth",label:string,note:string){
  const muted=name==="soundEffectsEnabled"&&s.lowStimulationMode
  const on=!muted&&s[name]
  return <button className="row" role="switch" aria-checked={on} aria-label={label} disabled={muted} onClick={()=>set({[name]:!s[name]})}>
   <span>{label}<small>{muted?"Nonaktif saat Mode Tenang menyala":note}</small></span><span className="switch"><span>{on&&<Check size={15} strokeWidth={3}/>}</span></span>
  </button>
 }
 async function inspect(file?:File){
  if(!file)return
  setError("");setPack(undefined)
  try{if(file.size>40000)throw Error();setPack(readPack(JSON.parse(await file.text())))}catch{setError("Paket belum sesuai. Pilih berkas JSON berisi 10 kata dan petunjuk.")}
 }
 const Icon=view==="stats"?ChartNoAxesColumn:view==="leave"?House:Settings
 return <dialog ref={dialog} aria-labelledby="panel-title" onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}}>
 <div className="panel">
 <div className="panel-title"><Icon/><h2 id="panel-title">{view==="settings"?"Pengaturan":view==="stats"?"Ringkasan belajar":"Kembali ke beranda?"}</h2>
 <button className="icon" aria-label="Tutup" onClick={close}><X/></button></div>
 {view==="settings"?<>
 {(active||!playing)&&<button className="family-row" onClick={parents}><ShieldCheck size={23}/><span>Mode Orang Tua<small>{active?"Akhiri sesi dengan PIN":"Atur waktu belajar dan PIN"}</small></span></button>}
 {!playing&&!active&&<AndroidGuide/>}
 {toggle("antiImpulsivityLock","Jeda anti-asal-klik","Tunggu 1 detik sebelum menjawab")}
 {toggle("speech","Pelafalan otomatis","Dengarkan setiap kata baru")}
 <div className="row">Kecepatan suara<div className="segments">{([.75,1] as const).map(rate=><button key={rate} aria-pressed={s.speechRate===rate} onClick={()=>set({speechRate:rate})}>{rate===1?"Normal":"Lambat"}</button>)}</div></div>
 {toggle("depth","Tampilan 3D","Jelajahi cerita 3D serta putar dan tarik mainan")}
 {toggle("lowStimulationMode","Mode Tenang","Tanpa gerakan ekstra dan bunyi bintang")}
 {toggle("soundEffectsEnabled","Efek suara","Bunyi lembut saat jawaban benar")}
 <div className="row"><span>Jumlah kata{playing&&<small>Untuk sesi berikutnya</small>}</span><div className="segments">{([3,5] as const).map(n=><button key={n} aria-pressed={s.wordsPerSession===n} onClick={()=>set({wordsPerSession:n})}>{n} Kata</button>)}</div></div>
 {!playing&&!active&&<details><summary>Untuk pendamping · Impor tema</summary>
 <p>Gunakan paket JSON dari penyusun materi. Tinjau isinya sebelum bermain. Tema baru akan mengganti tema impor sebelumnya.</p>
 <input hidden type="file" ref={input} accept=".json,application/json" onChange={e=>{void inspect(e.target.files?.[0]);e.target.value=""}}/>
 <button className="quiet" onClick={()=>input.current?.click()}><Upload size={19}/>Pilih berkas</button>
 {error&&<p role="alert">{error}</p>}
 {pack&&<><strong>{pack.name}</strong>{pack.words.map(w=><p key={w.id}>{w.visualCue} {w.english} · {w.indonesian}<small>{w.exampleSentenceEn} · {w.exampleSentenceId}<br/>{w.clue} {w.encouragement}</small></p>)}
 <button className="quiet" onClick={()=>{update({theme:pack.id,custom:pack});close()}}>Setujui dan gunakan</button></>}
 {data.custom&&<button className="quiet" onClick={()=>{update({custom:undefined,theme:"animals"});close()}}>Lepas tema impor</button>}</details>}
 <button className="primary" onClick={close}>Selesai</button>
 </>:view==="stats"?<>
 <div className="numbers">{[[mastered,"Kata dikuasai"],[history.length-mastered,"Sedang dilatih"],[streak(data.days),"Hari beruntun"],[data.stars,"Total bintang"]].map(([value,label])=><div key={label}><b>{value}</b>{label}</div>)}</div>
 <p>{history.length?"Kata yang mencapai tingkat 5 masuk ke daftar yang dikuasai.":"Selesaikan latihan pertamamu untuk melihat perkembangan di sini."}</p>
 <p className="local">Progres tersimpan di browser ini.</p><button className="primary" onClick={close}>Kembali</button></>:<>
 <p>Sesi ini akan berhenti. Bintang yang sudah kamu kumpulkan tetap tersimpan.</p>
 <button className="primary" onClick={close}>Lanjut Main</button>
 <button className="quiet" onClick={leave}>Kembali ke Beranda</button></>}
 </div></dialog>
}
