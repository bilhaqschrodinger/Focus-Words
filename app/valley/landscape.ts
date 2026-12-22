import * as T from "three"
import {group,type Kit} from "./models"
import {lights} from "./movement"
import {clamp} from "./navigation"

export const path=(z:number)=>1.32*Math.sin(z*.316)+.59*Math.sin(z*.46)
export function land(x:number,z:number){
 const bank=Math.max(0,Math.abs(x+9.8)-1.86)
 const slope=Math.max(0,Math.abs(x)-7)
 const rolling=.17*Math.sin(.38*z)+.055*Math.sin(.77*x+.47*z)
 return rolling+Math.min(1,slope*.24)*(1.8+1.43*Math.sin(z*.34+x*.28))-(1-clamp(bank,0,1))*2.3
}
export function landscape(scene:T.Scene,k:Kit){
 let seed=371
 function r(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 const pick=(a:string[])=>a[Math.floor(r()*a.length)]
 const p=k.part
 const world=group(scene)
 const grass=new T.PlaneGeometry(66,96,210,274).rotateX(-Math.PI/2).translate(0,0,-14)
 const pos=grass.getAttribute("position")
 const colors=[]
 const tint=new T.Color(),trail=new T.Color("#f4c389"),grassA=new T.Color("#91c83e"),grassB=new T.Color("#51a444")
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,land(x,z))
  const road=Math.abs(x-path(z))+.19*Math.sin(z*1.7)+.33*r()
  const verge=.51+.18*Math.sin(z*1.5+x)+.15*Math.sin(z*.92-x*1.2)+r()*.15
  tint.copy(grassB).lerp(grassA,verge).lerp(trail,clamp((2.13-road)*2.85,0,1)).multiplyScalar(.85+.2*r())
  colors.push(tint.r,tint.g,tint.b)
 }
 grass.setAttribute("color",new T.Float32BufferAttribute(colors,3));grass.computeVertexNormals()
 const ground=new T.Mesh(grass,new T.MeshLambertMaterial({vertexColors:true}))
 ground.receiveShadow=true
 scene.add(ground)
 const river=p(world,"box","#31cdd7",-9.7,-.43,-16,5.2,.1,94)
 river.receiveShadow=false
 for(let i=0;i<266;i++)p(world,"box",pick(["#acffed","#72efe4"]),-11.69+r()*3.9,-.367,-47+r()*64,.12+r()*.86,.01,.032)
 // A sky dome with a warm horizon, a luminous moon and a soft aureole.
 const sky=new T.Mesh(new T.SphereGeometry(116,44,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:`
    varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
    varying vec3 dir;
    void main(){
      vec3 d=normalize(dir);
      vec3 col=mix(vec3(1.,.86,.61),vec3(.154,.552,1.),smoothstep(-.07,.24,d.y));
      col=mix(col,vec3(.025,.18,.72),smoothstep(.15,.61,d.y));
      float r=distance(d,normalize(vec3(-.104,.244,-1.)));
      col+=vec3(.7,.46,.22)*exp(-12.*r);
      col=mix(col,vec3(1.,.99,.79),1.-smoothstep(.056,.058,r));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`}))
 scene.add(sky)
 for(let i=0;i<30;i++){
  const a=r()*Math.PI*2,x=65*Math.sin(a),z=-14+65*Math.cos(a),y=10+r()*12
  for(let j=0;j<6;j++){
   const s=1+r()*2.5
   p(world,"rock","#fff6e7",x+j*2,y+r(),z,s*1.8,s*.73,s)
  }
 }
 // Layered mountain ranges with irregular snow caps.
 for(let i=0;i<52;i++){
  const a=i*2.4,dist=41+r()*22,x=Math.sin(a)*dist,z=-14+Math.cos(a)*dist
  const h=7+r()*15,w=5+r()*10
  const m=group(world,x,-4,z);m.rotation.z=r()*.41-.205
  p(m,"cone",pick(["#708caf","#759ab0","#54799b"]),0,h/2,0,w,h,w*.79)
  if(h>14)p(m,"cone","#f4fdff",0,h*.871,0,w*.287,h*.295,w*.23)
 }
 function pine(x:number,z:number,h:number){
  const y=land(x,z),v=r()
  p(world,"rod","#795035",x,y+h*.19-.21,z,h*.041,h*.51,h*.041)
  for(let j=0;j<3;j++){
   const w=h*(.246-j*.042)
   const green=(v>.49?["#196458","#20885c","#35a360"]:["#106465","#12806c","#269572"])[j]
   p(world,"pine",green,x,y+h*(.435+j*.18),z,w,h*.47,w).rotation.y=v*5+j
  }
 }
 function oak(x:number,z:number,h:number,pink=false){
  const y=land(x,z)
  p(world,"rod","#764125",x,y+h*.31-.3,z,h*.056,h*.73,h*.056)
  for(let j=0;j<16;j++){
   const a=j*2.4,d=h*.34*Math.sqrt(j/16),w=h*(.164+.09*r())
   const c=pink?pick(["#ff928f","#feaf93","#f6777c"]):pick(["#96ba2c","#80b734","#bbd934","#54a83c"])
   p(world,"rock",c,x+Math.cos(a)*d,y+h*.91-d*.56+r()*.58,z+Math.sin(a)*d,w*1.11,w,w).rotation.y=a
  }
 }
 for(let i=0;i<179;i++){
  const x=r()<.5?-13-r()*16:9+r()*20,z=-58+r()*79
  if(x<0&&z>-24&&z<-1&&x>-22)continue
  pine(x,z,3+r()*10)
 }
 for(let i=0;i<43;i++)pine(-20+r()*40,r()<.5?-44-r()*13:12+r()*10,4+r()*8)
 for(const z of [3,-6,-14,-25,-35]){
  oak(7.8,z,6.2+r()*3,z===-14)
  if(z!==-14)oak(-6.98,z-1,5+r()*3,z===-6)
 }
 for(let i=0;i<180;i++){
  const x=(r()<.5?-1:1)*(6.8+r()*.73),z=-39+r()*49,w=.32+r()*.78
  p(world,"rock",pick(["#638979","#658696","#a8ac93","#4d8e45"]),x,land(x,z)-.12,z,w,w*.88,w)
 }
 for(let i=0;i<3120;i++){
  const x=r()*14-7,z=-38+r()*45,edge=Math.abs(x-path(z)),y=land(x,z)
  if(edge<1.76){
   if(r()<.23)p(world,"rock",pick(["#ffe2a6","#d39e69","#e8b780"]),x,y+.002,z,.044+r()*.14,.017,.04+r()*.064)
   continue
  }
  const size=.09+r()*.19
  const col=pick(["#58aa3d","#9bd636","#b2dc3e","#3a9649"])
  p(world,"cone",col,x,y+size*.24,z,.052,size*1.45,.052).rotation.z=r()-.5
  if(r()<.26){
   p(world,"rock",pick(["#ffe043","#fffdf4","#ff8370","#ffbd18","#9562ec"]),x,y+size,z,.076,.071,.076)
  }
 }
 for(let i=0;i<63;i++){
  const z=-37+r()*44,x=path(z)+(r()>.5?1:-1)*(2.52+r()*3.4)
  const y=land(x,z)
  if(i%3===0){
   p(world,"rod","#fff2bc",x,y+.175,z,.089,.36,.089)
   p(world,"rock","#f34424",x,y+.36,z,.279,.187,.279)
   for(let j=0;j<3;j++)p(world,"rock","#fff6cd",x+.14*Math.cos(j*2),y+.5,z+.14*Math.sin(j*2),.049,.032,.049)
  }else for(let j=0;j<5;j++)p(world,"rock",pick(["#358947","#589f33","#8abd33"]),x+r()*.58,y+.061,z+r()*.81,.391,.2+r()*.38,.44)
 }
 // Timber cottages, lit windows and a windmill across the water.
 function cottage(x:number,z:number,s:number,roof:string){
  const g=group(world,x,land(x,z)-.44,z);g.scale.setScalar(s);g.rotation.y=x<0?.68:-.42
  p(g,"box","#fff1ce",0,1.52,0,4,3.29,3.4)
  for(const i of [-1,1]){
   p(g,"box",roof,i*1.14,3.43,0,3.11,.315,4.45).rotation.z=-i*.584
   p(g,"box","#744434",i*1.93,1.4,1.74,.181,2.89,.169)
   p(g,"box","#753b27",i*1.19,1.77,1.76,1.01,1.19,.14)
   p(g,"box","#ffe58b",i*1.19,1.77,1.86,.796,.973,.09)
   p(g,"box","#804430",i*1.19,1.77,1.93,.088,1.07,.09)
  }
  p(g,"box","#875036",0,1.1,1.78,.88,2.18,.13)
  p(g,"box","#efcb97",0,3,0,2,2,3.44).rotation.z=.785
  p(g,"box","#c67954",1.26,3.69,-.67,.55,1.69,.55)
 }
 cottage(-15,-15,1.42,"#d24320");cottage(10,-30,1.65,"#1d7890");cottage(0,-41,1.32,"#c54124")
 const tower=group(world,-12.8,land(-12.8,-24),-24)
 p(tower,"rod","#ffe9be",0,3.1,0,1.96,7.2,1.96)
 p(tower,"cone","#bc3924",0,8.38,0,2.58,3.6,2.58)
 const rotor=group(scene,-12.8,tower.position.y+6.13,-21.8)
 for(let i=0;i<4;i++){
  const blade=group(rotor);blade.rotation.z=i*1.571
  p(blade,"box","#6c3520",0,2.19,0,.152,4.38,.168)
  p(blade,"box","#fff2c9",.37,2.78,0,.652,3.1,.11)
  for(let j=0;j<5;j++)p(blade,"box","#a65e33",.37,1.35+j*.69,.081,.69,.063,.043)
 }
 p(rotor,"ball","#673528",0,0,.11,.38)
 for(const x of [-5.96,5.96]){
  for(let i=0;i<22;i++){
   const z=6-i*2
   if(x<0&&z<-11&&z>-23)continue
   p(world,"box","#ad6534",x,land(x,z)+.431,z,.21,1.16,.21)
   for(const h of [.34,.74]){
    const bar=p(world,"box","#ce8b49",x,land(x,z-1)+h,z-1,.128,.135,2.06)
    bar.rotation.x=(land(x,z-2)-land(x,z))/2
   }
  }
 }
 for(const [x,z] of lights){
  const y=land(x,z)
  p(world,"box","#794024",x,y+1.24,z,.184,2.58,.178)
  p(world,"box","#ffd060",x,y+2.55,z,.46,.61,.46)
  p(world,"cone","#235366",x,y+3.046,z,.52,.52,.52)
  p(world,"box","#583126",x,y+2.25,z,.59,.107,.59)
  for(const i of [-1,1])for(const j of [-1,1])p(world,"box","#76432a",x+i*.222,y+2.55,z+j*.222,.052,.6,.052)
 }
 for(const z of [-9,-22]){
  for(const x of [-4.45,4.45])p(world,"rod","#76492e",x,1.98,z,.1,4.7,.1)
  for(let i=-8;i<=8;i++){
   const x=i*.519,y=3.55+x*x*.038
   p(world,"box","#875338",x,y,z,.55,.039,.044).rotation.z=x*.076
   p(world,"cone",["#ffbe34","#f55130","#fff4bd","#1bafac"][(i+8)%4],x,y-.233,z,.209,.512,.066).rotation.z=Math.PI
  }
 }
 k.bake(world)
 return {ground,sky,rotor}
}
