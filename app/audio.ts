let context:AudioContext|undefined
let player:HTMLAudioElement|undefined
let generation=0
declare global {interface Window {focusVoices?:Record<string,string>}}
export function unlock(){
 try{
  context??=new AudioContext()
  if(context.state==="suspended")void context.resume().catch(()=>{})
 }catch{}
}
export function stop(){
 generation++
 if(player){player.pause();player=undefined}
 window.speechSynthesis?.cancel()
}
export function speak(text:string,rate:number,builtin:boolean){
 stop()
 const ticket=generation
 function native(){
   if(ticket!==generation||!window.speechSynthesis)return
   const speech=new SpeechSynthesisUtterance(text)
   speech.lang="en-US";speech.rate=rate;speech.pitch=1.36
   const local=window.speechSynthesis.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang)&&/zira|samantha|hazel|victoria|karen|serena|aria|jenny|ava|susan|salli|female/i.test(v.name))
   if(local)speech.voice=local
   window.speechSynthesis.speak(speech)
 }
 if(!builtin){native();return}
 const play=(url:string,fail:()=>void)=>{
   if(ticket!==generation)return
   player=new Audio(url)
   player.preservesPitch=true
   player.playbackRate=rate
   void player.play().catch(fail)
 }
 play(window.focusVoices?.[text]??"/piko/"+text+".wav",()=>{
   if(!text.startsWith("say-")&&!text.startsWith("band-")&&!text.startsWith("cafe-")&&!text.startsWith("rail-"))native()
 })
}
export function musicContext(){unlock();return context}
export function chime(){
 if(!context)return
 const ctx=context
 ;[523.25,659.25].forEach((frequency,i)=>{
   const at=ctx.currentTime+i*.09
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.frequency.value=frequency
   gain.gain.setValueAtTime(.0001,at)
   gain.gain.exponentialRampToValueAtTime(.055,at+.023)
   gain.gain.exponentialRampToValueAtTime(.0001,at+.42)
   osc.connect(gain).connect(ctx.destination)
   osc.start(at);osc.stop(at+.45)
 })
}