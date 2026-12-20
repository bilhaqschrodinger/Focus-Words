# FocusWords 3D Interaktif

Permainan kosakata Inggris untuk anak penutur bahasa Indonesia usia 6-12 tahun. Bisa dimainkan sendiri atau bersama orang tua dan guru. FocusWords adalah alat bantu belajar. Aplikasi ini tidak mendiagnosis atau mengobati ADHD.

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

- Ada tiga tahap dengan tiga atau lima kata unik. Durasi 3-5 menit adalah perkiraan. Anak bebas mengatur tempo dan berhenti tanpa hitung mundur.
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

Di **Pengaturan  Untuk pendamping  Impor tema**, pilih `authoring/contoh-tema.json` untuk mencoba sepuluh kata tentang langit dan cuaca. Periksa contoh, petunjuk, dan terjemahan, lalu tekan **Setujui dan gunakan**. Satu tema tambahan dapat aktif. Audio kata impor menggunakan suara Inggris di perangkat dan mungkin memerlukan jaringan jika suara lokal belum terpasang. Tiga puluh kata bawaan memiliki rekaman lokal cadangan. Pengaturan pelafalan otomatis tidak mematikan tombol putar manual.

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
- Audio cadangan dari [WordAudio](https://github.com/mrcraked/WordAudio), kredit @mrcracked, lisensi MIT di `public/voice/LICENSE.txt`. Ilustrasi tema dan logo dibuat sebagai komponen SVG. Tampilan emoji mengikuti perangkat.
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
