import * as T from "three"
import {group,type Kit} from "./models"
import {land} from "./landscape"

export function beach(scene:T.Scene,k:Kit){
 const p=k.part,world=group(scene),rotor=group(scene)
 let seed=685
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const sky=new T.Mesh(new T.SphereGeometry(115,44,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;void main(){
   vec3 d=normalize(dir);
   vec3 c=mix(vec3(1.,.46,.18),vec3(.76,.17,.31),smoothstep(-.04,.144,d.y));
   c=mix(c,vec3(.098,.037,.32),smoothstep(.09,.36,d.y));
   c=mix(c,vec3(.007,.018,.134),smoothstep(.32,.72,d.y));
   float a=distance(d,normalize(vec3(.146,.108,-1.)));
   c+=vec3(.79,.48,.12)*exp(-10.*a);
   c=mix(c,vec3(1.,.88,.46),1.-smoothstep(.081,.083,a));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 scene.add(sky)
 const sand=new T.PlaneGeometry(18,50,80,176).rotateX(-Math.PI/2).translate(0,0,-15)
 const pos=sand.getAttribute("position"),colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const coast=Math.max(0,Math.abs(x)-6.4+.29*Math.sin(z*.9),Math.abs(z+15)-21)
  pos.setY(i,land(x,z)-coast*.63)
  const c=new T.Color(coast>.55?"#dfa982":"#ffd596").multiplyScalar(.9+rnd()*.14)
  colors.push(c.r,c.g,c.b)
 }
 sand.setAttribute("color",new T.Float32BufferAttribute(colors,3));sand.computeVertexNormals()
 const ground=new T.Mesh(sand,new T.MeshLambertMaterial({vertexColors:true}))
 ground.receiveShadow=true;scene.add(ground)
 p(world,"box","#26b4cc",0,-.56,-12,155,.1,150)
 for(let i=0;i<650;i++){
  const x=(7+rnd()*39)*(i%2?1:-1),z=-60+rnd()*90
  p(world,"box",i%4?"#92ede6":"#ffeeaa",x,-.484,z,.4+rnd()*2,.012,.064)
 }
 const stars=new T.BufferGeometry(),points=[]
 for(let i=0;i<2100;i++){
  const a=rnd()*Math.PI*2,b=.09+rnd()*1.45
  points.push(70*Math.cos(a)*Math.cos(b),70*Math.sin(b),70*Math.sin(a)*Math.cos(b))
 }
 stars.setAttribute("position",new T.Float32BufferAttribute(points,3))
 sky.add(new T.Points(stars,new T.PointsMaterial({color:"#ffebc5",size:.198,fog:false})))
 for(const side of [-1,1]){
  for(let i=0;i<9;i++){
   const x=side*(27+rnd()*18),z=-56+i*10
   p(world,"rock","#674580",x,-1.6,z,9,3+rnd()*5,7)
  }
  for(let i=0;i<4;i++){
   const boat=group(world,side*(14+rnd()*7),-.38,-37+i*13)
   p(boat,"soft","#883844",0,.02,0,3.6,.62,1.1)
   p(boat,"rod","#814046",0,2,0,.06,4,.06)
   p(boat,"cone",i%2?"#fff7e2":"#ff794f",.64,2,0,.82,3,.117).rotation.z=.34
  }
  for(let j=0;j<7;j++){
   const x=side*6.64,z=3-j*6.4+rnd()*1.5,h=4.2+rnd()*2.3
   const palm=group(world,x,land(x,z)-.3,z)
   for(let a=0;a<9;a++)p(palm,"rod",a%2?"#944929":"#b55937",side*a*a*.012,h*(a+.5)/9,0,.249-.009*a,h/8.4,.246-.009*a).rotation.z=-side*a*.044
   for(let i=0;i<10;i++){
    const leaf=group(palm,side*.95,h-.09,0);leaf.rotation.y=i*.628
    p(leaf,"rock",i%2?"#118872":"#30ad75",1.14,.12,0,1.72,.223,.61).rotation.z=.144
    p(leaf,"rock",i%2?"#188069":"#239368",2.38,-.23,0,.882,.144,.38).rotation.z=-.771
   }
   for(const dx of [-.38,.38])p(palm,"ball","#803d22",side*.9+dx,h-.504,.27,.297,.347,.311)
   for(let i=0;i<10;i++)p(palm,"rock",i%2?"#3a9991":"#72cb74",rnd()-.5,.25,rnd()*2-1,.45,.47,.5)
  }
  for(let i=0;i<14;i++){
   const z=4-i*3,x=side*6.14,y=land(x,z)
   p(world,"rod","#99513f",x,y+.34,z,.12,.8,.12)
   p(world,"ball","#ffd466",x,y+.77,z,.176)
   if(i<13)p(world,"rod","#eed195",x,land(x,z-1.5)+.54,z-1.5,.042,3.06,.042).rotation.x=1.57+(land(x,z-3)-y)/3
  }
 }
 for(let i=0;i<200;i++){
  const z=-36+rnd()*41,x=(i%2?1:-1)*(2.8+rnd()*3)
  p(world,"rock",["#f77e72","#ffecc7","#fde293","#fb9983"][i%4],x,land(x,z),z,.12,.07,.154)
 }
 for(const z of [-9,-20,-31]){
  for(const i of [-1,1])p(world,"rod","#a74e32",i*5.97,2.42,z,.097,5.36,.097)
  for(let i=-9;i<=9;i++){
   const x=i*.646,y=4.03+.031*x*x
   p(world,"box","#6a3c46",x,y,z,.69,.039,.048).rotation.z=.062*x
   if(i%2===0){
    p(world,"ball",i%4?"#ffbd3a":"#ff555c",x,y-.282,z,.22,.301,.224)
    p(world,"rod","#bb5345",x,y-.57,z,.113,.062,.113)
    p(scene,"ball","!#ffefb3",x,y-.27,z+.09,.183,.197,.172)
   }
  }
 }
 // A striped lighthouse and an outdoor party stage.
 const tower=group(world,10,-.51,-38)
 p(tower,"rock","#725986",0,0,0,5,1.48,5)
 for(let i=0;i<7;i++)p(tower,"rod",i%2?"#ee4e42":"#fff5de",0,1+i*1.47,0,2-i*.118,1.52,2-i*.118)
 p(tower,"rod","#453969",0,10.93,0,1.8,.27,1.8)
 p(tower,"cone","#aa3156",0,13.53,0,1.96,1.97,1.96)
 p(scene,"rod","!#ffe9a1",10,11.26,-38,1.129,1.62,1.129)
 for(let i=0;i<37;i++){
  const x=(rnd()-.5)*63,y=3+rnd()*16,z=-42-rnd()*19
  p(scene,"rock","!#ffdf8f",x,y,z,.153,.255,.139)
 }
 p(world,"rod","#b34b42",0,-.044,-34,4.08,.398,3.3)
 for(let i=0;i<12;i++){
  const x=(i%2?-1:1)*(2.24+rnd()*1.07),y=1.4+rnd()*2.83
  p(world,"rod","#ffe0b0",x,y/2,-34.8,.014,y,.014)
  p(world,"ball",["#ff6376","#ffc341","#579aea","#73e5c3"][i%4],x,y,-34.8,.387,.515,.399)
 }
 for(let i=0;i<5;i++){
  const arm=group(world,0,4.9,-35);arm.rotation.z=i*1.257
  p(arm,"cone","#ffd338",0,.65,0,.491,1.59,.33)
 }
 p(world,"rod","#502c55",0,2.38,-35,.105,4.8,.105)
 k.bake(world)
 return {sky,ground,rotor}
}

export function guests(duck:T.Group,bee:T.Group,{part:p}:Kit){
 p(duck,"ball","#ffac1f",0,.39,0,.52,.38,.47)
 p(duck,"ball","#ffe05b",0,.967,.108,.535,.488,.49)
 p(duck,"ball","#fa6418",0,.865,.609,.247,.089,.175)
 p(bee,"ball","#52283c",0,.773,0,.526,.545,.535)
 p(bee,"ball","#ffbb23",0,.772,.189,.527,.51,.449)
 p(bee,"ball","#432136",0,.73,.603,.087,.044,.05)
 for(const i of [-1,1]){
  p(duck,"ball","#ffdf59",i*.414,.474,0,.202,.25,.354)
  p(duck,"ball","#4b2734",i*.212,1.03,.556,.061,.083,.038)
  p(duck,"ball","#ff801b",i*.229,.071,.217,.148,.075,.232)
  p(bee,"ball","#ecfbff",i*.517,1.02,-.088,.265,.427,.128).rotation.z=-i*.58
  p(bee,"ball","#361d40",i*.194,.842,.599,.047,.071,.036)
  p(bee,"rod","#38213c",i*.213,1.311,.099,.024,.446,.024).rotation.z=-i*.4
  p(bee,"ball","#482344",i*.298,1.515,.098,.071)
 }
}
export function partyProps(table:T.Group,cake:T.Group,{part:p}:Kit){
 for(const x of [-.646,.646])p(table,"box","#a85433",x,.451,0,.145,.93,.67)
 p(table,"soft","#ff7357",0,.947,0,2.17,.174,1.18)
 p(table,"rod","#ffae27",0,1.334,0,.308,.63,.308)
 p(table,"rod","#fff6d3",0,1.671,0,.338,.099,.338)
 for(const i of [-1,1])p(table,"rod","#49cbca",i*.61,1.2,0,.135,.33,.135)
 p(cake,"rod","#7c494d",0,.5,0,.25,.95,.25)
 p(cake,"rod","#ffcc72",0,1,0,1.42,.173,1.42)
 for(let i=0;i<3;i++){
  p(cake,"rod","#ff8097",0,1.288+i*.444,0,1.12-i*.255,.442,1.12-i*.255)
  p(cake,"rod","#ffefc0",0,1.479+i*.444,0,1.162-i*.255,.136,1.162-i*.255)
  p(cake,"rod","#52cee0",(i-1)*.359,2.625,0,.067,.423,.067)
  p(cake,"ball","!#ffe684",(i-1)*.359,2.944,0,.081,.149,.08)
 }
}
