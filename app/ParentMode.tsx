import {useEffect,useRef,useState,type ReactNode,type FormEvent} from "react"
import {Check,Clock3,LockKeyhole,MoonStar,Settings,ShieldCheck,X} from "lucide-react"
import {afterMiss,checkPin,createSession,durations,formatTime,readSession,remaining,sessionKey,validPin,type Minutes,type ParentSession} from "./parentSession"
import {stop} from "./audio"

export type ParentControl={session:ParentSession|null;save:(s:ParentSession|null)=>void}

export function ParentBoundary({children}:{children:(parent:ParentControl)=>ReactNode}){
 const [session,set]=useState<ParentSession|null|undefined>(undefined)
 const [expired,lock]=useState(false)
 function receive(s:ParentSession|null){
  const ended=!!s&&remaining(s)===0
  if(ended)stop()
  set(s);lock(ended)
 }
 function save(s:ParentSession|null){
  if(s)localStorage.setItem(sessionKey,JSON.stringify(s))
  else localStorage.removeItem(sessionKey)
  receive(s)
 }
 useEffect(()=>{
  function sync(){
   try{receive(readSession(localStorage.getItem(sessionKey)))}
   catch{set(old=>old??null)}
  }
  function storage(e:StorageEvent){if(e.key===null||e.key===sessionKey)sync()}
  sync()
  window.addEventListener("storage",storage)
  window.addEventListener("pageshow",sync)
  window.addEventListener("focus",sync)
  document.addEventListener("visibilitychange",sync)
  return ()=>{
   window.removeEventListener("storage",storage)
   window.removeEventListener("pageshow",sync)
   window.removeEventListener("focus",sync)
   document.removeEventListener("visibilitychange",sync)
  }
 },[])
 useEffect(()=>{
  if(!session||expired)return
  // Use a deadline instead of counting ticks. Android can suspend background tabs.
  let timer=0
  function watch(){
   const ms=session!.ends-Date.now()
   if(ms<=0){stop();lock(true);return}
   timer=window.setTimeout(watch,Math.min(ms,1000))
  }
  watch()
  return ()=>clearTimeout(timer)
 },[session,expired])
 if(session===undefined)return null
 const control={session,save}
 if(session&&expired)return <main className="parent-rest">
  <section className="parent-card" aria-labelledby="parent-title">
   <div className="parent-night"><MoonStar size={43}/></div>
   <h1 id="parent-title">Waktunya istirahat</h1>
   <p>Sesi {session.duration} menit selesai. Terima kasih sudah belajar bersama Piko!</p>
   <ParentForm parent={control} ended/>
  </section>
 </main>
 return children(control)
}

function Clock({until}:{until:number}){
 const [now,tick]=useState(Date.now)
 useEffect(()=>{
  const id=setInterval(()=>tick(Date.now()),500)
  return ()=>clearInterval(id)
 },[])
 return <span role="timer">{formatTime(Math.max(0,Math.ceil((until-now)/1000)))}</span>
}

export function ParentButton({session,open,compact=false}:{session:ParentSession|null;open:()=>void;compact?:boolean}){
 if(compact&&session)return <button className="family-clock" onClick={open} aria-label="Pengaturan dan waktu sesi" title="Pengaturan dan waktu sesi"><Settings size={19}/><Clock until={session.ends}/></button>
 return <button className={"family-open"+(session?" active":"")} aria-label={session?"Akhiri sesi belajar":"Mode Orang Tua"} title={session?"Akhiri sesi belajar":"Mode Orang Tua"} onClick={open}>
  {session?<><Clock3 size={20}/><Clock until={session.ends}/></>:<><ShieldCheck size={23}/><span>Mode Orang Tua</span></>}
 </button>
}

export function ParentDialog({parent,close}:{parent:ParentControl;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog className="parent-dialog" aria-labelledby="parent-title" ref={ref} onCancel={close}>
  <section className="parent-card">
   <div className="parent-heading"><ShieldCheck size={27}/><h2 id="parent-title">Mode Orang Tua</h2>
    <button className="icon" aria-label="Tutup" onClick={close}><X/></button></div>
   {parent.session&&<div className="parent-left"><Clock3 size={21}/>Sisa waktu <Clock until={parent.session.ends}/></div>}
   <ParentForm parent={parent} close={close}/>
  </section>
 </dialog>
}

function ParentForm({parent,ended=false,close}:{parent:ParentControl;ended?:boolean;close?:()=>void}){
 const {session:s}=parent
 const [minutes,choose]=useState<Minutes>(15)
 const [pin,enter]=useState(""),[again,confirm]=useState("")
 const [error,warn]=useState(""),[busy,wait]=useState(false)
 const [now,tick]=useState(Date.now)
 const alive=useRef(true)
 const pinBox=useRef<HTMLInputElement>(null)
 const retry=s?.retryAt??0,delay=Math.max(0,Math.ceil((retry-now)/1000))
 useEffect(()=>{alive.current=true;return ()=>{alive.current=false}},[])
 useEffect(()=>{
  if(!retry)return
  tick(Date.now())
  const timer=setInterval(()=>{tick(Date.now());if(Date.now()>=retry)clearInterval(timer)},500)
  return ()=>clearInterval(timer)
 },[retry])
 async function submit(e:FormEvent){
  e.preventDefault()
  if(busy||delay)return
  warn("")
  if(!validPin(pin))return warn("Masukkan 6 angka.")
  if(!s&&pin!==again)return warn("Kedua PIN belum sama. Periksa lagi.")
  wait(true)
  try{
   const next=s?null:await createSession(minutes,pin)
   const correct=s?await checkPin(s,pin):true
   if(!alive.current)return
   const latest=readSession(localStorage.getItem(sessionKey))
   if(latest?.salt!==s?.salt||latest?.attempts!==s?.attempts||latest?.retryAt!==s?.retryAt){
    enter("");confirm("");warn("Sesi berubah. Buka kembali Mode Orang Tua.");return
   }
   if(s&&!correct){
    enter("");tick(Date.now());parent.save(afterMiss(s))
    warn("PIN belum cocok. Coba lagi.")
    requestAnimationFrame(()=>pinBox.current?.focus())
    return
   }
   parent.save(next)
   close?.()
  }catch{
   warn("Sesi belum bisa diubah. Aktifkan penyimpanan browser dan buka FocusWords lewat HTTPS.")
  }finally{if(alive.current)wait(false)}
 }
 const field=(repeat:boolean)=><label className="parent-field">
  {repeat?"Ulangi PIN":s?"PIN orang tua":"Buat PIN orang tua"}
  <input ref={repeat?undefined:pinBox} type="password" inputMode="numeric" autoComplete="off" maxLength={6}
   placeholder="6 angka" disabled={busy||delay>0} value={repeat?again:pin} aria-invalid={error?true:undefined}
   onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"").slice(0,6);if(repeat)confirm(v);else enter(v);warn("")}}/>
 </label>
 return <form className="parent-form" onSubmit={submit} autoComplete="off">
  {!s?<><fieldset disabled={busy}>
   <legend>Waktu belajar</legend>
   <div className="parent-options">{durations.map(n=><button type="button" key={n} aria-pressed={minutes===n} onClick={()=>choose(n)}>{n} menit{n===minutes&&<Check size={17}/>}</button>)}</div>
  </fieldset>
  <p>Waktu terus berjalan meski aplikasi ditutup. Setelah habis, permainan terkunci sampai orang tua memasukkan PIN.</p></>:
  <p>{ended?"Minta orang tua memasukkan PIN untuk kembali ke beranda.":"Masukkan PIN untuk mengakhiri sesi sekarang dan kembali ke beranda."}</p>}
  {field(false)}
  {!s&&field(true)}
  {!s&&<p className="parent-help">PIN hanya untuk sesi ini di browser ini. Ingat PIN dan gunakan angka yang berbeda dari PIN HP. Untuk mencegah pindah aplikasi, gunakan sematan Android.</p>}
  <div role="alert" className="parent-error">{delay>0?"Tunggu "+delay+" detik sebelum mencoba lagi.":error}</div>
  <button className="primary parent-submit" type="submit" disabled={busy||delay>0}>
   <LockKeyhole size={19}/>{busy?"Sebentar…":s?"Akhiri sesi":"Mulai sesi "+minutes+" menit"}
  </button>
  {s&&!ended&&<button className="quiet" type="button" onClick={close}>Lanjut belajar</button>}
 </form>
}
