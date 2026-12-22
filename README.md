# FocusWords 3D Interaktif

FocusWords mengajak anak penutur bahasa Indonesia usia 6–12 tahun belajar 30 kata bahasa Inggris lewat mainan 3D, suara, dan enam petualangan bersama Piko. Anak bisa bermain sendiri atau didampingi orang tua dan guru.

[Mainkan FocusWords](https://focuswords-piko.billy-0382.chatgpt.site) · [Lihat enam episode](#mode-cerita) · [Jalankan secara lokal](#menjalankan-proyek)

![Episode Kereta Piko dengan instruksi dua bahasa dan jalur kereta menuju kastel](docs/kereta-piko.png)

Di episode **Kereta Piko**, anak mendengar instruksi “Pick up the key. Go to the castle!” lalu memutar rel agar Piko mengambil kunci sebelum menuju kastel.

FocusWords adalah alat bantu belajar. Aplikasi ini tidak mendiagnosis atau mengobati ADHD.

## FocusWords di Android

[Buka FocusWords di Chrome](https://focuswords-piko.billy-0382.chatgpt.site). Di beranda, pilih **Pengaturan → Untuk orang tua · Kunci di Android** untuk membaca panduan dan memasang aplikasi bila opsi instalasi tersedia. Setelah kunjungan pertama berhasil tersimpan, aplikasi web dapat dimuat ulang tanpa jaringan selama data situs masih tersedia. Progres dan setelan disimpan di browser masing-masing dan tidak berpindah otomatis dari berkas HTML.

Gunakan [Instal di Chrome](https://support.google.com/chrome/answer/9658361?hl=id&co=GENIE.Platform%3DAndroid), buka ikon FocusWords, lalu gunakan [fitur sematkan aplikasi Android](https://support.google.com/android/answer/9455138?hl=id). Pastikan membuka pin meminta kunci layar yang hanya diketahui orang tua. Uji dulu sebelum memberikan perangkat kepada anak. Menyematkan browser masih memungkinkan berpindah tab. Situs tidak mengendalikan kunci perangkat dan tidak meminta PIN Android.

Untuk menyiapkan berkas situs statis dari proyek, jalankan `npm run web`. Sajikan isi `outputs/web/` pada root situs HTTPS. Build ini menyertakan manifest, ikon, dan service worker. Versi HTML mandiri tetap tersedia di `outputs/FocusWords-Interaktif.html`.

## Mode Orang Tua

Di beranda, ketuk ikon perisai atau buka **Pengaturan → Mode Orang Tua**. Pilih 15, 30, atau 45 menit. Buat dan konfirmasikan PIN 6 digit untuk sesi tersebut. Pilih PIN yang berbeda dari kunci perangkat. Simpan PIN sampai sesi ditutup karena FocusWords tidak menyediakan pemulihan PIN.

Timer berlaku di semua aktivitas. Waktu terus berjalan jika tab ditutup. Setelah habis, permainan berhenti dan layar istirahat meminta PIN orang tua. Untuk berhenti lebih awal, ketuk timer di beranda atau buka **Pengaturan → Mode Orang Tua** dari permainan, lalu pilih **Akhiri sesi** setelah memasukkan PIN. Lima kesalahan berturut-turut memicu jeda 30 detik.

Batas waktu, penghitung percobaan, salt, dan hasil verifikasi PIN disimpan secara lokal, terpisah dari data belajar. PIN tidak perlu dikirim ke server. Menutup sesi dengan PIN menghapus data sesi dan mempertahankan progres yang tersimpan. Mode ini memerlukan penyimpanan lokal dan Web Crypto. Gunakan situs HTTPS. Pembatasan ini hanya berlaku untuk sesi dalam browser dan profil yang sama. Untuk mengunci perangkat Android, ikuti panduan sematan aplikasi di atas.

## Mode Cerita

- **Episode 1 · Piko dan Pintu Bulan**. Nyalakan lampu Piko, pilih kucing atau anjing, lalu cari jalan pulang.
- **Episode 2 · Pesta di Pulau Bintang**. Bunyikan lonceng, pilih bebek atau lebah, siapkan bekal, dan bagikan kue ulang tahun.

- **Episode 3 · Pos Awan Piko**. Terbang di antara pulau-pulau awan untuk menyelamatkan kiriman yang diterbangkan angin.

- **Episode 4 · Konser Cahaya Piko**. Mainkan empat alat musik, tiru irama, dan ciptakan lagu sendiri.

- **Episode 5 · Kafe Es Krim Piko**. Layani tiga pelanggan di tepi laut sambil belajar kata kerja dan nama bahan dalam bahasa Inggris.

- **Episode 6 · Kereta Piko**. Putar rel, atur percabangan dan bawa kereta melewati tiga peta.

Pilih **Mode Cerita** di beranda lalu pilih episode. Pada Episode 1–3, ikon pengeras suara memutar suara Piko dalam bahasa Inggris. Pada Episode 1 dan 2, setiap jalur mengenalkan lima kata. Empat jawaban memberi masing-masing satu bintang. Pilihan teman bebas dan tidak dinilai.

Dengan **Tampilan 3D** aktif, jelajahi Lembah Bulan atau Pulau Bintang dari sudut pandang orang ketiga. Gunakan WASD, tombol panah, joystick di kiri bawah, atau ketuk tanah untuk berjalan. Geser layar untuk memutar kamera. Tombol R atau ikon kompas mengatur ulang sudut pandang. Ketuk tanda seru, pilih **Ke tujuan**, atau tekan **E** untuk menghampiri tujuan dan berinteraksi. Jika sudah dekat, gunakan tombol aksi yang muncul. Escape membatalkan perjalanan otomatis. Tekan Escape atau tanda silang untuk meninggalkan pertanyaan yang belum terjawab.

Three.js 0.187.0 dan semua model prosedural ikut dalam HTML offline. Mode Tenang menghentikan gerak latar dan mengurangi ayunan kamera. Jika WebGL 2 tidak tersedia atau Tampilan 3D dimatikan, cerita memakai ilustrasi 2D. Batas penjelajahan mengikuti kawasan di antara pagar. Sungai, rumah, pegunungan, dan laut menjadi latar.

Tombol rumah menyimpan tahap cerita, termasuk jawaban pada misi aktif, selama penyimpanan lokal tersedia. Karakter mulai lagi di dekat tujuan tahap tersebut. Pilih **Lanjutkan** pada episode yang ingin diteruskan di browser yang sama. Setiap episode memiliki penanda progres sendiri. Setelah tamat, ketuk kata untuk mengulang bunyinya atau ulangi cerita dengan teman lain.

Dunia, kontrol, dan kamera berada di `app/valley/` dan `app/Valley.tsx`. Tes `tests/valley.test.ts` memeriksa jarak, kecepatan, dan batas gerak. Alur dan progres ada di `app/episode.ts`, antarmuka di `app/Story.tsx`, dan ilustrasi SVG di `app/MoonForest.tsx`. Tes `tests/story.test.ts` memeriksa kedua jalur, pemulihan sesi, dan bintang.

### Episode 3 · Pos Awan Piko

Seret di langit untuk menggambar jalur pesawat atau ketuk titik tujuan. Gunakan WASD atau panah untuk menerbangkan pesawat langsung. Tab lalu Enter atau Spasi juga bisa dipakai untuk memilih tujuan. Esc membatalkan rute. Tekan R untuk mendengar instruksi lagi. Ikon lampu menandai sasaran.

1. Ambil ikan lalu terbang ke kucing.
2. Lewati cincin B, A, L, L secara berurutan. Kedua cincin L boleh dilewati dalam urutan mana pun. Antar bola ke anjing.
3. Muat keju dan apel dalam urutan pilihanmu. Turunkan paket paling atas dahulu. Kuda menerima apel dan beruang menerima keju.

Setiap penerbangan menyimpan muatan dan sasaran yang telah diselesaikan jika penyimpanan browser tersedia. Delapan kosakata memberi delapan bintang per putaran. Salah tujuan tidak membuang paket. Mode Tenang menghentikan animasi tambahan dan mode 2D menyediakan kontrol yang sama. Logika ada di `app/sky/` dan diuji dalam `tests/sky.test.ts`.

### Episode 4 · Konser Cahaya Piko

1. Ketuk alat atau tekan **1** (drum), **2** (guitar), **3** (piano), dan **4** (bell) untuk menyalakan semua lampu. Setiap alat memperlihatkan nama Inggris dan artinya.
2. Pilih **Dengarkan** atau tekan **R** untuk mendengar dan melihat contoh. Tiru tiga pola sepanjang dua, tiga, dan empat nada. Tidak perlu mengikuti tempo. Salah tekan memberi petunjuk tanpa menghapus nada yang sudah tepat.
3. Susun delapan nada bebas. Ketuk slot terisi untuk mengganti satu nada. Atur tempo dan tekan **R** untuk mencoba atau mementaskan lagu. **Esc** menghentikan pemutaran. Setelah pentas, pilih **Simpan WAV**, **Edit**, atau **Ulangi misi**. Memulai ulang episode menghapus lagu setelah konfirmasi.

Empat lampu, tiga pola, dan satu pentas memberi total delapan bintang. Progres dan lagu tersimpan di browser yang sama jika penyimpanan lokal tersedia. Ikon pengeras suara mengatur musik. Pelafalan Piko mengikuti pengaturan suara. Mode Tenang mengurangi gerakan dan volume alat musik. Audio dibuat di perangkat tanpa mikrofon. Kode ada di `app/concert/` dan pengujiannya di `tests/concert.test.ts`.

### Episode 5 · Kafe Es Krim Piko

Setelah konser, buka kafe untuk Mimi, Bobi, dan Piko. Lihat daftar pesanan di kanan. Tekan **R** atau ikon pengeras suara untuk mendengar instruksi lagi. Seluruh misi bisa dimainkan tanpa batas waktu.

1. **Mimi** ingin satu rasa dengan meses. Seret es krim ke mangkuk atau ketuk rasanya. Usap tiga bintang atau ketuk satu per satu untuk menaburkan meses.
2. **Bobi** ingin dua rasa. Tahan tombol tuang atau ketuk beberapa kali untuk menambahkan saus karamel. Saus akan berhenti sendiri setelah penuh.
3. **Piko** ingin tiga rasa lengkap dengan saus, meses, dan ceri. Seret ceri ke atas es krim atau ketuk tombol ceri.

Untuk menyajikan, seret mangkuk ke pelanggan atau ketuk **Sajikan**. Tombol **1**, **2**, **3** memilih rasa atau lokasi meses. **E** menuang saus, menambahkan ceri, menyajikan, atau beralih ke pelanggan berikutnya sesuai langkah aktif. **Esc** membatalkan gerakan yang sedang berlangsung. Setiap pesanan yang selesai memberi satu bintang. Pilih **Pesanan baru** setelah tamat untuk mengacak urutan rasa.

Setiap langkah, termasuk takaran karamel dan lokasi meses, disimpan jika penyimpanan browser tersedia. Mode Tenang mengurangi gerak dan menonaktifkan bunyi bintang. Mode 2D tersedia tanpa WebGL. Kode ada di `app/cafe/` dan tes di `tests/cafe.test.ts`.

### Episode 6 · Kereta Piko

Ketuk petak kuning atau tekan angka yang tertera untuk memutar rel atau mengalihkan percabangan. Jalur putus-putus pada percabangan sedang tidak aktif. Tekan **E** atau pilih **Jalankan** untuk berangkat. Tekan **E** lagi atau **Esc** untuk menghentikan perjalanan. **R** mengulang instruksi Inggris, **Z** membatalkan perubahan rel terakhir, dan **H** menyorot satu langkah menuju solusi. Tombol **Ulang** mengembalikan rel misi aktif ke posisi awal.

1. **Farm**. Sambungkan dua tikungan agar Piko bisa menyeberangi jembatan menuju peternakan.
2. **Beach**. Alihkan percabangan agar Piko sampai di pantai.
3. **Castle**. Arahkan kereta melewati kunci emas sebelum menuju kastel.

Satu bintang diberikan saat kereta tiba di tujuan yang benar. Tidak ada batas waktu. Jika kereta salah arah, ubah rel dan coba lagi. Posisi rel dan 100 perubahan terakhir disimpan selama penyimpanan lokal tersedia. Memuat ulang saat kereta bergerak mengembalikan kereta ke titik awal dengan susunan rel yang sama. Mode Tenang memperlambat kereta dan menonaktifkan bunyi bintang. Tampilan 2D menggunakan rute yang sama.

Logika jalur, pencarian langkah terpendek dan progres ada di `app/rail/network.ts`. Peta SVG, lokomotif 3D, serta antarmuka berada di `app/rail/`. Pengujian `tests/rail.test.ts` memeriksa semua susunan rel, solusi unik, penilaian, pemulihan dan pembatalan langkah.

### Suara Piko

Klip di `public/piko` berisi 30 kosakata, 4 pelafalan alat musik, dan 46 klip instruksi bahasa Inggris. Suara sintetis dibuat dengan Microsoft Zira lokal dan diolah agar terdengar lebih tinggi. Klip WAV disertakan dalam HTML mandiri. Pengaturan pelafalan otomatis dan kecepatan suara berlaku untuk keenam episode. Teks narasi bahasa Indonesia tampil di layar. Materi impor menggunakan suara yang tersedia di perangkat.

## Mainan 3D interaktif

Latar biru lembut, teks biru tua dan tanda centang membantu membedakan pilihan aktif. Warna mainan dipertahankan agar mudah dikenali.

Pilih tema bawaan dan tekan **Jelajahi 3D** untuk bermain bebas. Panah kiri dan kanan di bawah mainan berpindah di antara sepuluh kata. Suara diputar saat ikon pengeras suara ditekan. Menjelajah tidak memengaruhi bintang atau jadwal latihan.

- Tekan **Putar** dan geser langsung pada mainan. Geser ke kiri atau kanan untuk melihat seluruh kelilingnya. Geser ke atas atau bawah untuk melihat bagian atas atau bawahnya.
- Ketuk mainan untuk menekannya sebentar. Hewan dapat mengedipkan mata. Pilih **Tarik**, tahan bagian mainan yang ingin ditarik, lalu geser dan lepaskan. Hingga empat titik sentuh bisa ditarik bersamaan di perangkat yang mendukung.
- Tombol panah melingkar mengembalikan arah awal dan memilih Putar. Pengguna papan ketik dapat menekan Tab hingga mainan terpilih, memakai tombol panah untuk memutar atau menarik sesuai pilihan, menekan Spasi untuk mengetuk, dan menekan Home untuk mengembalikan arah.
- **Mode Tenang** atau preferensi sistem untuk mengurangi gerak mematikan kedipan, efek ketukan dan pantulan. Jarak tarikan juga dibatasi. Anak masih bisa memutar mainan sendiri.
- Dalam **Mulai Main**, kontrol lengkap tampil saat Kenalan Kata. Pada Susun Huruf, mainan tetap bisa diputar. Pada Tebak Arti, mainan disembunyikan agar tidak membocorkan jawaban. Matikan **Tampilan 3D** di pengaturan jika ingin memakai tampilan sederhana.

Seluruh 30 mainan dibuat dari geometri di folder **app/toys**. Peramban menggambarnya dengan WebGL2 atau perender segitiga berbasis CPU ketika WebGL2 tidak tersedia. Kecepatan respons bergantung pada perangkat. Gambar WebP yang dibuat dengan bantuan AI di **public/clay** dipakai untuk sampul tema, ringkasan, dan cadangan jika canvas gagal. Tema impor memakai emoji yang disertakan dalam berkas tema.

## Cara bermain

Buka **FocusWords-Interaktif.html** yang disertakan dalam paket dengan browser modern. Semua kode, font, gambar dan audio bawaan ada di file itu. Tidak perlu koneksi atau akun. Jika browser menampilkan kode atau menyaring JavaScript di pratinjau, unduh dan buka file aslinya di Chrome, Edge, Firefox, atau Safari.

1. Pilih Hewan, Buah & Makanan, atau Di Rumah. Setiap tema berisi sepuluh kata.
2. Tekan **Mulai Main**. Kenali kata dan artinya, pilih satu dari tiga jawaban, lalu susun huruf dalam bahasa Inggris. Tanda pengeras suara memutar pelafalan.
3. Buka roda gigi untuk mengubah jeda satu detik, pelafalan otomatis, kecepatan, Mode Tenang, efek suara, atau panjang sesi. Perubahan panjang sesi berlaku mulai sesi berikutnya. Mode Tenang mematikan bunyi bintang dan gerakan tambahan. Pelafalan bisa diatur terpisah.
4. Buka **Progres** untuk melihat kata yang dilatih, penguasaan, jumlah bintang, dan jumlah hari latihan berturut-turut. Selesaikan sesi agar harinya tercatat.

Progres dan pengaturan tersimpan di localStorage browser. Dukungan penyimpanan untuk berkas lokal bergantung pada browser. Berpindah perangkat, memindahkan file, memakai mode privat, atau menghapus data browser dapat menghilangkan akses ke progres. Versi lokal dan versi server memiliki ruang penyimpanan terpisah. Jika penyimpanan ditolak, sesi tetap dapat dimainkan di memori.

## Aturan belajar

- Ada tiga tahap dengan tiga atau lima kata unik. Durasi 3–5 menit adalah perkiraan. Anak bebas mengatur tempo dan berhenti tanpa hitung mundur.
- Setiap jawaban arti atau ejaan yang selesai menghasilkan satu bintang, termasuk latihan ulang. Tidak ada pengurangan bintang. Kata dengan lima atau enam huruf mendapat huruf pertama secara otomatis.
- Kesalahan pertama memicu pelafalan lambat jika audio otomatis aktif. Kesalahan kedua memunculkan petunjuk. Pada pilihan arti, dua kartu salah membuat satu jawaban tersisa sehingga sorotan langsung muncul. Pada ejaan, bantuan menyorot huruf yang benar setelah kesalahan ketiga.
- Setelah jawaban diperbaiki, kemunculan ulang pertama dijadwalkan sesudah dua kartu lain. Jika tahap berikutnya sudah menempatkan kata itu pada posisi tersebut, kartu tersebut digunakan. Di ujung sesi, sistem menyisipkan latihan arti yang lebih mudah. Setiap kata hanya dapat memicu satu pengulangan tambahan per sesi.
- Setiap soal yang dijawab tanpa kesalahan menaikkan tingkat satu langkah hingga 5. Jika perlu bantuan, tingkat turun satu langkah hingga batas 0. Waktu tinjau berikutnya menjadi 10 menit setelah kesalahan, atau 1, 2, 4, 7, dan 14 hari sesuai tingkat. Kata jatuh tempo dipadukan dengan kata baru. Setelah persediaan kata baru habis, sesi berikutnya memakai kata lama.
- Hari mengikuti tanggal lokal perangkat. Rangkaian hari masih berlaku jika latihan terakhir kemarin.

## Menjalankan proyek

Gunakan Node.js 24 dan npm. Dari direktori berisi package.json jalankan perintah berikut.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Untuk menguji dan menyiapkan versi produksi gunakan perintah berikut.

```sh
npm run check
npm test
npm run build
npm start
```

Untuk membuat ulang berkas mandiri, jalankan `npm run portable`. Hasilnya ada di `outputs/FocusWords-Interaktif.html`. Perintah ini memakai komponen permainan yang sama dengan Next.js, menggunakan esbuild dan Tailwind PostCSS untuk menyatukannya. Distribusi mandiri adalah jalur penggunaan tanpa jaringan. Versi Next.js perlu server aktif.

## Menyiapkan materi tambahan

Di **Pengaturan → Untuk pendamping → Impor tema**, pilih `authoring/contoh-tema.json` untuk mencoba sepuluh kata tentang langit dan cuaca. Periksa contoh, petunjuk, dan terjemahan, lalu tekan **Setujui dan gunakan**. Satu tema tambahan dapat aktif. Audio kata impor menggunakan suara Inggris di perangkat dan mungkin memerlukan jaringan jika suara lokal belum terpasang. Tiga puluh kata bawaan memakai klip suara lokal. Pengaturan pelafalan otomatis tidak mematikan tombol putar manual.

### Alat editorial opsional untuk profesional dewasa

Direktori `authoring/` memuat alat baris perintah terpisah bagi penyusun materi berusia 18 tahun ke atas yang memenuhi [ketentuan Gemini API](https://ai.google.dev/gemini-api/terms). Simpan alat dan kredensial di lingkungan kerja penyusun. Jangan pasang alat di perangkat bermain anak. Hanya bagikan materi statis yang telah diperiksa. Tidak ada akses Gemini dari permainan maupun API server yang dapat dipanggil anak.

Siapkan variabel lingkungan `GEMINI_API_KEY` di mesin penyusun materi. Model bawaan adalah `gemini-3.1-flash-lite`. Jika perlu, atur `GEMINI_MODEL` ke model lain yang mendukung [keluaran JSON terstruktur](https://ai.google.dev/gemini-api/docs/structured-output). Jalankan dari akar proyek dengan Node.js 24.

```sh
node authoring/create.ts "Kendaraan"
```

Alat ini memerlukan internet dan dapat memakai kuota berbayar. Masukkan topik umum saja, tanpa nama atau data anak. Alat mengirim topik dan instruksi editorial untuk menghasilkan sepuluh kata, emoji, contoh kalimat, serta petunjuk konteks dan ejaan. Ia tidak membaca riwayat anak. Hasil valid disimpan sebagai `draft-<waktu>.json`. Periksa kesesuaian usia dan ketepatan bahasa secara manual. Validasi struktur tidak menjamin kebenaran isi. Jika keluaran tidak sesuai, perbaiki materi dengan mengikuti format contoh. Permainan memilih petunjuk secara lokal saat latihan berlangsung.

## Implementasi

- Next.js App Router, React, TypeScript strict, Tailwind CSS, Framer Motion dan Zustand. Modul inti Zustand v5.0.8 disertakan dari [sumber resmi](https://github.com/pmndrs/zustand/tree/v5.0.8/src) dengan lisensi MIT di `vendor/zustand/LICENSE`.
- `app/srsEngine.ts` mengatur urutan soal, tingkat, tinjauan, dan rangkaian hari. `app/repository.ts` memisahkan penyimpanan dari logika permainan. Untuk sinkronisasi basis data, tambahkan adapter yang membaca dan menyimpan profil melalui backend serta menangani operasi asinkron di lapisan penyimpanan.
- Nunito dari [Google Fonts](https://github.com/google/fonts/tree/main/ofl/nunito) dimuat lewat next/font/local agar build tidak perlu mengambil font dari internet. Lisensi SIL OFL ada di `app/OFL.txt`.
- Arsip audio lama di `public/voice` berasal dari [WordAudio](https://github.com/mrcraked/WordAudio), kredit @mrcracked, lisensi MIT di `public/voice/LICENSE.txt`. Ilustrasi tema dan logo dibuat sebagai komponen SVG. Tampilan emoji mengikuti perangkat.
- `tests/game.test.ts` menguji render semua model, rotasi, respons sentuhan, koleksi, jadwal, ejaan, validasi impor, penyimpanan, dan kontrak Gemini dengan respons tiruan.

## Dasar keputusan desain

Tinjauan [da Silva dkk. (2023)](https://doi.org/10.1007/s44192-022-00030-1) menjadi konteks umum tentang neurobiologi dan keragaman ADHD. Hubungan di bawah adalah hipotesis desain dari spesifikasi produk. Tinjauan tersebut tidak menguji FocusWords atau memvalidasi jeda, lama sesi, maupun interval tinjau yang dipakai.

| Aspek yang dipertimbangkan | Penerapan dalam permainan |
| --- | --- |
| Motivasi dan pemrosesan hadiah, termasuk striatum | Bintang langsung dan bunyi lembut setelah menjawab |
| Perhatian dan memori kerja, termasuk korteks prefrontal | Satu soal per layar, tiga pilihan, maksimal lima kata baru |
| Pemantauan kesalahan dan regulasi emosi, termasuk korteks singulat anterior | Umpan balik ramah, petunjuk bertahap dan kesempatan mencoba ulang |
| Persepsi waktu dan peran serebelum | Indikator tahapan dan jumlah kata tanpa hitung mundur |
| Keragaman kebutuhan belajar | Mode Tenang, jeda masukan, pilihan audio dan panjang sesi |
