import {themes} from "./content"
import {score,dayKey} from "./srsEngine"
import type {Profile} from "./models"

export const words = new Map(themes.flatMap(p => p.words).map(w => [w.english,w]))
export const lines = {
 lamp: ["Aku Piko, monster kecil. Lampuku padam. Bantu aku cari jalan pulang, yuk.", "Turn on the lamp.", "Terang! Ada dua teman di balik semak."],
 guide: ["Mereka tahu jalan ke Pintu Bulan. Ajak satu teman, yuk!", "Choose a friend.", ""],
 fish: ["Kucing ini lapar. Ayo beri dia makan sebelum berangkat.", "Give the cat a fish.", "Nyam! Si Kucing mengajak kita menyusuri sungai."],
 ball: ["Anjing ini ingin bermain. Ayo lempar sesuatu untuknya.", "Throw the ball.", "Hap! Si Anjing mengejar bola sampai ke bukit."],
 key: ["Pintu Bulan terkunci. Teman kita menemukan tiga benda di rerumputan.", "Find the key.", "Kuncinya ketemu! Ayo ke Pintu Bulan."],
 door: ["Lengkapi kalimat untuk membuka pintu ajaib.", "Open the ___.", "Pintunya terbuka! Itu rumahku!"],
 bell: ["Hari ini ulang tahunku! Bunyikan lonceng supaya semua tahu pestanya dimulai.", "Ring the bell.", "Ding dong! Dua tamu datang ke pantai."],
 buddy: ["Kita perlu teman untuk menyiapkan piknik. Siapa yang ikut?", "Choose a party pal.", ""],
 bread: ["Bebek membawa keranjang piknik. Bantu isi dengan bekal untuk tamu, yuk!", "Bring the bread.", "Roti sudah siap! Sekarang kita perlu minuman."],
 apple: ["Lebah menemukan pohon buah. Pilih buah yang kuminta untuk piknik.", "Pick an apple.", "Apelnya segar! Ayo siapkan minuman."],
 cup: ["Ada jus jeruk di meja. Aku perlu wadah untuk minum.", "Find my cup.", "Terima kasih! Sekarang waktunya ke panggung bintang."],
 cake: ["Semua sudah berkumpul. Pilih kata terakhir supaya kita bisa berbagi kue.", "Cut the ___.", "Hore! Satu potong untuk setiap teman."],
 party: ["Pestanya meriah! Terima kasih sudah membantuku menyiapkan piknik.", "Let's have a party!", ""],
 end: ["Aku sudah pulang! Terima kasih sudah menemaniku.", "I'm home!", ""]
} as const
export type Scene = keyof typeof lines
export type Guide = "cat"|"dog"|"duck"|"bee"
type Puzzle = {kind:"picture"|"word"; target:string; choices:string[]; next:Scene}
type Node = Puzzle | {kind:"friend"; routes:Partial<Record<Guide,Scene>>} | {kind:"end"}
export const story:Record<Scene,Node> = {
 lamp:{kind:"picture",target:"lamp",choices:["cup","lamp","book"],next:"guide"},
 guide:{kind:"friend",routes:{cat:"fish",dog:"ball"}},
 fish:{kind:"picture",target:"fish",choices:["fish","apple","bread"],next:"key"},
 ball:{kind:"picture",target:"ball",choices:["bell","clock","ball"],next:"key"},
 key:{kind:"picture",target:"key",choices:["lamp","bell","key"],next:"door"},
 door:{kind:"word",target:"door",choices:["bed","door","chair"],next:"end"},
 bell:{kind:"picture",target:"bell",choices:["bell","clock","lamp"],next:"buddy"},
 buddy:{kind:"friend",routes:{duck:"bread",bee:"apple"}},
 bread:{kind:"picture",target:"bread",choices:["bread","cheese","egg"],next:"cup"},
 apple:{kind:"picture",target:"apple",choices:["banana","apple","grape"],next:"cup"},
 cup:{kind:"picture",target:"cup",choices:["book","cup","ball"],next:"cake"},
 cake:{kind:"word",target:"cake",choices:["chair","cake","key"],next:"party"},
 party:{kind:"end"},
 end:{kind:"end"}
}
export type Bookmark = {scene:Scene; friend?:Guide; solved:boolean; wrong:string[]}
export const start:Bookmark = {scene:"lamp",solved:false,wrong:[]}
export const islandStart:Bookmark={...start,scene:"bell"}
export function island(scene:Scene){return ["bell","buddy","bread","apple","cup","cake","party"].includes(scene)}
export function selectEpisode(profile:Profile,second:boolean):Partial<Profile>{
 const now=restore(profile.story)
 const candidate=island(now.scene)===second?now:restore(profile.otherStory)
 const storyNext=island(candidate.scene)===second&&story[candidate.scene].kind!=="end"?candidate:second?islandStart:start
 return {story:storyNext,otherStory:island(now.scene)===second?profile.otherStory:now}
}
export function restore(b?:Bookmark):Bookmark {
 if(!b || typeof b.scene!=="string" || !Object.hasOwn(story,b.scene) || !Array.isArray(b.wrong) || typeof b.solved!=="boolean")return start
 const node=story[b.scene]
 if(b.scene==="lamp"||b.scene==="bell"||node.kind==="friend"){if(b.friend)return start}
 else{
  const guide=story[island(b.scene)?"buddy":"guide"]
  if(guide.kind!=="friend"||!b.friend||!Object.hasOwn(guide.routes,b.friend))return start
  if(Object.values(guide.routes).includes(b.scene)&&guide.routes[b.friend]!==b.scene)return start
 }
 if(node.kind==="end"||node.kind==="friend")return b.solved||b.wrong.length?start:b
 if(b.wrong.some(k=>!node.choices.includes(k)||k===node.target))return start
 return b
}
export function choose(profile:Profile,choice:string):Partial<Profile>|null {
 const b=restore(profile.story)
 const node=story[b.scene]
 if(node.kind==="end")return null
 if(node.kind==="friend"){
  if(!Object.hasOwn(node.routes,choice))return null
  const friend=choice as Guide
  return {story:{...start,scene:node.routes[friend]!,friend}}
 }
 if(b.solved){
  if(choice!=="next")return null
  const patch:Partial<Profile>={story:{...start,scene:node.next,friend:b.friend}}
  if(story[node.next].kind==="end")patch.days=[...new Set([...profile.days,dayKey()])]
  return patch
 }
 if(!node.choices.includes(choice)||b.wrong.includes(choice))return null
 if(choice!==node.target)return {story:{...b,wrong:[...b.wrong,choice]}}
 const {id}=words.get(choice)!
 return {story:{...b,solved:true},stars:profile.stars+1,
  progress:{...profile.progress,[id]:score(id,profile.progress[id],b.wrong.length)}}
}
