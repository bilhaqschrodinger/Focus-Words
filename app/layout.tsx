import localFont from "next/font/local"
import "./game.css"
const nunito = localFont({src:"./Nunito.ttf",weight:"200 1000",display:"swap",variable:"--nunito"})
export const metadata = {manifest:"/manifest.webmanifest",icons:{icon:"/owl-192.png",apple:"/owl-180.png"},title:"FocusWords 3D Interaktif · Bermain dan Belajar",description:"Belajar kosakata bahasa Inggris lewat gambar, suara, dan permainan huruf."}
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="id" className={nunito.variable}><body>{children}</body></html>
}