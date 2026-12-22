import {useEffect,useState} from "react"

type InstallEvent=Event & {prompt:()=>Promise<void>}
let promptToInstall:InstallEvent|undefined
if(typeof window!=="undefined"){
 window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault()
  promptToInstall=e as InstallEvent
  window.dispatchEvent(new Event("focus-install-ready"))
 })
 window.addEventListener("appinstalled",()=>{promptToInstall=undefined})
}

export function AndroidGuide(){
 const [ready,readyToInstall]=useState(!!promptToInstall)
 const [installed,markInstalled]=useState(false)
 const [standalone,setStandalone]=useState(false)
 useEffect(()=>{
  const media=window.matchMedia("(display-mode: standalone)")
  const mode=()=>setStandalone(media.matches)
  function found(){readyToInstall(!!promptToInstall)}
  function done(){readyToInstall(false);markInstalled(true)}
  mode();found()
  media.addEventListener("change",mode)
  window.addEventListener("focus-install-ready",found)
  window.addEventListener("appinstalled",done)
  return ()=>{
   media.removeEventListener("change",mode)
   window.removeEventListener("focus-install-ready",found)
   window.removeEventListener("appinstalled",done)
  }
 },[])
 async function install(){
  const request=promptToInstall
  if(!request)return
  promptToInstall=undefined;readyToInstall(false)
  try{await request.prompt()}catch{/* Chrome also offers manual installation. */}
 }
 if(typeof document==="undefined"||!document.querySelector('link[rel="manifest"]'))return null
 return <details className="android-guide">
  <summary>Untuk orang tua · Kunci di Android</summary>
  <p>Android yang mengunci aplikasi. FocusWords tidak bisa menyalakan atau memeriksa kunci perangkat.</p>
  {standalone?<p><strong>1. Jendela aplikasi sudah terbuka.</strong> Lanjutkan ke langkah 2.</p>:<>
   <p><strong>1. Instal FocusWords.</strong> Di Chrome Android, buka menu ⋮, pilih <b>Instal dan buat pintasan</b>, lalu <b>Instal</b>. Buka dari ikon FocusWords. Pastikan tidak ada tab atau kolom alamat.</p>
   {ready&&<button type="button" className="primary" onClick={install}>Instal FocusWords</button>}
   {installed&&<p role="status">Buka FocusWords dari ikon aplikasi.</p>}
  </>}
  <p><strong>2. Siapkan kunci layar.</strong> Di Setelan Android, cari <b>Sematkan aplikasi</b> atau <b>Pasang pin aplikasi</b>. Aktifkan dan pilih agar PIN, pola, atau sandi diminta saat dilepas.</p>
  <p><strong>3. Sematkan FocusWords.</strong> Buka daftar aplikasi terbaru, ketuk ikon FocusWords lalu pilih <b>Sematkan</b>. Jika yang muncul hanya Chrome, anak masih bisa membuka tab lain.</p>
  <p><strong>4. Coba sebelum menyerahkan perangkat.</strong> Pastikan keluar meminta PIN yang hanya diketahui orang tua. Sematkan kembali setiap sesi.</p>
  <p>Untuk melepas pin, geser dari bawah dan tahan atau tahan tombol Kembali dan Ringkasan bersamaan, lalu buka kunci Android. Nama menu bisa berbeda. Masukkan PIN hanya pada layar sistem.</p>
 </details>
}
