// The stage and WAV export share this mono synthesizer and sample clock.
export const hz=24000
const tau=2*Math.PI
const sin=Math.sin
export function mix(notes:number[],bpm:number,backing=false){
 const beat=60/bpm
 const out=new Float32Array(Math.ceil(hz*(beat*notes.length+.56)))
 let seed=8126
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1
 function instrument(sound:number,start:number,f:number,volume:number){
  const offset=Math.round(start*hz)
  const duration=[.44,.84,1.05,.96,.78,.085][sound]
  let prev=0
  for(let i=0;i<duration*hz&&i+offset<out.length;i++){
   const t=i/hz,a=tau*f*t,n=noise()
   let y=0
   if(sound===0){
    y=sin(tau*(89*t+2.6*(1-Math.exp(-41*t))))*Math.exp(-10*t)+.24*n*Math.exp(-32*t)
   }else if(sound===1){
    y=(.69*sin(a)+.31*sin(2*a)+.23*sin(3*a)*Math.exp(-4*t)+.13*sin(5*a))*Math.exp(-4.7*t)+n*.085*Math.exp(-58*t)
   }else if(sound===2){
    y=(.77*sin(a)+.16*sin(2.004*a)+.08*sin(3.01*a)+.045*sin(4.015*a))*Math.exp(-3.75*t)
   }else if(sound===3){
    y=(.64*sin(a)+.27*sin(a*2.004)+.12*sin(a*3.011)*Math.exp(-3*t))*Math.exp(-4*t)
   }else if(sound===4)y=(sin(a)+.19*sin(2*a))*Math.exp(-4.9*t)
   else y=(n-prev)*Math.exp(-44*t)
   prev=n
   const edge=Math.min(1,t*460,(duration-t)*75)
   out[offset+i]+=volume*y*edge
  }
 }
 notes.forEach((sound,i)=>{
  const time=i*beat
  const harmony=backing?[1,1,1.125,1.125,1.5,1.5,1,1][i%8]:1
  if(sound===0)instrument(0,time,100,.44)
  if(sound===1)[196,246.942,293.665].forEach((f,k)=>instrument(1,time+k*.022,f*harmony,.213))
  if(sound===2){instrument(2,time,391.995*harmony,.337);instrument(2,time+.008,493.883*harmony,.123)}
  if(sound===3)instrument(3,time,587.33*harmony,.308)
  if(backing){
   instrument(4,time,98*harmony,.167)
   instrument(5,time+beat*.5,0,.043)
   if(i%2===0)instrument(0,time,100,.109)
  }
 })
 let peak=.0001
 for(const n of out)peak=Math.max(peak,Math.abs(n))
 if(peak>.76)for(let i=0;i<out.length;i++)out[i]*=.76/peak
 return out
}
export function wav(notes:number[],tempo:number){
 const samples=mix(notes,tempo,true)
 const bytes=new ArrayBuffer(44+samples.length*2)
 const view=new DataView(bytes)
 const name=(i:number,s:string)=>Array.from(s,(c,j)=>view.setUint8(i+j,c.charCodeAt(0)))
 const u32=(i:number,n:number)=>view.setUint32(i,n,true)
 const u16=(i:number,n:number)=>view.setUint16(i,n,true)
 name(0,"RIFF");u32(4,bytes.byteLength-8);name(8,"WAVEfmt ");u32(16,16);u16(20,1);u16(22,1)
 u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);name(36,"data");u32(40,samples.length*2)
 samples.forEach((x,i)=>view.setInt16(44+i*2,Math.round(x*32767),true))
 return bytes
}
