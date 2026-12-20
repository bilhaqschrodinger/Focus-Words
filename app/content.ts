import type { Pack, VocabWord } from "./models"

const data = [
 ["animals","Hewan","Animals",[
 ["cat","Kucing","🐱","Aku suka mengeong.","The cat is sleeping.","Kucing itu sedang tidur."],
 ["dog","Anjing","🐶","Aku menggonggong.","The dog runs.","Anjing itu berlari."],
 ["fish","Ikan","🐟","Aku berenang dengan sirip.","A fish swims.","Seekor ikan berenang."],
 ["bird","Burung","🐦","Aku bersayap dan berkicau.","The bird sings.","Burung itu berkicau."],
 ["duck","Bebek","🦆","Aku berenang sambil bersuara kwek.","The duck is yellow.","Bebek itu berwarna kuning."],
 ["cow","Sapi","🐮","Aku makan rumput dan menghasilkan susu.","The cow eats grass.","Sapi itu makan rumput."],
 ["horse","Kuda","🐴","Aku bisa berlari kencang dan ditunggangi.","The horse runs fast.","Kuda itu berlari kencang."],
 ["bull","Banteng","🐂","Aku kuat dan punya dua tanduk.","The bull has horns.","Banteng itu punya tanduk."],
 ["bear","Beruang","🐻","Boneka teddy mirip denganku.","The bear is big.","Beruang itu besar."],
 ["bee","Lebah","🐝","Aku membuat madu.","A bee visits a flower.","Seekor lebah hinggap di bunga."]]],
 ["food","Buah & Makanan","Food",[
 ["apple","Apel","🍎","Buah merah yang renyah saat digigit.","I eat an apple.","Aku makan sebuah apel."],
 ["egg","Telur","🥚","Aku punya cangkang dan bagian kuning.","I boil an egg.","Aku merebus sebutir telur."],
 ["cake","Kue","🍰","Lilin ulang tahun sering ada di atasku.","I like cake.","Aku suka kue."],
 ["bean","Kacang","🫘","Bijiku tumbuh dalam polong.","The bean is red.","Kacang itu merah."],
 ["bread","Roti","🍞","Olesi aku dengan selai.","I toast the bread.","Aku memanggang roti."],
 ["cheese","Keju","🧀","Aku terbuat dari susu dan sering ada di piza.","I like cheese.","Aku suka keju."],
 ["banana","Pisang","🍌","Buah kuning yang bentuknya melengkung.","I peel a banana.","Aku mengupas pisang."],
 ["grape","Anggur","🍇","Buah bulat kecil yang tumbuh bergerombol.","This grape is purple.","Buah anggur ini ungu."],
 ["butter","Mentega","🧈","Olesan kuning dari susu yang mudah meleleh.","The butter melts.","Mentega itu meleleh."],
 ["coffee","Kopi","☕","Minuman gelap dari biji yang disangrai.","Dad makes coffee.","Ayah membuat kopi."]]],
 ["home","Di Rumah","At Home",[
 ["bed","Tempat tidur","🛏️","Di sini kamu tidur setiap malam.","My bed is soft.","Tempat tidurku empuk."],
 ["key","Kunci","🔑","Putar aku untuk membuka pintu.","I found the key.","Aku menemukan kunci."],
 ["book","Buku","📘","Halaman-halamanku bisa kamu baca.","I read a book.","Aku membaca buku."],
 ["chair","Kursi","🪑","Kamu duduk di atasku.","The chair is brown.","Kursi itu cokelat."],
 ["door","Pintu","🚪","Ketuk aku sebelum masuk.","I open the door.","Aku membuka pintu."],
 ["clock","Jam","🕒","Jarumku menunjukkan waktu.","Look at the clock.","Lihat jam itu."],
 ["lamp","Lampu","💡","Nyalakan aku saat gelap.","The lamp is bright.","Lampu itu terang."],
 ["ball","Bola","⚽","Kamu bisa menendangku ke gawang.","I kick the ball.","Aku menendang bola."],
 ["cup","Cangkir","🍵","Aku wadah kecil untuk minum teh.","This is my cup.","Ini cangkirku."],
 ["bell","Lonceng","🔔","Aku berbunyi ding dong.","The bell rings.","Lonceng itu berbunyi."]]]
] as const

export const themes:Pack[]=data.map(([id,name,subtitle,rows])=>({id,name,subtitle,
 words:rows.map(([english,indonesian,visualCue,clue,exampleSentenceEn,exampleSentenceId]):VocabWord=>({
 id:id+"-"+english,themeId:id,english,indonesian,visualCue,clue,exampleSentenceEn,exampleSentenceId,
 difficulty:english.length>4?"elementary":"beginner"
 }))
}))