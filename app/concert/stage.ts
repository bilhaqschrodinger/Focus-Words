import * as T from "three"
import {group,kit,monster,type Kit} from "../valley/models"
import {band} from "./session"

function instrument(i:number,g:T.Group,k:Kit){
 const p=k.part,ink="#1c183c",cream="#fff2cd",gold="#ffc94c"
 if(i===0){
  g.rotation.x=.36
  p(g,"rod","#ec434f",0,0,0,.75,.89,.75)
  for(const side of [-1,1]){
   p(g,"rod",gold,0,side*.431,0,.812,.13,.812)
   p(g,"rod",cream,0,side*.506,0,.768,.035,.768)
   p(g,"rod","#c07134",side*.415,.865,.15,.044,.957,.044).rotation.z=-side*.69
   p(g,"ball","#ffd292",side*.139,.54,.15,.088)
  }
  for(let j=0;j<12;j++){
   const a=Math.PI*j/6
   const pivot=group(g,Math.sin(a)*.769,0,Math.cos(a)*.769)
   pivot.rotation.y=a
   p(pivot,"rod","#fff5d9",0,0,0,.031,.922,.031).rotation.z=j%2?.496:-.496
  }
 }else if(i===1){
  g.rotation.z=-.615;g.rotation.y=-.19
  for(const [y,r] of [[-.435,.576],[.088,.428]]){
   p(g,"ball","#9f4228",0,y,0,r,r*.96,.194)
   p(g,"ball","#ffac37",0,y,.095,r*.963,r*.913,.176)
  }
  p(g,"soft","#5e3029",0,.706,.153,.202,1.27,.132)
  p(g,"soft","#bc652a",0,1.304,.16,.273,.381,.132)
  for(const side of [-1,1])for(let j=0;j<3;j++)p(g,"ball",cream,side*.164,1.19+.103*j,.166,.052)
  p(g,"ball",cream,0,-.188,.261,.222,.222,.043)
  p(g,"ball","#51263c",0,-.188,.281,.189,.189,.047)
  p(g,"soft","#5e3029",0,-.603,.266,.435,.105,.077)
  for(let j=0;j<4;j++)p(g,"rod","#fff1c6",(j-1.5)*.039,.37,.341,.007,1.93,.007)
 }else if(i===2){
  g.rotation.set(.325,-.179,0)
  p(g,"soft","#5034a7",0,.071,0,1.85,1.068,.643)
  p(g,"soft","#9470f2",0,.583,.015,1.94,.158,.7)
  p(g,"box",gold,0,.094,.343,1.814,.054,.052)
  p(g,"soft",ink,0,-.153,.49,1.916,.246,.631)
  for(let j=0;j<9;j++){
   p(g,"box","#fff8ed",(j-4)*.195,.004,.556,.182,.124,.465)
   if(j!==2&&j!==6&&j<8)p(g,"box",ink,(j-3.5)*.195,.115,.47,.115,.112,.302)
  }
  for(const side of [-1,1]){
   p(g,"soft","#6240ae",side*.792,-.44,.474,.18,.567,.2)
   p(g,"ball",gold,side*.792,-.72,.474,.084)
  }
  p(g,"ring",gold,0,.357,.335,.126)
 }else{
  g.rotation.z=-.19
  p(g,"ring","#ff8628",0,.71,0,.208)
  p(g,"ball","#e77619",0,-.567,0,.2)
  p(g,"ball","#ffb520",0,.15,0,.59,.616,.59)
  p(g,"pine","#ffbb22",0,-.02,0,.776,.899,.776)
  p(g,"rod","#ffbd22",0,-.408,0,.747,.116,.747)
  p(g,"rod","#f88217",0,-.519,0,.81,.132,.81)
  p(g,"rod","#ffdb49",0,-.445,0,.825,.106,.825)
  p(g,"ball","#fff2a7",-.263,.36,.495,.074,.165,.049).rotation.z=-.463
 }
}

export function makeStage(canvas:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,2200)
 camera.position.z=1100
 scene.add(new T.HemisphereLight("#fff7ff","#edc0eb",1.84))
 const key=new T.DirectionalLight("#fff3de",2.31)
 key.position.set(-5,8,8);scene.add(key)
 const rim=new T.DirectionalLight("#b4eaff",1.4)
 rim.position.set(2,6,-8);scene.add(rim)
 const k=kit(),p=k.part
 const podium=group(scene),piko=group(podium)
 monster(piko,k)
 p(piko,"ring","#2a1e4c",0,1.428,-.061,.718,.781,.774)
 for(const side of [-1,1]){
  p(piko,"ball","#473288",side*.749,1.356,.007,.172,.302,.286)
  p(piko,"ball","#ffba3d",side*.792,1.358,.141,.141,.21,.193)
 }
 p(podium,"soft","#39265c",0,.08,.34,2.61,.605,.745)
 p(podium,"soft","#c08bff",0,.364,.34,2.73,.089,.785)
 const meters=Array.from({length:17},(_,i)=>p(podium,"soft","!"+band[i%4].color,(i-8)*.13,.066,.728,.08,.252,.035))
 const instruments=band.map(({color},i)=>{
  const platform=group(scene)
  const base=group(platform,0,-.804,0)
  base.rotation.x=.264
  p(base,"rod","#2e1f54",0,-.052,0,1.127,.259,1.127)
  p(base,"rod","#594779",0,.08,0,1.108,.115,1.108)
  p(base,"rod","#43355d",0,.165,0,.908,.073,.908)
  const ring=p(base,"rod","!"+color,0,.116,0,1.126,.061,1.126)
  const toy=group(platform)
  instrument(i,toy,k)
  return {platform,toy,ring}
 })
 function draw(active:number,lights:number[],t:number,calm:boolean){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const dpr=Math.min(1.7,devicePixelRatio,Math.sqrt(1150000/(w*h)))
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){
   renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  }
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
  const scale=Math.min(w*.091,h*(h<270?.158:.174))
  const head=Math.min(w*.139,h*.156)
  podium.position.set(0,h*.084,-160);podium.scale.setScalar(head)
  piko.rotation.z=calm?0:(active>=0?(1.5-active)*.079:0)
  piko.position.y=calm?0:Math.sin(t*4)*.027+(active<0?0:.096)
  meters.forEach((bar,i)=>bar.scale.y=calm?.19:active<0?.095+Math.sin(i*1.34+t*2)*.05:.237+Math.sin(i*1.92+t*8)*.16)
  instruments.forEach(({platform,toy,ring},i)=>{
   platform.position.set((i-1.5)*w*.25,-h*.099,0)
   platform.scale.setScalar(scale)
   const on=i===active
   const base=i===1?.881:1
   toy.scale.setScalar(base*(on&&!calm?1.095:1))
   toy.position.y=(on&&!calm?.175:0)+(i===1?.117:0)
   ;(ring.material as T.MeshBasicMaterial).color.set(on?"#ffffff":lights.includes(i)?band[i].color:"#9387ac")
  })
  renderer.render(scene,camera)
 }
 return {draw,dispose(){
  scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
  k.release();renderer.dispose()
 }}
}
