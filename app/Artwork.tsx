// Compact inline SVGs keep the same theme cues in the picker and the session.
export function Owl(){
 return <svg viewBox="0 0 64 64" width="53" height="53" aria-hidden="true">
 <path fill="#335e93" d="M7 27Q-4 34 5 49Q10 52 15 46H49Q54 52 59 49Q68 34 57 27Z"/>
 <path fill="#538ac3" d="M8 20Q5 10 9 5L22 11Q32 7 42 11L55 5Q59 10 56 20C64 43 55 57 32 57S0 43 8 20Z"/>
 <path fill="#d3eaff" d="M16 43Q32 30 48 43L46 54Q32 60 18 54Z"/>
 {[21,43].map(x=><g key={x}><circle cx={x} cy="28" r="13.7" fill="#fffdf2"/><ellipse cx={x} cy="28" rx="6" ry="7.1" fill="#203548"/><circle cx={x+2} cy="25" r="2.3" fill="white"/><path d={`M${x-3} 56h7`} stroke="#ef9f35" strokeWidth="5" strokeLinecap="round"/></g>)}
 <path fill="#ffbf46" d="M26 36Q32 31 38 36L32 43Z"/><path d="M27 46l5 3 5-3" fill="none" stroke="#77a7db" strokeWidth="3" strokeLinecap="round"/>
 </svg>
}
export function Gold({size=27}:{size?:number}){
 return <svg aria-hidden="true" viewBox="0 0 36 36" width={size} height={size}>
 <path d="M15.7 4.2Q18 0 20.3 4.2L24 11.5 32 13Q36 13.7 33 17L27.5 22.4 28.6 30Q29.2 34.2 25 32.4L18 28.8 11 32.4Q6.8 34.2 7.4 30L8.5 22.4 3 17Q0 13.7 4 13L12 11.5Z" fill="#ffca45" stroke="#e79a25" strokeWidth="1.8" strokeLinejoin="round"/>
 <path d="M7 15.9L14 14.4 17.6 7" stroke="#fff5b5" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
 </svg>
}
function Leaf({x,y,r,s=1,c="#69bd92"}:{x:number;y:number;r:number;s?:number;c?:string}){
 return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
 <path fill={c} d="M0 0C-28-19-19-62 0-77C16-67 30-23 0 0"/>
 <path stroke="#255546" opacity=".24" strokeWidth="3" fill="none" d="M0-2Q5-22 1-57"/>
 </g>
}
function Cloud({x,y,s=1}:{x:number;y:number;s?:number}){
 return <path transform={`translate(${x} ${y}) scale(${s})`} fill="#fffefa" opacity=".88" d="M0 0a12 12 0 0 1 12-12a17 17 0 0 1 32-2a14 14 0 0 1 17 14Z"/>
}
function Cat(){
 return <>
 <path fill="#cff0df" d="M0 0h320v210H0z"/>
 <path fill="#b5e5cc" d="M0 86Q23 61 60 106T165 112Q240 54 320 81V210H0Z"/>
 <Leaf x={47} y={154} r={-27} s={1.37} c="#83ceb0"/><Leaf x={42} y={160} r={19} s={1.1} c="#64b598"/>
 <Leaf x={270} y={159} r={32} s={1.25} c="#6bbfa0"/><Leaf x={276} y={149} r={-13} s={1.14} c="#90d3a5"/>
 <path fill="#92cf95" d="M0 159Q130 121 320 153V210H0Z"/>
 <ellipse cx="161" cy="186" rx="101" ry="13" fill="#468e6f" opacity=".35"/>
 <path d="M208 174C265 195 281 125 255 136C237 142 263 162 209 155" stroke="#db782f" strokeWidth="5" fill="#ffa546"/>
 <path d="M247 159l18 5m-30 3 9 16" stroke="#d97829" strokeWidth="7"/>
 <path d="M101 178Q95 84 160 98Q220 89 217 178Z" fill="#f3943e"/>
 <ellipse cx="160" cy="165" rx="39" ry="29" fill="#fff2d2"/>
 <path fill="#ffad4c" stroke="#e88937" strokeWidth="3" strokeLinejoin="round" d="M87 86Q80 57 90 29Q96 14 132 48Q160 41 188 48Q224 14 230 29Q240 57 233 86C261 155 203 164 160 164S59 155 87 86Z"/>
 <path fill="#ff8877" d="M97 68Q93 54 97 38Q105 39 120 55ZM223 68Q227 54 223 38Q215 39 200 55Z"/>
 <path fill="#da712f" d="M137 48Q149 85 151 46L169 46Q176 85 183 48L170 46Q160 43 150 46ZM153 46Q160 99 167 46ZM80 101Q124 100 81 88ZM81 114Q124 110 84 127ZM240 101Q196 100 239 88ZM239 114Q196 110 236 127Z"/>
 <path fill="#fff1d1" d="M93 134Q101 109 128 114Q148 116 160 94Q172 116 192 114Q219 109 227 134Q216 162 160 162T93 134"/>
 {[124,196].map(cx=><g key={cx}><ellipse cx={cx} cy="98" rx="9" ry="12" fill="#392e2b"/><circle cx={cx-2} cy="94" r="3.6" fill="white"/><ellipse cx={cx+(cx<160?-12:12)} cy="115" rx="12" ry="6" fill="#ff8980"/></g>)}
 <path fill="#593932" d="M152 111Q160 108 168 111Q169 115 160 120Q151 115 152 111"/>
 <path fill="none" stroke="#50352b" strokeWidth="3.6" strokeLinecap="round" d="M160 119C159 131 144 131 143 124M160 119C161 131 176 131 177 124M98 122l-31-4m32 13-28 8m151-17 31-4m-32 13 28 8"/>
 {[113,207].map(x=><g key={x} transform={`translate(${x} 178)`}><ellipse rx="25" ry="16" fill="#fff1d2" stroke="#e69a4f" strokeWidth="2"/><path d="M-7 14v-6m14 6v-6" stroke="#d4a77c" strokeWidth="3" strokeLinecap="round"/></g>)}
 <Leaf x={19} y={213} r={-32} s={1.1} c="#309779"/><Leaf x={23} y={216} r={27} s={.95} c="#52b481"/><Leaf x={21} y={211} r={63} s={.8} c="#bddc78"/>
 <Leaf x={307} y={211} r={-38} s={1.1} c="#379976"/><Leaf x={296} y={217} r={20} s={1.17} c="#55b785"/><Leaf x={289} y={216} r={-72} s={.72} c="#c3db72"/>
 </>
}
function Fruit(){
 return <>
 <path fill="#ffebbc" d="M0 0h320v210H0z"/>
 <Cloud x={-19} y={73} s={1.44}/><Cloud x={232} y={92} s={1.3}/>
 <path fill="#ffd992" d="M0 144Q93 117 169 146T320 127V210H0Z"/>
 <path fill="#fff4d0" d="M0 165Q142 151 320 165V210H0Z"/>
 <path stroke="#ffa772" strokeWidth="14" opacity=".41" d="M0 178H320M0 204H320M36 158L8 215M76 158L58 215M116 158L108 215M156 158V215M196 158L204 215M236 158L254 215M276 158L304 215"/>
 <ellipse cx="159" cy="180" rx="104" ry="13" fill="#bd7029" opacity=".3"/>
 <path d="M132 80Q137 48 119 29" stroke="#78502f" strokeWidth="9" fill="none" strokeLinecap="round"/>
 <path d="M132 59Q144 13 196 29Q186 66 132 59" fill="#629f46"/><path d="M132 59Q156 48 177 37Q145 34 132 59" fill="#93c64e"/>
 <path fill="#e74639" d="M131 73C68 41 46 97 70 149Q92 197 131 179Q173 196 193 147C217 85 187 47 131 73"/>
 <path fill="#ff6351" d="M131 73C78 46 49 87 68 139Q99 184 151 161Q203 143 192 88Q177 51 131 73"/>
 <path d="M83 104Q86 86 103 84" fill="none" stroke="#ffb7a1" strokeWidth="10" strokeLinecap="round"/>
 <path fill="#ec8d32" d="M177 175Q151 122 218 109Q276 105 258 170Q237 202 177 175"/>
 <circle cx="215" cy="147" r="42" fill="#ffa936"/>
 <path fill="#4b984f" d="M216 110Q229 85 260 97Q249 119 216 110"/><path d="M215 110l-6-11" stroke="#765838" strokeWidth="5" strokeLinecap="round"/>
 <path stroke="#ffda72" strokeWidth="7" strokeLinecap="round" d="M188 133q4-10 14-12" fill="none"/>
 {[[130,126,1],[217,150,.72]].map(([x,y,s])=><g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#4a3029">
 <ellipse cx="-25" rx="5.6" ry="7.5"/><ellipse cx="25" rx="5.6" ry="7.5"/>
 <path d="M-8 6q8 12 16 0" fill="none" stroke="#4a3029" strokeWidth="4" strokeLinecap="round"/>
 <ellipse cx="-33" cy="10" rx="9" ry="4.6" fill="#ff997d"/><ellipse cx="33" cy="10" rx="9" ry="4.6" fill="#ff997d"/></g>)}
 </>
}
function House(){
 return <>
 <path fill="#cce9fc" d="M0 0h320v210H0z"/>
 <Cloud x={19} y={69} s={1.2}/><Cloud x={225} y={84} s={1.7}/>
 <path fill="#aadca4" d="M0 150Q76 119 181 149Q263 96 320 137V210H0Z"/>
 {[44,272].map(x=><g key={x}><rect x={x-6} y="112" width="12" height="63" rx="6" fill="#a77846"/><ellipse cx={x} cy="113" rx="29" ry="40" fill="#60b483"/><ellipse cx={x-5} cy="102" rx="24" ry="30" fill="#8bcb75"/></g>)}
 <path fill="#80c98e" d="M0 187Q148 144 320 177V210H0Z"/>
 <path fill="#fae1ab" d="M144 172L107 210H218L175 172Z"/>
 <rect x="196" y="41" width="27" height="54" rx="3" fill="#cf6247"/><rect x="192" y="36" width="35" height="12" rx="4" fill="#f98662"/>
 <path d="M84 179V94L160 36L236 94V179Z" fill="#ffe5ad"/>
 <path d="M84 112L160 55L236 112V87L160 32L84 87Z" fill="#ebb97f"/>
 <path d="M68 99L160 28L252 99" stroke="#b64b37" fill="none" strokeWidth="21" strokeLinejoin="round" strokeLinecap="round"/>
 <path d="M68 94L160 23L252 94" stroke="#f77753" fill="none" strokeWidth="18" strokeLinejoin="round" strokeLinecap="round"/>
 <path d="M139 179V133A21 21 0 0 1 181 133V179" fill="#309e9b" stroke="#fffaf0" strokeWidth="6"/>
 <circle cx="171" cy="152" r="4" fill="#ffcf61"/>
 <circle cx="160" cy="82" r="15" fill="#77bece" stroke="#fffdf4" strokeWidth="5"/>
 <path d="M160 69v26m-13-13h26" stroke="#fffdf3" strokeWidth="3"/>
 {[110,210].map(x=><g key={x}><rect x={x-14} y="116" width="28" height="35" rx="4" fill="#82cbdc" stroke="#fffaf0" strokeWidth="5"/><path d={`M${x} 116v35m-14-19h28`} stroke="#fffaf0" strokeWidth="3"/></g>)}
 <path fill="#459c6e" d="M40 179q0-28 27-21q11-29 35-4q26-1 22 25ZM191 179q-2-29 23-23q17-27 38 2q24-4 24 21Z"/>
 {[66,82,101,212,237,254].map(x=><circle key={x} cx={x} cy={x%3?169:160} r="4" fill="#ffdc75"/>)}
 </>
}
export function Scene({id}:{id:string}){
 return <svg viewBox="0 0 320 210" className="scene" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 {id==="animals"?<Cat/>:id==="food"?<Fruit/>:<House/>}
 </svg>
}