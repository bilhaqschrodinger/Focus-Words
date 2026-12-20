import {Clay,cos,sin,pi,tau,unit,dot,type V} from "./geometry"
const white="fff8e9",gold="ffc339",wood="c57940",brown="834326",teal="209f97",blue="3b89e6",ink="333445"
function leaf(m:Clay,x:number,y:number,z:number){
 m.blob("6bb838",x,y,z,.178,.378,.082,-1.029,0,24,.36)
 m.tube("519b30",[[x-.226,y-.137,z+.035],[x,y+.006,z+.14],[x+.247,y+.121,z+.048]],.019,.006)
}
export function item(m:Clay,w:string){
 const b=m.blob.bind(m),t=m.tube.bind(m),box=m.box.bind(m),lathe=m.lathe.bind(m)
 const pair=[-1,1]
 const disk=(c:string,y:number,r:number,h:number)=>lathe(c,0,y,0,[[0,0],[r*.94,0],[r,h*.17],[r,h*.84],[r*.94,h],[0,h]])
 switch(w){
 case "apple":
  m.surface(52,36,"ee403c",(u,v)=>{
   const a=tau*u, f=pi*(v-.5),r=.779*cos(f)*(1+.14*sin(f))*(1+.028*cos(5*a))
   return [sin(a)*r,.806*sin(f)*(1-.28*Math.exp(-r*r*19)),r*cos(a)]
  })
  t(brown,[[0,.528,0],[-.075,.852,0],[-.189,1.058,.048]],.063,.048)
  leaf(m,.206,.978,0);break
 case "egg":
  b("fff1d9",0,0,0,.635,.884,.635,.145,0,48,.14)
  break
 case "bean":
  m.yaw=-.31;m.pitch=-.43
  m.surface(48,32,"a83234",(u,v)=>{
   const a=tau*u, f=pi*(v-.5),x=.87*sin(f),r=cos(f)
   return [x,.557*x*x+.445*r*cos(a)+.195*x,.477*r*sin(a)]
  })
  b("f3c192",-.052,-.319,.276,.259,.071,.079,.18,.64);break
 case "cake":
  m.pitch=.31
  for(let i=0;i<6;i++)disk(i%2===0?"ed8592":i===5?"fff5de":"ffe0cf",-.46+i*.153,.755,.16)
  for(let i=0;i<13;i++)b(white,.645*cos(tau*i/13),.451,.645*sin(tau*i/13),.117,.09,.117)
  b(white,0,.525,0,.38,.128,.38)
  b("eb3549",0,.704,0,.255,.292,.255,-.226,0,36,.26)
  for(let i=0;i<6;i++)b("5caa37",.135*cos(tau*i/6),.537,.135*sin(tau*i/6),.111,.046,.115)
  for(let i=0;i<8;i++)b("ffd47b",.249*cos(tau*i/8),.691,.249*sin(tau*i/8),.021)
  break
 case "bread":
  m.pitch=.35;m.yaw=-.48
  box("db7f2a",0,-.121,0,1.81,.842,.96,.185)
  for(const x of [-.603,0,.603])b("f1a142",x,.199,0,.402,.382,.556,-.091)
  for(const s of pair)box("ffdc96",s*.904,-.102,0,.013,.635,.807,.006)
  break
 case "cheese":
  m.yaw=-.46;m.pitch=.34
  for(let i=0;i<2;i++){
   const z=i===0?-.05:.05
   box("ffca33",0,0,z,1.63,.853,.91,.107)
  }
  for(const s of pair){
   for(const [x,y,r] of [[-.51,-.11,.144],[-.11,.21,.094],[.247,-.102,.196],[.602,.174,.081]])
    b("eb9320",x,y,s*.501,r,r,.018)
   b("e79317",s*.814,.04,0,.019,.161,.161)
   for(const [x,z,r] of [[-.49,.14,.137],[-.08,-.126,.18],[.42,.083,.116]])b("ed9c22",x,s*.427,z,r,.015,r)
  }
  break
 case "banana":
  m.yaw=-.191
  t("ffce29",[[-.992,.22,0],[-.475,-.89,0],[.721,-.773,0],[.905,.51,0]],.107,.17,34)
  t("ffe045",[[-.825,-.039,0],[-.409,-.75,0],[.619,-.717,0],[.879,.286,0]],.171,.222,34)
  t("efb52d",[[.88,.439,0],[.901,.72,0],[1.016,.823,0]],.128,.077)
  b(brown,1.02,.831,0,.076,.039,.077,-.646)
  b(brown,-.994,.223,0,.105,.046,.116,.49)
  break
 case "grape":
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){
   const a=tau*i/(6-j)+j*.514,r=.433-j*.111
   b(i%2?"8853c7":"a765dd",r*cos(a),.417-j*.376,r*sin(a),.278,.288,.278)
  }
  b("9056c9",0,-.704,0,.246)
  t("88512c",[[0,.45,0],[.148,.865,0],[-.063,1.092,0]],.057)
  leaf(m,-.288,.877,.152)
  break
 case "butter":
  m.pitch=.42;m.yaw=-.482
  box("e3f2fa",0,-.39,0,2.194,.173,1.37,.084)
  box("ffdf67",0,-.028,0,1.65,.553,.917,.091)
  box("fff092",-.219,.317,.001,.594,.137,.647,.052,-.068)
  break
 case "coffee":case "cup":{
  const coffee=w==="coffee",color=coffee?"b25732":"52b5ed"
  m.pitch=.398;m.yaw=-.287
  if(coffee)disk("f3d7b6",-.677,1.034,.12)
  lathe(color,0,0,0,[[0,-.556],[.35,-.556],[.43,-.51],[.605,-.362],[.694,-.19],[.751,.211],[.758,.452],[.736,.489],[.683,.487],[.657,.456],[.641,-.025],[.578,-.209],[.32,-.43],[0,-.43]])
  t(color,[[.702,.299,0],[1.344,.497,0],[1.273,-.429,0],[.663,-.244,0]],.103,.098,32)
  if(coffee){
   disk("533024",.348,.654,.031)
   for(let i=0;i<12;i++)b("cc8341",.586*cos(i*.1),.379,.586*sin(i*.1),.021+.011*sin(i*6.87),.008,.025)
  }
  break}
 case "bed":
  m.pitch=.418;m.yaw=-.732
  for(const x of pair)for(const z of pair)box(brown,x*.659,-.411,z*.956,.173,.495,.172)
  box(wood,0,-.202,0,1.534,.222,2.216)
  box(wood,0,.168,-1.043,1.537,1.057,.176,.085)
  box(white,0,.019,0,1.46,.29,2.111,.127)
  box("65b3f2",0,.077,.375,1.515,.355,1.475,.15)
  box("9cd9fc",0,.148,-.225,1.548,.301,.272,.105)
  box("fffafa",0,.269,-.697,1.137,.264,.57,.128)
  break
 case "key":
  m.yaw=-.26
  m.surface(50,18,gold,(u,v)=>{
   const a=tau*u,r=.377+.115*cos(tau*v)
   return [.299+r*cos(a),.494+r*sin(a),.107*sin(tau*v)]
  })
  box("ffc435",-.293,-.369,0,.214,1.298,.174,.07,-.603)
  box("ed9c1e",-.22,-.403,.081,.044,1.098,.038,.016,-.603)
  for(let i=0;i<3;i++)box(gold,-.399+i*.119,-.862+i*.174,0,i===1 ? .268:.415,.145,.156,.036,-.603)
  break
 case "book":
  m.pitch=.62;m.yaw=-.41
  box("fff4db",0,0,0,1.174,.394,1.615,.035)
  for(const s of pair)box(blue,0,s*.225,0,1.299,.098,1.736,.044)
  box("2664bf",-.594,0,0,.182,.538,1.73,.09)
  for(const y of [-.09,0,.09])box("ead7ae",0,y,0,1.181,.014,1.621,.005)
  box("ffe09b",.028,.275,-.295,.756,.01,.423,.004)
  box("276dc8",.026,.284,-.291,.658,.014,.329,.005)
  box("ff644b",.249,0,.836,.147,.031,.355,.014)
  break
 case "chair":
  m.yaw=-.536;m.pitch=.235
  box("e79b52",0,-.066,0,1.246,.21,1.18,.092)
  for(const x of pair)for(const z of pair)t(wood,[[x*.455,-.153,z*.435],[x*.526,-1.029,z*.508]],.084,.073)
  for(const x of [-.503,-.25,0,.25,.503])t(wood,[[x,-.087,-.45],[x,1.015,-.606]],.065)
  box("db8841",0,.961,-.601,1.333,.321,.202,.098)
  break
 case "door":
  box(brown,0,0,0,1.382,2.166,.217)
  for(const i of pair){
   box("d98236",0,0,.127*i,1.197,1.97,.075,.022)
   for(const j of pair){
    box("b25a21",0,j*.46,.18*i,.936,.723,.054,.024)
    box("e7994a",0,j*.46,.211*i,.799,.588,.049,.018)
   }
   b(gold,.47,-.004,.242*i,.093)
  }
  break
 case "clock":
  m.yaw=-.162;m.pitch=.047
  lathe(teal,0,0,0,[[0,-.158],[.89,-.158],[.974,-.092],[1,.058],[.981,.168],[.929,.209],[.886,.209],[.846,.151],[0,.147]],1,1,pi/2)
  b(white,0,0,.155,.871,.871,.042)
  for(let i=0;i<12;i++)box(ink,.734*sin(tau*i/12),.734*cos(tau*i/12),.18,.047,.147,.05,.02,-tau*i/12)
  t(ink,[[0,0,.228],[0,.515,.228]],.05)
  t(ink,[[0,0,.23],[.402,0,.23]],.048)
  b("f47445",0,0,.263,.087)
  break
 case "lamp":
  lathe("ef9432",0,0,0,[[0,-.914],[.446,-.914],[.492,-.851],[.474,-.78],[.118,-.704],[.066,.271],[0,.315]])
  b(gold,0,-.507,0,.391,.361,.391)
  lathe("ffae32",0,0,0,[[.685,.016],[.716,.053],[.412,.895],[.399,.921],[.361,.92],[.349,.899],[.653,.04],[.685,.016]])
  b("fff0ab",0,.252,0,.232)
  t(brown,[[.194,.2,.138],[.194,-.158,.138]],.013)
  b(gold,.194,-.172,.138,.045)
  break
 case "ball":{
  // Twelve pentagons sit on the vertex directions of an icosahedron.
  const dirs:V[]=[]
  for(const x of pair)for(const y of pair)for(let j=0;j<3;j++){
   const a:V=[0,0,0];a[j]=x;a[(j+1)%3]=y*1.618;dirs.push(unit(a))
  }
  m.yaw=-.4
  b(p=>{
   let first=0,second=0
   for(const d of dirs){const score=dot(d,p);if(score>first){second=first;first=score}else if(score>second)second=score}
   const panel=dot(p,unit([0,1,-1.618]))>=first-1e-6?"178779":"263347"
   return first-second>.199?panel:first-second>.176?"a6b1bc":"fffdf6"
  },0,0,0,1,1,1,0,0,134)
  break}
 case "bell":
  lathe(gold,0,0,0,[[.865,-.594],[.904,-.513],[.879,-.444],[.708,-.29],[.625,.223],[.574,.495],[.432,.663],[.184,.759],[0,.764],[0,.648],[.388,.55],[.51,.203],[.586,-.285],[.77,-.55],[.865,-.594]])
  for(const s of pair)b("e5583c",s*.058,.104,.646,.088,.15,.058,-s*.598,.15)
  t(brown,[[0,.658,0],[0,-.545,0]],.053)
  b("e48520",0,-.57,0,.218)
  t(gold,[[-.142,.71,0],[-.319,1.234,0],[.319,1.234,0],[.142,.71,0]],.069)
  break
 default:throw Error("Unknown model "+w)
 }
}