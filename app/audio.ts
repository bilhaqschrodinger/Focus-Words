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
   speech.lang="en-US";speech.rate=rate
   const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang==="en-US")
   if(local)speech.voice=local
   window.speechSynthesis.speak(speech)
 }
 const local=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang==="en-US")
 if(builtin&&!local){
   player=new Audio(window.focusVoices?.[text]??"/voice/"+text+".mp3")
   player.playbackRate=rate
   void player.play().catch(native)
 }else native()
}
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