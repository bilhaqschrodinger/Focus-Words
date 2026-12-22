"use client"
import {useEffect,useRef,useState} from "react"
import {Railway} from "./rail/Railway"
import {initial,validRail} from "./rail/network"
import {Cafe} from "./cafe/Cafe"
import {openCafe,validCafe,task} from "./cafe/orders"
import {Concert} from "./concert/Concert"
import {begin,playable} from "./concert/session"
import {SkyPost} from "./sky/SkyPost"
import {done,fresh,restoreFlight} from "./sky/flight"
import {Valley} from "./Valley"
import {Story} from "./Story"
import {restore,island,selectEpisode,story} from "./episode"
import {Explorer,Toy} from "./toys/Viewer"
import {TrainFront,IceCreamBowl,Music2,Plane,MoonStar,CakeSlice,X,Box,ChartNoAxesColumn,Settings,Check,Play,Clock3,Volume2,House,BookOpen,Lightbulb,RotateCcw} from "lucide-react"
import {motion,useReducedMotion} from "framer-motion"
import {themes} from "./content"
import {Owl,Gold,Scene} from "./Artwork"
import {Miniature,ThemeCover,tilt,flatten} from "./Depth"
import {useProfile} from "./repository"
import {dayKey,deck,lettersFor,pickWords,requeue,score,shuffle} from "./srsEngine"
import type {AdhdSettings,SessionCard,VocabWord} from "./models"
import {chime,speak,stop,unlock} from "./audio"
import {ParentBoundary,ParentButton,ParentDialog,type ParentControl} from "./ParentMode"
import {Panel, type View} from "./Panel"

type Round={words:VocabWord[]; queue:SessionCard[]; earned:number; missed:string[]; serial:number}
const stage={introduce:"Kenalan Kata",match_meaning:"Tebak Arti",spell_word:"Susun Huruf"}
export default function Game(){
 return <ParentBoundary>{parent=><PlayArea key={parent.session?.salt??"free"} parent={parent}/>}</ParentBoundary>
}
function PlayArea({parent}:{parent:ParentControl}){
 const {data,load,update,volatile}=useProfile()
 const {settings:s,stars,custom,progress}=data
 const [panel,setPanel]=useState<View|"parent">(null)
 const [round,setRound]=useState<Round|null>(null)
 const [exploring,explore]=useState(false)
 const [reading,read]=useState(false)
 const [flying,setFlying]=useState(false)
 const [music,setMusic]=useState(false)
 const [cooking,setCooking]=useState(false)
 const [railway,setRailway]=useState(false)
 function trainNow(){
  stop();unlock();chapters.current?.close()
  if(!validRail(data.rail))update({rail:initial()})
  setCooking(false);setMusic(false);setFlying(false);setRailway(true);read(true)
 }
 function cafeNow(){
  stop();unlock();chapters.current?.close()
  if(!validCafe(data.cafe))update({cafe:openCafe()})
  setMusic(false);setFlying(false);setCooking(true);read(true)
 }
 function concertNow(){
  stop();unlock();chapters.current?.close()
  if(!playable(data.concert))update({concert:begin(),concertAwarded:false})
  setFlying(false);setMusic(true);read(true)
 }
 const flight=restoreFlight(data.flight)
 function flyNow(){
  stop();unlock();chapters.current?.close()
  if(flight.stage===2&&done(flight))update({flight:fresh})
  setFlying(true);read(true)
 }
 const storyButton=useRef<HTMLButtonElement>(null)
 const chapters=useRef<HTMLDialogElement>(null)
 const bookmark=restore(data.story)
 function leaveStory(){
  stop()
  setRailway(false);setCooking(false);setMusic(false);setFlying(false);read(false)
  requestAnimationFrame(()=>storyButton.current?.focus())
 }
 const reduce=useReducedMotion()
 const calm=s.lowStimulationMode||!!reduce
 const packs=custom?[...themes,custom]:themes
 const active=packs.find(p=>p.id===data.theme)??themes[0]
 const canExplore=s.depth&&active!==custom
 const browsing=canExplore&&exploring
 useEffect(()=>{if(!canExplore)explore(false)},[canExplore])
 const current=round?.queue[0]
 const total=round?round.words.length*3:0
 const step=round?total-round.queue.filter(c=>!c.review).length:0
 function award(misses:number){
  if(!current)return
  const {wordId}=current
  update({stars:stars+1,progress:{...progress,[wordId]:score(wordId,progress[wordId],misses)}})
 }
 useEffect(()=>{load();return stop},[load])
 const open=(view:View|"parent")=>{stop();setPanel(view)}
 function start(){
  stop();unlock()
  const words=pickWords(active.words,progress,s.wordsPerSession,Date.now(),round?.words.map(w=>w.id))
  setRound({words,queue:deck(words),earned:0,missed:[],serial:(round?.serial??0)+1})
  window.scrollTo(0,0)
 }
 function finish(misses:number){
  if(!round||!current)return
  const {wordId}=current
  const answered=current.exerciseType!=="introduce"
  const missed=misses>0&&!round.missed.includes(wordId)
  const rest=round.queue.slice(1)
  const queue=missed?requeue(current,rest,round.words,progress):rest
  if(!queue.length)update({days:[...new Set([...data.days,dayKey()])]})
  setRound({...round,queue,earned:round.earned+Number(answered),missed:missed?[...round.missed,wordId]:round.missed})
 }
 const playing=!!current||reading||browsing
 const sizes=s.wordsPerSession
 return <div className={`shell ${parent.session?"timed":""} ${s.depth?"depth":""} ${calm?"calm":""} ${reading?"playing reading":current?"playing":browsing?"playing exploring":""}`}>
 <header><div className="nav flex items-center justify-between">
 {reading?<button className="icon" aria-label="Kembali ke beranda" onClick={leaveStory}><House/></button>:browsing?<button className="icon" aria-label="Kembali ke beranda" onClick={()=>{stop();explore(false)}}><House/></button>:current?<button className="icon" aria-label="Kembali ke beranda" onClick={()=>open("leave")}><House/></button>:
 <div className="brand flex items-center"><Owl/><span>Focus<span>Words</span></span></div>}
 {reading&&<strong className="story-title"><BookOpen size={22}/>Mode Cerita</strong>}
 {browsing&&<strong className="pack-name">{active.name}</strong>}
 {current&&round&&<div className="track"><div className="flex justify-between items-center"><b>{stage[current.exerciseType]}</b>
 <span>{current.review?"Latihan lagi":`Kata ${round.words.findIndex(w=>w.id===current.wordId)+1} dari ${round.words.length}`}</span></div>
 <div className="meter"><div style={{width:Math.min(100,(step+1)/total*100)+"%"}}/></div></div>}
 <nav className="flex items-center">
 {!playing&&<ParentButton session={parent.session} open={()=>open("parent")}/>}
 {!browsing&&<div className="score flex items-center justify-center" aria-live="polite" aria-label={stars+" bintang"}><Gold/><span>{stars}</span></div>}
 {!reading&&!browsing&&!current&&<button className="stat flex items-center justify-center" aria-label="Ringkasan belajar" onClick={()=>open("stats")}><ChartNoAxesColumn strokeWidth={3}/><span>Progres</span></button>}
 {playing&&parent.session?<ParentButton compact session={parent.session} open={()=>open("settings")}/>:<button className="icon" aria-label="Pengaturan" onClick={()=>open("settings")}><Settings/></button>}
 </nav>
 </div></header>
 {reading?railway?<Railway paused={!!panel} calm={calm} home={leaveStory}/>:cooking?<Cafe launch={trainNow} paused={!!panel} calm={calm} home={leaveStory}/>:music?<Concert launch={cafeNow} paused={!!panel} calm={calm} home={leaveStory}/>:flying?<SkyPost launch={concertNow} paused={!!panel} calm={calm} home={leaveStory}/>:s.depth?<Valley launch={flyNow} key={island(bookmark.scene)?"beach":"valley"} paused={!!panel} calm={calm} home={leaveStory}/>:<Story launch={flyNow} key={bookmark.scene} paused={!!panel} home={leaveStory}/>:browsing?<Explorer pack={active} calm={calm} rate={s.speechRate} paused={!!panel}/>:!round?<main className="home text-center">
 <div className="intro"><h1>Halo, teman! <span aria-hidden="true" className="wave">👋</span></h1><p>Pilih tema yang ingin kamu pelajari.</p></div>
 <div className={`themes ${custom?"four":""}`} role="group" aria-label="Pilih tema">
 {packs.map(pack=><button key={pack.id} className="theme" aria-pressed={active.id===pack.id}
 onPointerMove={s.depth&&!calm?tilt:undefined} onPointerLeave={flatten} onPointerCancel={flatten}
 onClick={()=>update({theme:pack.id})}>
 {pack===custom?<div className="extra">{pack.words[0].visualCue}</div>:s.depth?<ThemeCover id={pack.id}/>:<Scene id={pack.id}/>}
 <span className="label"><strong>{pack.name}</strong><span lang={pack===custom?"id":"en"}>{pack.subtitle}</span></span>
 <span className="tick">{active.id===pack.id&&<Check size={20} strokeWidth={3.4}/>}</span>
 </button>)}
 </div>
 <div className="actions"><div className="paths"><button className="primary" onClick={start}><Play fill="currentColor" size={24}/>Mulai Main <span className="qty">{sizes} Kata</span></button>
 {canExplore&&<button className="explore-link" onClick={()=>{stop();explore(true);window.scrollTo(0,0)}}><Box size={23}/>Jelajahi 3D</button>}
 <button ref={storyButton} className="explore-link story-link" onClick={()=>{stop();chapters.current?.showModal()}}><BookOpen size={23}/>Mode Cerita</button></div>
 <dialog ref={chapters} className="chapters" aria-label="Pilih episode" onClick={e=>{if(e.target===chapters.current)chapters.current?.close()}}>
  <div><h2>Pilih episode</h2><button aria-label="Tutup" onClick={()=>chapters.current?.close()}><X/></button></div>
  {[false,true].map(second=>{
   const saved=island(bookmark.scene)===second?bookmark:restore(data.otherStory)
   const again=story[saved.scene].kind==="end"
   const resume=island(saved.scene)===second&&(saved.scene!==(second?"bell":"lamp")||saved.solved||saved.wrong.length>0)
   return <button className={second?"ep2":"ep1"} key={String(second)} onClick={()=>{
    chapters.current?.close();unlock();update(selectEpisode(data,second));read(true)
   }}>
    {second?<CakeSlice size={32}/>:<MoonStar size={32}/>}
    <span><small>Episode {second?2:1} · {resume?again?"Ulangi":"Lanjutkan":"Mulai"}</small>{second?"Pesta di Pulau Bintang":"Piko dan Pintu Bulan"}</span>
    <Play size={20} fill="currentColor"/>
   </button>
  })}
  <button className="ep3" onClick={flyNow}>
   <Plane size={32}/><span><small>Episode 3 · {flight.stage===2&&done(flight)?"Ulangi":flight.stage||flight.collected.length?"Lanjutkan":"Mulai"}</small>Pos Awan Piko</span>
   <Play size={20} fill="currentColor"/>
  </button>
  <button className="ep4" onClick={concertNow}>
   <Music2 size={32}/><span><small>Episode 4 · {playable(data.concert)?data.concert.phase==="finish"?"Laguku":"Lanjutkan":"Mulai"}</small>Konser Cahaya Piko</span>
   <Play size={20} fill="currentColor"/>
  </button>
  <button className="ep5" onClick={cafeNow}>
   <IceCreamBowl size={32}/><span><small>Episode 5 · {validCafe(data.cafe)?task(data.cafe)==="done"?"Tamat":"Lanjutkan":"Mulai"}</small>Kafe Es Krim Piko</span>
   <Play size={20} fill="currentColor"/>
  </button>
  <button className="ep6" onClick={trainNow}>
   <TrainFront size={32}/><span><small>Episode 6 · {validRail(data.rail)?data.rail.level===2&&data.rail.arrived?"Tamat":"Lanjutkan":"Mulai"}</small>Kereta Piko</span>
   <Play size={20} fill="currentColor"/>
  </button>
 </dialog>
 <div className="time flex justify-center items-center"><Clock3 size={18}/>{parent.session?`Satu timer untuk semua mode · ${parent.session.duration} menit`:"Sekitar 3–5 menit"}</div></div>
 </main>:current?<Question key={round.serial+current.id} card={current} word={round.words.find(w=>w.id===current.wordId)!} pool={round.words}
 settings={s} paused={!!panel} calm={calm} award={award} finish={finish}/>:<main className="summary text-center">
 <motion.div className="medal" initial={calm?false:{scale:.85}} animate={{scale:1}}><Gold size={83}/><b>+{round.earned}</b></motion.div>
 <h1>Hebat, kamu berhasil!</h1><p>Kamu sudah berlatih {round.words.length} kata.</p>
 <div className="learned">{round.words.map(w=><div key={w.id}><span><Miniature word={w} depth={s.depth}/></span><b lang="en">{w.english}</b><span>{w.indonesian}</span></div>)}</div>
 <button className="primary" onClick={start}><RotateCcw size={21}/>Main Lagi · {sizes} Kata</button>
 <button className="quiet" onClick={()=>{stop();setRound(null)}}>Istirahat Dulu</button>
 </main>}
 {volatile&&!current&&<p role="status" className="save-warning">Penyimpanan browser tidak tersedia. Progres hanya berlaku selama halaman ini terbuka.</p>}
 {panel==="parent"?<ParentDialog parent={parent} close={()=>setPanel(null)}/>:panel&&<Panel view={panel} active={!!parent.session} parents={()=>open("parent")} playing={playing} close={()=>setPanel(null)} leave={()=>{stop();setPanel(null);setRound(null)}}/>}
 </div>
}
type QuestionProps={card:SessionCard;word:VocabWord;pool:VocabWord[];settings:AdhdSettings;paused:boolean;calm:boolean;award:(misses:number)=>void;finish:(misses:number)=>void}
function Question({card,word:w,pool,settings:s,paused,calm,award,finish}:QuestionProps){
 const intro=card.exerciseType==="introduce",match=card.exerciseType==="match_meaning"
 const [options]=useState(()=>shuffle([w,...shuffle(pool.filter(x=>x.id!==w.id)).slice(0,2)]))
 const [tiles]=useState(()=>lettersFor(w.english))
 const [used,setUsed]=useState<number[]>([])
 const [wrong,setWrong]=useState<number[]>([])
 const [misses,setMisses]=useState(0)
 const [done,setDone]=useState(false)
 const [locked,setLocked]=useState(s.antiImpulsivityLock)
 const submitted=useRef(false)
 const title=useRef<HTMLHeadingElement>(null)
 const cursor=w.english.length-tiles.length+used.length
 const replay=(slow=false)=>speak(w.english,slow ? .75 : s.speechRate,!w.themeId.startsWith("custom-"))
 useEffect(()=>{
   title.current?.focus({preventScroll:true})
   if(s.speech)replay()
   return stop
 },[])
 useEffect(()=>{
   if(!s.antiImpulsivityLock){setLocked(false);return}
   const timer=setTimeout(()=>setLocked(false),1000)
   return ()=>clearTimeout(timer)
 },[s.antiImpulsivityLock])
 useEffect(()=>{
   if(!done||paused)return
   const timer=setTimeout(()=>finish(misses),1150)
   return ()=>clearTimeout(timer)
 },[done,paused,finish,misses])
 function choose(i:number){
   if(locked||submitted.current||paused||wrong.includes(i)||used.includes(i))return
   if(match?options[i].id!==w.id:tiles[i]!==w.english[cursor]){
     setWrong([...wrong,i]);setMisses(misses+1)
     if(misses===0&&s.speech)replay(true)
     return
   }
   if(!match){setUsed([...used,i]);setWrong([]);if(cursor+1<w.english.length)return}
   submitted.current=true
   stop();setDone(true);award(misses)
   if(s.soundEffectsEnabled&&!s.lowStimulationMode){unlock();chime()}
 }
 const prompt=intro?w.english:match?"Apa artinya?":"Susun hurufnya, yuk!"
 const hint=misses===1?"Hampir benar! Coba lagi, ya.":match?w.clue:misses===2?"Huruf berikutnya "+w.english[cursor]?.toUpperCase()+". "+(w.encouragement??"Kamu pasti bisa!"):"Pilih huruf yang disorot, ya."
 return <main className={`question ${card.exerciseType}`}>
 <div className="cue">
 {match?<div className="target" lang="en">{w.english}</div>:s.depth&&!w.themeId.startsWith("custom-")?<Toy word={w} calm={calm} paused={paused||done} compact={!intro}/>:<div className="visual" role="img" aria-label={w.indonesian}><Miniature word={w} depth={s.depth}/></div>}
 <button className="speaker" aria-label="Dengarkan lagi" onClick={()=>replay()}><Volume2 size={28}/></button>
 </div>
 <h1 ref={title} tabIndex={-1} lang={intro?"en":"id"}>{prompt}</h1>
 {intro?<><strong className="meaning">{w.indonesian}</strong>
 <div className="example"><BookOpen size={23}/><div><b lang="en">{w.exampleSentenceEn}</b><span>{w.exampleSentenceId}</span></div></div></>:
 !match&&<div className="blanks" aria-label="Huruf tersusun">{Array.from(w.english,(c,i)=><span key={i} className={i===cursor?"next":""}>{i<cursor?c.toUpperCase():""}</span>)}</div>}
 <div className="controls">
 {locked&&<div className="wait" aria-label="Tunggu sebentar"><span/></div>}
 {intro?<button className="primary" disabled={locked} onClick={()=>{if(!submitted.current){submitted.current=true;finish(0)}}}>Lanjut</button>:
 <div className={match?"answers":"tiles"}>{(match?options.map(o=>o.indonesian):tiles.map(t=>t.toUpperCase())).map((label,i)=>{
 const help=match?misses>=2&&options[i].id===w.id:misses>=3&&tiles[i]===w.english[cursor]&&!used.includes(i)
 const winner=done&&match&&options[i].id===w.id
 return <button key={i} onClick={()=>choose(i)} className={wrong.includes(i)?"wrong":used.includes(i)?"used":help||winner?"hinted":""} disabled={locked||done||wrong.includes(i)||used.includes(i)}>{label}</button>})}</div>}
 </div>
 {!intro&&<div className="feedback" role="status">
 {done?<motion.div initial={calm?false:{scale:.84}} animate={{scale:1}} className="reward"><Gold size={32}/> +1 bintang · Hebat!</motion.div>:misses>0?<div className="clue"><Lightbulb size={22}/>{hint}</div>:null}
 </div>}
 </main>
}