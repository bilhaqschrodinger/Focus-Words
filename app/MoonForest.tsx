import type {Bookmark} from "./episode"

function Friend({cat,x}:{cat:boolean;x:number}){
 const coat=cat?"#ff9e40":"#db8f56"
 return <g transform={`translate(${x} 213)`}>
  <ellipse cy="36" rx="44" ry="6" fill="#202347" opacity=".32"/>
  <path d="M17 27Q47 28 42 3" stroke={coat} strokeWidth="10" fill="none" strokeLinecap="round"/>
  <ellipse cy="13" rx="26" ry="24" fill={coat}/>
  <ellipse cy="18" rx="15" ry="18" fill="#ffefcb"/>
  {[-1,1].map(i=><g key={i} transform={"scale("+i+" 1)"}>
   <ellipse cx="15" cy="31" rx="12" ry="7" fill="#ffefcb"/>
   {cat?<><path d="M9 -41Q35 -71 32 -13" fill={coat}/><path d="M15 -39Q31 -59 28 -24" fill="#ff8981"/></>:<ellipse cx="30" cy="-13" rx="12" ry="25" fill="#824033" transform="rotate(-16 30 -13)"/>}
  </g>)}
  <ellipse cy="-16" rx="34" ry="28" fill={coat}/>
  {cat?<path d="M-11 -42L-7 -32L-3 -43L2 -32L8 -43" fill="#d76130"/>:<ellipse cy="-24" rx="10" ry="20" fill="#ffefcb"/>}
  <ellipse cy="-6" rx="18" ry="13" fill="#ffefcb"/>
  <path d="M-9 -5Q-6 2 0 -6Q6 2 9 -5" fill="none" stroke="#5d3848" strokeWidth="2"/>
  <ellipse cy="-11" rx="5" ry="3.7" fill={cat?"#e67571":"#473039"}/>
  {[-15,15].map(x=><g key={x}><ellipse cx={x} cy="-20" rx="5" ry="6" fill="#1b1935"/><circle cx={x-1} cy="-22" r="1.8" fill="white"/></g>)}
 </g>
}

function Treasure({item}:{item:string}){
 if(item==="lamp")return <g transform="translate(602 221)">
  <circle cy="-38" r="103" fill="url(#light)"/>
  <path d="M0 0V-44" stroke="#a45c34" strokeWidth="10"/>
  <ellipse rx="26" ry="8" fill="url(#horn)"/>
  <path d="M-22 -77H22L38 -32Q0 -25 -38 -32Z" fill="url(#horn)"/>
  <ellipse cy="-32" rx="37" ry="6" fill="#fff59c"/>
 </g>
 if(item==="key")return <g transform="translate(508 137) rotate(-35)" stroke="#ffce55" fill="none" strokeWidth="9" strokeLinecap="round">
  <circle r="55" fill="url(#light)" stroke="none"/><circle cx="-22" r="14"/><path d="M-8 0H31M28 0V13M13 0V10"/>
 </g>
 return <g transform="translate(329 229)">
 {item==="ball"?<><circle r="24" fill="#fff3dc"/><path d="M0 -12L12 -4L8 10H-8L-12 -4ZM-15 -19L0 -24L15 -19L0 -18ZM-23 7L-15 19L-20 6M23 7L15 19L20 6" fill="#244373"/></>:
 <><path d="M-14 0L-40 -15V15Z" fill="#5eb5d5"/><ellipse rx="29" ry="16" fill="#8fdaef"/><circle cx="17" cy="-3" r="4" fill="#25204a"/></>}
 </g>
}

function Piko({happy}:{happy:boolean}){
 return <g>
  <ellipse cy="84" rx="87" ry="12" fill="#132455" opacity=".28"/>
  {[-1,1].map(i=><g key={i} transform={"scale("+i+" 1)"}>
   <path d="M38 -44Q61 -60 64 -81C66 -99 90 -61 72 -30" fill="url(#horn)"/>
   <ellipse cx="33" cy="74" rx="26" ry="15" fill="url(#fur)"/>
   <ellipse cx="60" cy="38" rx="16" ry="29" fill="url(#fur)" transform={happy?"rotate(58 60 26)":"rotate(-23 60 38)"}/>
  </g>)}
  <path d="M-58 27Q-82 -58 -14 -63Q-24 -70 -18 -77Q0 -76 4 -68Q12 -83 26 -79L20 -64Q81 -51 58 27Q65 78 0 80Q-65 78 -58 27" fill="url(#fur)"/>
  <ellipse cy="52" rx="37" ry="24" fill="#c9f5d4"/>
  <path d="M-32 32L-49 68L-30 65L-25 72L-15 32" fill="#df4e40"/>
  <path d="M-54 23Q0 53 54 23" stroke="url(#scarf)" strokeWidth="17" strokeLinecap="round" fill="none"/>
  <circle cx="-24" cy="35" r="10" fill="url(#horn)"/>
  <ellipse cy="-14" rx="73" ry="53" fill="url(#fur)"/>
  <ellipse cy="-6" rx="60" ry="39" fill="url(#face)"/>
  {[-1,1].map(i=><g key={i} transform={"scale("+i+" 1)"}>
   <ellipse cx="40" cy="5" rx="11" ry="6.5" fill="#ff9281" opacity=".83"/>
   <ellipse cx="26" cy="-9" rx="10" ry="13" fill="url(#eye)"/>
   <circle cx="22" cy="-14" r="4" fill="white"/>
   <circle cx="30" cy="-5" r="1.7" fill="#a0fff5"/>
   <path d={happy?"M19 -29Q25 -34 32 -30":"M18 -32Q22 -27 30 -27"} fill="none" stroke="#206367" strokeWidth="4" strokeLinecap="round"/>
   <ellipse cx="12" cy="-52" rx="5" ry="7" fill="#aaffcb" opacity=".68"/>
  </g>)}
  {happy?<><path d="M-14 4Q0 8 14 4Q11 21 0 21Q-11 21 -14 4" fill="#442843"/><path d="M-8 17Q0 10 8 17Q0 25 -8 17" fill="#ff8284"/><path d="M-10 5L-6 12L-3 6" fill="white"/></>:<ellipse cy="10" rx="6" ry="7" fill="#40304d"/>}
 </g>
}

export function MoonForest({state:b}:{state:Bookmark}){
 const {scene,solved,friend}=b
 const dark=scene==="lamp"&&!solved
 const gate=scene==="key"||scene==="door"||scene==="end"
 const open=scene==="end"||(scene==="door"&&solved)
 const item=scene==="lamp"&&solved?"lamp":scene==="fish"&&solved?"fish":scene==="ball"&&solved?"ball":scene==="key"&&solved?"key":null
 const caption=open?"Piko tersenyum di depan Pintu Bulan yang terbuka":gate?"Piko dan temannya tiba di Pintu Bulan":dark?"Piko tersesat di hutan malam":"Hutan Piko diterangi cahaya hangat"
 return <div className="forest" role="img" aria-label={caption}>
 <svg viewBox="0 0 960 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stopColor={dark?"#172950":open?"#6579c4":"#29478d"}/><stop offset=".78" stopColor={dark?"#668ac1":open?"#ffce94":"#b9b1ff"}/></linearGradient>
  <radialGradient id="fur" cx=".36" cy=".24" r=".76"><stop stopColor="#89ffe0"/><stop offset=".68" stopColor="#2aceb8"/><stop offset="1" stopColor="#12818b"/></radialGradient>
  <radialGradient id="face" cy=".3" r=".78"><stop stopColor="#ffffe7"/><stop offset=".8" stopColor="#fff2ca"/><stop offset="1" stopColor="#edc798"/></radialGradient>
  <radialGradient id="eye" cy=".18" r=".8"><stop stopColor="#665375"/><stop offset=".5" stopColor="#141e39"/><stop offset="1" stopColor="#453648"/></radialGradient>
  <radialGradient id="horn" cx=".3" cy=".22" r=".8"><stop stopColor="#fff5ab"/><stop offset=".65" stopColor="#ffca58"/><stop offset="1" stopColor="#e68728"/></radialGradient>
  <linearGradient id="scarf" x2="0" y2="1"><stop stopColor="#ff9b65"/><stop offset=".66" stopColor="#ff6549"/><stop offset="1" stopColor="#d24149"/></linearGradient>
  <radialGradient id="light"><stop stopColor="#fff6a8" stopOpacity=".95"/><stop offset="1" stopColor="#ffd876" stopOpacity="0"/></radialGradient>
  <radialGradient id="grass" cy=".06" r=".86"><stop stopColor={dark?"#528b9f":"#80d2af"}/><stop offset=".7" stopColor="#286181"/><stop offset="1" stopColor="#183769"/></radialGradient>
  <g id="pine"><path d="M0 -177Q-4 -132 -36 -87L-20 -90Q-33 -55 -54 -32L-31 -36L-62 0H62L31 -36L54 -32Q33 -55 20 -90L36 -87Q4 -132 0 -177"/></g>
  <path id="spark" d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9" fill="#fff3a5"/>
  <g id="plant">{[-59,-26,8,47,74].map((a,i)=><ellipse key={a} cy="-24" rx="11" ry="30" transform={"rotate("+a+")"} fill={["#186489","#288d98","#44af9f","#278596","#135676"][i]}/>)}</g>
  <g id="shroom"><rect x="-6" y="-21" width="12" height="23" rx="6" fill="#ffdc9f"/><path d="M-24 -18C-24 -48 22 -55 24 -18Q0 -10 -24 -18" fill="url(#scarf)"/><circle cx="-7" cy="-31" r="5" fill="#fff1ce"/><circle cx="10" cy="-26" r="3" fill="#fff1ce"/></g>
 </defs>
 <path fill="url(#sky)" d="M0 0H960V300H0Z"/>
 <circle cx="535" cy="60" r="87" fill="url(#light)" opacity=".45"/>
 <path transform="translate(38 -11) scale(.91)" d="M541 26A32 32 0 1 0 565 74A29 29 0 0 1 541 26" fill="#fff4be"/>
 {Array.from({length:43},(_,i)=><circle key={i} cx={(i*227)%960} cy={9+(i*71)%147} r={i%3*.55+.6} fill="#fffada" opacity=".78"/>)}
 {[233,339,478,603,734].map((x,i)=><use key={x} href="#spark" x={x} y={27+i%3*31}/>)}
 <path d="M0 100Q220 69 508 202Q790 44 960 72V265H0" fill="#5469a0"/>
 {Array.from({length:22},(_,i)=><use key={i} href="#pine" transform={`translate(${i*46} 227) scale(${.38+Math.abs(i-11)*.046+i%4*.08})`} fill={i%2?"#34537e":"#2b4875"}/>)}
 {["","translate(960 0) scale(-1 1)"].map(t=><g key={t} transform={t}>
 <use href="#pine" transform="translate(245 243) scale(1.22)" fill="#1e4167"/>
 <path d="M-10 -20H155Q147 53 210 60Q261 63 275 -10H301Q289 101 176 103Q194 230 280 260H0" fill="#192e57"/>
 <path d="M90 -4Q84 152 133 206M116 0Q116 150 165 206" fill="none" stroke="#253e68" strokeWidth="12" strokeLinecap="round"/>
 {[30,108,180,216,291].map((x,i)=><circle key={x} cx={x} cy={i===4?-39:0} r={95-i*9} fill={i%2?"#155373":"#1c6381"}/>)}
 <use href="#plant" transform="translate(216 243) scale(1.5)"/>
 </g>)}
 <ellipse cx="480" cy="354" rx="670" ry="145" fill="url(#grass)"/>
 {!dark&&<ellipse cx="480" cy="221" rx="258" ry="120" fill="url(#light)" opacity=".58"/>}
 {gate&&<g transform="translate(597 223)">
 <ellipse rx="94" ry="10" opacity=".3" fill="#173055"/>
 <path d="M-64 0V-99A64 64 0 0 1 64 -99V0Z" fill={open?"#fff8bf":"#764a60"} stroke="#44315c" strokeWidth="19"/>
 <path d="M-64 0V-99A64 64 0 0 1 64 -99V0Z" stroke="#ffce78" strokeWidth="6" fill="none"/>
 {open?<><circle cy="-60" r="142" fill="url(#light)"/><path d="M-36 0V-39L0 -72L36 -39V0" fill="#f5ae63"/><path d="M-43 -36L0 -78L43 -36" stroke="#bf5761" strokeWidth="13" fill="none"/><rect x="-11" y="-30" width="22" height="30" rx="8" fill="#ab5c56"/></>:<>
 {[-38,-13,13,38].map(x=><path key={x} d={`M${x} -139V-5`} stroke="#593955" strokeWidth="3"/>)}
 <circle cy="-108" r="34" fill="#453663" stroke="#ffc870" strokeWidth="4"/>
 <path d="M5 -131A23 23 0 1 0 20 -98A22 22 0 0 1 5 -131" fill="#ffe088"/>
 <circle cx="39" cy="-51" r="12" fill="url(#horn)"/>
 </>}
 </g>}
 <g transform={`translate(${gate?398:friend?432:480} 155) scale(1.04)`}><Piko happy={solved||scene==="guide"||open}/></g>
 {["","translate(960 0) scale(-1 1)"].map(t=><g key={t} transform={t}>
 {[3,91,159,231,287,333].map((x,i)=><use key={x} href="#plant" transform={`translate(${x} 304) scale(${2.1-i*.28})`}/>)}
 <use href="#shroom" transform="translate(268 270) scale(1.2)"/><use href="#shroom" transform="translate(306 279) scale(.66)"/>
 </g>)}
 {Array.from({length:14},(_,i)=><g key={i} transform={`translate(${64+(i*129)%818} ${131+i*49%142})`}><circle r="14" fill="url(#light)" opacity=".45"/><circle r="2.5" fill="#ffef8d"/></g>)}
 {scene==="guide"&&<><Friend cat x={332}/><Friend cat={false} x={628}/></>}
 {friend&&<Friend cat={friend==="cat"} x={gate?513:554}/>}
 {item&&<Treasure item={item}/>}
 </svg>
 </div>
}
