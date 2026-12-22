import type {Scene} from "../episode"
export const route = {
 lamp:{x:1.63,z:-5,y:2.36,label:"Temui Piko",action:"Sapa Piko",step:1},
 guide:{x:-1.4,z:-12,y:1.65,label:"Temui dua teman",action:"Pilih teman",step:2},
 fish:{x:-4.1,z:-19,y:1.75,label:"Ikuti kucing ke sungai",action:"Beri makan",step:3},
 ball:{x:4.1,z:-19,y:1.75,label:"Ikuti anjing ke bukit",action:"Ajak main",step:3},
 key:{x:1.2,z:-26,y:1.6,label:"Periksa peti",action:"Buka peti",step:4},
 door:{x:0,z:-34,y:3.4,label:"Menuju Pintu Bulan",action:"Buka pintu",step:5},
 bell:{x:-1.65,z:-5,y:2.4,label:"Temui Piko di pantai",action:"Sapa Piko",step:1},
 buddy:{x:1.6,z:-11,y:1.8,label:"Sambut tamu",action:"Pilih teman",step:2},
 bread:{x:3.85,z:-18,y:1.7,label:"Ikuti bebek",action:"Isi keranjang",step:3},
 apple:{x:-3.85,z:-18,y:1.8,label:"Ikuti lebah",action:"Petik buah",step:3},
 cup:{x:-1.6,z:-25,y:1.9,label:"Cari meja jus",action:"Tuang jus",step:4},
 cake:{x:0,z:-33,y:2.6,label:"Ke panggung bintang",action:"Bagi kue",step:5},
 party:{x:0,z:-33,y:2.6,label:"Selamat ulang tahun!",action:"Tamat",step:5},
 end:{x:0,z:-34,y:3.4,label:"Piko sudah pulang",action:"Tamat",step:5}
} satisfies Record<Scene,{x:number;z:number;y:number;label:string;action:string;step:number}>
export type Point={x:number;z:number}
export function distance(a:Point,b:Point){return Math.hypot(b.x-a.x,b.z-a.z)}
export const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x))
export function step(pos:Point,x:number,z:number,dt:number,goal:Point){
 const speed=4.7*Math.min(.08,dt)/Math.max(1,Math.hypot(x,z))
 const p={x:pos.x+x*speed,z:pos.z+z*speed}
 const d=distance(p,goal)
 if(d<1.25){
  const angle=Math.atan2(p.x-goal.x,p.z-goal.z)
  p.x=goal.x+1.25*Math.sin(angle)
  p.z=goal.z+1.25*Math.cos(angle)
 }
 return {x:clamp(p.x,-5.5,5.5),z:clamp(p.z,-32.8,4)}
}
