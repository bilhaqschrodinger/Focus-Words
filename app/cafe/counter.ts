import * as T from "three"
import {kit,group,pet,monster,type Kit} from "../valley/models"
import {paints,recipe,isFlavor,task,type CafeState,type Flavor} from "./orders"

const cream="#fff5db",gum="#f55c79",gold="#ffb748",teal="#1cbab5"
const sugar=[gum,"#41c3ff","#ffe35a","#80e879","#fbfbef","#a75ceb"]
export const spot=(i:number,three:boolean)=>[.49*(i-1),i===1?(three?.96:.39):.21]
function scoop(parent:T.Group,k:Kit,f:Flavor,x:number,y:number,r:number){
 const g=group(parent,x,y,0),p=k.part,c=paints[f]
 g.scale.setScalar(r)
 p(g,"ball",c,0,0,0,1,.97,1)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  p(g,"ball",c,.855*Math.cos(a),-.323,.855*Math.sin(a),.184,.168,.192)
 }
 for(let i=0;i<22;i++){
  const a=2.4*i,b=.08+((i*13)%22)/22*1.08
  p(g,"ball",i%4===0?{chocolate:"#592920",strawberry:"#e23c58",vanilla:"#f6b668"}[f]:c,
   Math.sin(a)*Math.cos(b)*.97,Math.sin(b)*.96,Math.cos(a)*Math.cos(b)*.97,i%4===0?.063:.088,.064,.066)
 }
 p(g,"ball",f==="chocolate"?"#c87e59":"#fff7dd",-.36,.6,.703,.113,.069,.049).rotation.z=.58
}
function sundae(root:T.Group,k:Kit,s:CafeState,custom:T.BufferGeometry[]){
 const shape=(geo:T.BufferGeometry,color:string)=>{
  const o:T.Mesh=k.part(root,"ball",color,0,0,0,1)
  custom.push(geo);o.geometry=geo
 }
 const p=k.part
 // Fluted ceramic cup on a saucer
 p(root,"rod","#ce5a4b",0,-1.128,0,1.04,.09,1.04)
 p(root,"rod",cream,0,-1.06,0,1.13,.084,1.13)
 p(root,"rod","#ffc569",0,-1.005,0,1,.048,1)
 p(root,"rod","#117b8e",0,-.924,0,.674,.108,.674)
 p(root,"rod",teal,0,-.864,0,.708,.081,.708)
 p(root,"rod","#92f3df",0,-.743,0,.365,.26,.365)
 shape(new T.LatheGeometry([[0,-.78],[.48,-.729],[.87,-.563],[1.07,-.32],[1.13,-.15],[1.08,-.08],[1,-.12],[.938,-.22],[.78,-.37],[.48,-.49],[0,-.524]].map(([r,y])=>new T.Vector2(r,y)),48),teal)
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10
  const rib=group(root,.843*Math.sin(a),-.452,.843*Math.cos(a))
  rib.rotation.y=a
  p(rib,"ball",i%2?"#5fe3d2":"#2cccc4",0,0,0,.139,.298,.098).rotation.x=.786
 }
 p(root,"rod","#ffe7a3",0,-.191,0,1.149,.137,1.149)
 p(root,"rod","#fff4de",0,-.117,0,1.17,.096,1.17)
 const lip=p(root,"ring","#fff4de",0,-.071,0,1.1,1.1,.55)
 lip.rotation.x=Math.PI/2
 const steps=recipe(s).slice(0,s.step),fl=steps.filter(isFlavor)
 fl.forEach((f,i)=>scoop(root,k,f,s.guest===0||i===2?0:i===0?-.493:.493,i===2?.805:.162,s.guest===0?.797:.604))
 if(s.pour){
  for(let i=0;i<s.pour;i++){
   const x=(i-2.5)*.29
   const top=s.guest===2&&Math.abs(x)<.53
   const a=top?x:x-Math.sign(x)*.493
   const radius=Math.sqrt(.604**2-a*a)
   const base=top?.805:.162
   const points=Array.from({length:18},(_,j)=>{
    const t=-.68+j*(.154+i%3*.01)
    return new T.Vector3(x+.025*Math.sin(j*.54),base+radius*Math.cos(t),radius*Math.sin(t))
   })
   shape(new T.TubeGeometry(new T.CatmullRomCurve3(points),28,.047,8,false),"#d27525")
   const end=points[points.length-1]
   p(root,"ball","#d27525",end.x,end.y,end.z,.057,.071,.057)
  }
 }
 for(let i=0;i<3;i++)if(s.dots&(1<<i)){
  const [x,y]=spot(i,s.guest===2)
  for(let j=0;j<12;j++){
   const a=j*2.4,d=.067*Math.sqrt(j+1)
   const xx=x+Math.sin(a)*d,yy=y+Math.cos(a)*d
   const [cx,cy,r]=s.guest===0?[0,.162,.797]:i===1?[0,.805,.604]:[x,.162,.604]
   const z=Math.sqrt(Math.max(.04,r*r-(xx-cx)**2-(yy-cy)**2))
   p(root,"soft",sugar[(i*3+j)%6],xx,yy,z+.017,.048,.113,.044).rotation.z=j*.89
  }
 }
 if(steps.includes("cherry")){
  p(root,"ball","#ec2344",0,1.535,0,.219,.212,.218)
  p(root,"ball","#fff1d5",-.092,1.623,.167,.046)
  p(root,"rod","#664129",.078,1.858,0,.022,.439,.022).rotation.z=-.38
  p(root,"ball","#5eaf46",.27,1.935,0,.199,.074,.08).rotation.z=.45
 }
}
export function counter(el:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,2400)
 camera.position.z=1250
 scene.add(new T.HemisphereLight("#fff6eb","#f4d6de",1.84))
 const key=new T.DirectionalLight("#fff3da",2.21)
 key.position.set(-4,9,6);scene.add(key)
 const fill=new T.DirectionalLight("#e5fffe",1.84)
 fill.position.set(3,4,-6);scene.add(fill)
 const k=kit(),p=k.part
 const guest=group(scene),cup=group(scene)
 cup.rotation.x=.183
 const custom:T.BufferGeometry[]=[]
 const free=()=>custom.splice(0).forEach(g=>g.dispose())
 let order:CafeState|undefined,changed=0
 function draw(s:CafeState,calm:boolean,t:number,over:boolean,carry:{x:number;y:number}|null){
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  const dpr=Math.min(1.8,devicePixelRatio,Math.sqrt(1200000/(w*h)))
  if(el.width!==Math.floor(w*dpr)||el.height!==Math.floor(h*dpr)){
   renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  }
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
  if(s.guest!==order?.guest){
   guest.clear()
   if(s.guest===2){
    monster(guest,k)
    p(guest,"rod",cream,0,1.992,0,.444,.31,.444)
    for(let i=-1;i<=1;i++)p(guest,"ball",cream,i*.335,2.185,0,.318,i?.279:.361,.334)
    p(guest,"rod",gum,0,1.926,0,.464,.09,.464)
   }else{
    pet(guest,k,s.guest===0)
    for(const side of [-1,1]){
     p(guest,"ball","#ff9a8f",side*.29,.731,.382,.065,.038,.032)
     p(guest,"ball","!#fffced",side*.17-.011,.846,.482,.016)
     p(guest,"ball",cream,side*.259,.215,.34,.131,.092,.126)
    }
    if(!s.guest){
     for(const i of [-1,1])p(guest,"ball",gum,-.29+i*.095,1.098,.35,.113,.079,.061).rotation.z=i*.26
     p(guest,"ball",gold,-.29,1.098,.394,.056)
    }else{
     p(guest,"ball",teal,0,1.115,.05,.355,.17,.307)
     p(guest,"ball",teal,0,1.085,.295,.398,.049,.247)
     p(guest,"ball",gold,0,1.296,.07,.058)
    }
   }
  }
  if(order!==s){
   if(order?.step!==s.step)changed=t
   cup.clear();free();sundae(cup,k,s,custom);order=s
  }
  const served=["done","thanks"].includes(task(s))
  const u=Math.min(w*.176,h*.244)
  const pop=calm?0:Math.max(0,1-(t-changed)*2.8)
  cup.scale.setScalar(u*(carry?.72:over?1.045:1))
  cup.position.set(0,-h*.1+u*.061*Math.sin(pop*Math.PI),110)
  if(carry){
   const rect=el.getBoundingClientRect()
   const bound=(v:number,r:number)=>Math.min(r,Math.max(-r,v))
   cup.position.set(bound(carry.x-rect.left-w*.5,w*.42),bound(rect.top+h*.5-carry.y,h*.29),390)
  }
  guest.scale.setScalar(Math.min(w*.211,h*.379)*(s.guest===2?.526:1))
  guest.position.set(-w*.323,-h*.158+(calm?0:Math.sin(t*(served?6:2))*h*(served?.017:.005)),0)
  guest.rotation.y=.27
  guest.rotation.z=calm?0:served?.077*Math.sin(t*5):-.061
  renderer.render(scene,camera)
 }
 return {draw,dispose(){free();k.release();renderer.dispose()}}
}
