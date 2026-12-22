import {center,keys,isSwitch,lines,segment,stops,tracks,type Rail,type Stop} from "./network"

function Symbols(){
 return <defs>
  <linearGradient id="fir" x2=".25" y2="1"><stop stopColor="#77c95f"/><stop offset="1" stopColor="#188168"/></linearGradient>
  <linearGradient id="sea" x2=".8" y2="1"><stop stopColor="#47d9dd"/><stop offset="1" stopColor="#3a9ed3"/></linearGradient>
  <pattern id="meadow" width="90" height="82" patternUnits="userSpaceOnUse">
   <path d="M17 30l-4 -7m5 6l4 -9m2 11l6 -5m31 31l-3 -6m9 6l4 -7" fill="none" stroke="#639f4d" opacity=".4" strokeWidth="3" strokeLinecap="round"/>
   <circle cx="50" cy="14" r="3" fill="#faffbe" opacity=".6"/>
   <circle cx="38" cy="65" r="2" fill="#faffbe"/>
  </pattern>
  <g id="rail-pine">
   <ellipse cy="23" rx="30" ry="13" fill="#397843" opacity=".32"/>
   <rect x="-6" y="-7" width="12" height="36" rx="4" fill="#936238"/>
   {[0,-17,-32].map((y,i)=><g key={i} transform={"translate(0 "+y+") scale("+(1-i*.14)+")"}>
    <path d="M-30 6Q-39 16 0 18T30 6L4 -36Q0 -42 -4 -36Z" fill="url(#fir)" stroke="#268763" strokeWidth="2"/>
    <path d="M-24 5L-3 -32L-9 -2Z" fill="#a8df73" opacity=".55"/>
   </g>)}
  </g>
  <g id="rail-bush">
   <ellipse cx="3" cy="15" rx="29" ry="10" fill="#357249" opacity=".3"/>
   <circle r="22" fill="#348855"/><circle cy="-6" r="19" fill="#62b641"/>
   <circle cx="-14" r="12" fill="#76c656"/><circle cx="17" cy="5" r="13" fill="#46944c"/>
   <circle cx="-9" cy="-7" r="4" fill="#fff6a1"/><circle cx="11" cy="-4" r="4" fill="#fff8c6"/>
  </g>
  <g id="rail-rock"><ellipse rx="26" ry="15" fill="#62925e"/><path d="M-24 0L-17 -19L0 -28L21 -14L25 5L13 11L-13 10Z" fill="#95a4a0"/>
   <path d="M-24 0L-17 -19L0 -28L21 -14L0 -11Z" fill="#d6dfc9"/></g>
  <g id="rail-key" stroke="#935821" strokeWidth="5" fill="#ffdf51" strokeLinejoin="round">
   <path d="M-34 9V-11H33V15H20V6H10V14H-1V6Z"/>
   <circle cx="-25" r="22"/><circle cx="-25" r="8" fill="#9dd978"/>
  </g>
 </defs>
}
function Scenery({level}:{level:number}){
 const board=lines[level]
 const busy=new Set([14,...Object.keys(board.stations).map(Number),...Object.keys(board.fixed).map(Number),...keys(board)])
 return <>
  <path fill={["#b2df80","#b9e389","#a8d695"][level]} d="M0 0H840V480H0Z"/>
  <path d="M0 96Q164 207 301 72T840 118V0H0M0 446Q188 360 345 412T840 330V480H0" fill="#6eb565" opacity=".31"/>
  <path fill="url(#meadow)" d="M0 0H840V480H0Z"/>
  {level===0?<g>
   <path d="M450 -70C457 74 388 109 424 219S369 318 404 544" fill="none" strokeWidth="137" stroke="#f4dfa0"/>

   <path d="M450 -70C457 74 388 109 424 219S369 318 404 544" fill="none" strokeWidth="111" stroke="url(#sea)"/>
   <path d="M404 56q12 6 23 0t22 0m-39 230q10 6 21 0t24 0m-77 111q10 6 20 0t20 0" stroke="#c1fffc" strokeWidth="5" fill="none" strokeLinecap="round"/>
   <g transform="translate(420 180)">
    <rect x="-89" y="-38" width="178" height="89" rx="5" fill="#734730"/>
    {Array.from({length:12},(_,i)=><rect key={i} x={-89+i*15} y="-43" width="13" height="83" rx="3" fill="#d79450"/>)}
    {[-42,42].map(y=><g key={y}><rect x="-93" y={y-6} width="186" height="10" rx="4" fill="#915030"/>{[-82,-35,35,82].map(x=><circle key={x} cx={x} cy={y-3} r="8" fill="#ffd389" stroke="#915030" strokeWidth="4"/>)}</g>)}
   </g>
  </g>:<g transform={level===1?"translate(840 0)":"translate(840 480) scale(1 -1)"}>
   <path d="M-265 0Q-229 130 -146 130T0 253V0" fill="#ffe0a0"/>
   <path d="M-188 0Q-194 102 -97 99T0 184V0" fill="url(#sea)" stroke="#fffae5" strokeWidth="8"/>
   <path d="M-109 28q12 6 23 0t22 0m5 38q12 6 23 0t22 0" stroke="#cbffff" strokeWidth="4" fill="none"/>
  </g>}
  {Array.from({length:28},(_,i)=>{
   if(busy.has(i)||level===0&&i%7===3||level===1&&i===13||level===2&&i===13)return null
   const [x,y]=center(i),w=(i*17+level*11)%7
   return <g key={i} transform={"translate("+x+" "+y+")"}>
    <use href={i%4===0?"#rail-rock":"#rail-pine"} transform={"translate(-20 6) scale("+(w<3?.68:.89)+")"}/>
    <use href={i%3===1?"#rail-pine":"#rail-bush"} transform="translate(22 22) scale(.64)"/>
   </g>
  })}
 </>
}
function Station({stop,i}:{stop:Stop;i:number}){
 const [x,y]=center(i)
 return <g transform={"translate("+x+" "+y+")"}>
  <ellipse cy="13" rx="53" ry="25" fill="#775228" opacity=".29"/>
  {stop==="farm"?<>
   <rect x="-38" y="-26" width="76" height="49" rx="4" fill="#c04934" stroke="#943e34" strokeWidth="4"/>
   <path d="M-47 -21L-30 -46L0 -55L30 -46L47 -21Z" fill="#d75840" stroke="#793d36" strokeWidth="6" strokeLinejoin="round"/>
   <path d="M-17 -13H17V21H-17ZM-17 -13L17 21M17 -13L-17 21" fill="#994137" stroke="#fff0c6" strokeWidth="5"/>
   <rect x="-10" y="-44" width="20" height="13" rx="2" fill="#77c4d0" stroke="#ffeacc" strokeWidth="4"/>
  </>:stop==="beach"?<>
   <ellipse cy="11" rx="46" ry="20" fill="#ffe5a2"/>
   <path d="M-8 18L5 -40" stroke="#865d35" strokeWidth="6"/>
   <g transform="rotate(13)"><path d="M-44 -13Q0 -77 44 -13Z" fill="#ff6551"/><path d="M-20 -13Q0 -77 20 -13Z" fill="#ffffee"/></g>
   <circle cx="24" cy="9" r="14" fill="#f45f4e" stroke="#fffad9" strokeWidth="4"/>
  </>:<>
   <rect x="-39" y="-15" width="78" height="43" fill="#aba2c3"/>
   {[-31,0,31].map(x=><g key={x} transform={"translate("+x+" "+(x?0:-10)+")"}>
    <rect x="-13" y="-22" width="26" height="44" fill="#fff4d5" stroke="#ae849c" strokeWidth="3"/>
    <path d="M-19 -20L0 -47L19 -20Z" fill="#7554ba" stroke="#55348b" strokeWidth="3"/>
    <rect x="-4" y="-13" width="8" height="13" rx="4" fill="#624672"/>
   </g>)}<path d="M-12 25V15a12 12 0 0 1 24 0V25" fill="#644264"/>
  </>}
  <rect x="-56" y="19" width="112" height="37" rx="14" fill="#183f4c" stroke="#fff7d8" strokeWidth="3"/>
  <text y="46" textAnchor="middle" fill="white" fontSize="26" fontWeight="1000">{stops[stop]}</text>
 </g>
}
function Track({d}:{d:string}){
 return <g fill="none">
  <path d={d} stroke="#a88661" strokeWidth="45"/>
  <path d={d} stroke="#75462c" strokeWidth="47" strokeDasharray="9 9"/>
  <path d={d} stroke="#354052" strokeWidth="32"/>
  <path d={d} stroke="#e2e6d9" strokeWidth="26"/>
  <path d={d} stroke="#574638" strokeWidth="18"/>
  <path d={d} stroke="#bc8e5b" strokeWidth="18" strokeDasharray="9 9"/>
 </g>
}
export function MapArt({s,hint,picked}:{s:Rail;hint:number;picked:boolean}){
 const line=lines[s.level],ids=keys(line)
 return <svg className="rail-scenery" aria-hidden="true" viewBox="0 0 840 480">
  <Symbols/><Scenery level={s.level}/>
  {ids.map(i=>{
   const [x,y]=center(i)
   return <g key={i}>
    <rect x={x-56} y={y-51} width="112" height="110" rx="21" fill="#986131"/>
    <rect x={x-56} y={y-57} width="112" height="110" rx="21" fill={hint===i?"#fffcd2":"#ffdc75"} stroke={hint===i?"#e45730":"#eaa73a"} strokeWidth="6"/>
   </g>
  })}
  <Track d="M16 300H120"/>
  {Object.keys(line.stations).map(Number).map(i=><Track key={i} d={"M"+edgeWest(i)+"h60"}/>)}
  {[...Object.keys(line.fixed).map(Number),...ids].map(i=>{
   const parts=tracks(line,s.turns,i)
   const options=line.controls[i],other=isSwitch(options)
   const alt=other?options.find(p=>p!==parts[0]):undefined
   return <g key={i}>
    {alt&&<path d={segment(i,alt[0],alt[1])} stroke="#856124" strokeWidth="19" fill="none" strokeDasharray="8 6" opacity=".48"/>}
    {parts.map(pair=><Track key={pair} d={segment(i,pair[0],pair[1])}/>)}
   </g>
  })}
  {Object.entries(line.stations).map(([i,station])=><Station key={i} i={+i} stop={station}/>)}
  {line.key!==undefined&&!picked&&<g transform="translate(420 58) rotate(-23)"><circle r="48" fill="#fffbe5" opacity=".85"/><use href="#rail-key"/></g>}
 </svg>
}
function edgeWest(i:number){const [x,y]=center(i);return (x-60)+" "+y}
