import {paints,type Flavor} from "./orders"

export function Seaside(){
 return <svg className="cafe-view" viewBox="0 0 1200 450" aria-hidden="true" preserveAspectRatio="none">
  <defs>
   <linearGradient id="cafe-sky" x2="0" y2="1"><stop stopColor="#70d2fa"/><stop offset="1" stopColor="#fffbcd"/></linearGradient>
   <linearGradient id="cafe-water" x2="0" y2="1"><stop stopColor="#3ab7d9"/><stop offset="1" stopColor="#7cf5dc"/></linearGradient>
   <g id="cafe-cloud" fill="#fffdf0">
    <path d="M0 0 Q-12 -39 35 -37 C44 -112 138 -94 145 -55 Q193 -72 205 -33 Q246 -35 243 0Z"/>
    <rect x="-15" y="-7" width="278" height="17" rx="9"/>
   </g>
   <g id="cafe-palm">
    <path d="M-17 180Q-12 100 0 0Q-4 100 22 180" fill="#92816a"/>
    <path d="M0 0q-79 -69 -162 30Q-87 2 0 0Q-96 -6 -77 96Q-52 32 0 0Q57 -4 101 58Q93 -34 0 0Q56 -38 130 -20Q52 -97 0 0Q-1 -67 -89 -82Z" fill="#439980"/>
    <path d="M0 0Q-60 -44 -104 41Q-25 6 0 0Q43 -49 62 -77Q-3 -64 0 0Q41 -28 92 24Z" fill="#6ebf75"/>
   </g>
  </defs>
  <path fill="url(#cafe-sky)" d="M0 0H1200V360H0Z"/>
  <use href="#cafe-cloud" transform="translate(90 151) scale(.86)"/>
  <use href="#cafe-cloud" transform="translate(407 96) scale(.55)"/>
  <use href="#cafe-cloud" transform="translate(809 148) scale(1.09)"/>
  <path fill="#73c1c4" d="M0 183Q179 122 327 204Q395 157 488 230H0M1200 134Q1100 128 1010 182Q828 137 744 230H1200"/>
  <path fill="#f6f6ca" d="M0 218H1200V320H0Z"/>
  <path fill="url(#cafe-water)" d="M0 221H1200V320H0Z"/>
  <path d="M0 240h77m239-9h130m291 4h73m-143 20h312m-964 9h515m219 30h420" stroke="#fff8dc" opacity=".69" strokeWidth="4" strokeLinecap="round"/>
  <path d="M0 212Q308 247 450 230Q287 174 0 196M1200 172Q993 182 851 235Q1063 254 1200 235" fill="#69b884"/>
  <path d="M0 310Q405 225 1200 289V348H0Z" fill="#ffdfad"/>
  <g transform="translate(746 185)"><path fill="#fff" d="M-3 0v43h-25Z"/><path fill="#ff796e" d="M1 4v39h24Z"/><path fill="#417798" d="M-37 46h72l-10 12h-51Z"/></g>
  <use href="#cafe-palm" transform="translate(72 84) rotate(6)"/>
  <use href="#cafe-palm" transform="translate(1107 110) scale(-1 1)"/>
  <path d="M357 127q12 -1 16 9q2 -10 17 -14m-65 -8q9 -1 14 7q2 -8 13 -10m312 14q9 -1 14 6q2 -8 13 -10" fill="none" stroke="#4c94af" strokeWidth="4" strokeLinecap="round"/>
 </svg>
}

export function Swirl({flavor}:{flavor:Flavor}){
 return <svg viewBox="0 0 102 76" aria-hidden="true">
  <ellipse cx="51" cy="65" rx="43" ry="7" fill="#521f3729"/>
  <path d="M12 49C9 43 14 39 16 37C23 -5 78 -4 86 35Q92 39 90 47C105 59 89 67 81 64Q76 72 61 67Q47 77 36 68Q20 72 17 65Q-4 64 12 49Z" fill={paints[flavor]} stroke="#5c2d453d" strokeWidth="2"/>
  <path d="M13 48C19 52 23 55 31 51Q46 59 57 53Q86 47 84 28Q90 37 90 47C105 59 89 67 81 64Q76 72 61 67Q47 77 36 68Q20 72 17 65Q-4 64 12 49Z" fill="#5e202a26"/>
  <path d="M30 27q6 -11 21 -11" stroke="#ffffff99" strokeWidth="7" fill="none" strokeLinecap="round"/>
  <path d="M29 39l3 -3m22 7l3 2m9 -20l2 3m-22 2l2 -1m25 13l4 -2m-57 15l1 1m19 1l2 -1" stroke={flavor==="strawberry"?"#e54062":flavor==="vanilla"?"#d88a3f":"#512c2a"} fill="none" strokeWidth="4" strokeLinecap="round"/>
 </svg>
}
