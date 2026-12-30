# DESIGN.md: Jurnal Pribadi

**Design read:** jurnal harian di beranda dan portofolio di halaman Profil, untuk calon rekan kerja dan sesama developer. ENERGY 3 / RHYTHM 3 / MOTION 2.

Tema: desa pulau, dibuat khusus. Pada 27 Desember 2026 owner meminta suasana seperti Animal Crossing New Horizons dan Story of Seasons, menggantikan tema Garden. Hijau `#1F6B45` tetap menjadi warna utama. Token ada di `src/styles.css`.

- **Karakter:** ramah, ceria, rapi.
- **Dunia:** pulau siang hari: langit, bukit, kertas krem, papan nama, atap kios. Mode gelap adalah malamnya.
- **Momen:** kalender bulan berisi ubin kategori di depan bukit.
- **Ciri khas:** papan nama kuning yang miring di atas balon dialog.

| Keputusan | Alasan |
|---|---|
| Balon dialog dan kalender di layar pertama beranda | Pengunjung tahu ini website siapa, dan langsung melihat jurnalnya masih diisi |
| Istilah: "Log" untuk bagian dan menunya, "catatan" untuk tiap isinya | Pilihan pemilik, supaya kesannya tidak seperti buku harian. Kata "jurnal" tidak dipakai di website |
| Ikon batang kayu dengan tunas | "Log" berarti catatan dan batang kayu, silindernya mirip ikon basis data (DB, inisial pemilik), dan cocok dengan tema desa |
| Portofolio di halaman Profil, dengan kartu paspor | Permintaan owner 27 Desember 2026. Beranda berubah tiap hari, portofolio jarang berubah |
| Paspor: judul bergaris, foto dengan label miring, balon sapaan, makanan favorit, data bergaris, lambang zodiak (digambar sendiri), dan siluet pohon | Permintaan owner, terinspirasi paspor di Animal Crossing. Susunannya saja yang ditiru, semua gambarnya buatan sendiri. Umurnya dihitung API, tanggal lahirnya tidak pernah dikirim ke pengunjung |
| Proyek pertama selebar halaman, sisanya berpasangan | Owner menentukan mana yang utama lewat urutan di admin |
| Pita bergelombang dan garis miring | Atap kios Story of Seasons. Hanya untuk pengalaman, jurnal, dan filter |
| Satu warna dan ikon per kategori | Isi kalender terbaca tanpa membuka catatan. Tulisan kategori selalu ikut, jadi arti tidak bergantung pada warna |
| Delapan warna ubin, melebihi batas 3 warna antislop | Pemilik memilih warna dan ikon tiap kategori di admin. Pilihannya dibatasi supaya ikon gelapnya selalu terbaca, dan warnanya hanya dipakai di ubin dan kalender |
| Galeri masonry | Gambar tegak dan melebar tampil dalam bentuk aslinya. Yang sangat memanjang dipotong |
| Baloo 2 untuk judul dan angka | Bulat dan tebal, cocok dengan papan nama |
| Nunito untuk antarmuka dan bacaan | Ujung hurufnya bulat, tetap jelas di ukuran kecil |
| Radius 14, 20, dan 32 | Tombol dan isian, gambar, lalu panel |
| Bagian tanpa isi disembunyikan | Portofolio tidak menampilkan kotak kosong atau data karangan |
| Papan kayu Mading digambar sendiri: papan, serat, dan mata kayu | Permintaan owner. Warnanya dari batang di logo, dan menggelap di tema gelap |
| Enam warna pastel dan dua warna netral (putih, abu-abu) untuk kertas tempel, sama di kedua tema | Permintaan owner. Penulis memilih sendiri, dan tulisannya selalu tinta gelap supaya terbaca |
| Emoji hanya di balasan, isi yang diketik orang, dan satu di ajakan menulis Mading | Balasan singkat, teks atau emoji sampai 15 karakter, dan emoji di ajakan itu adalah pilihan owner. Ikon antarmuka tetap Phosphor |
| Tombol Kritik dan Saran memakai garis tepi, bukan warna penuh, dan tulisannya selalu tampil di samping ikon | Tempel Catatan tetap aksi utama Mading. Ikon balon saja mudah dikira tombol chat |
| Jumlah pengunjung di kertas pastel dengan selotip | Permintaan owner. Selotip membedakannya dari catatan pengunjung yang memakai pin. Hari sebelum pencatatan dimulai tidak digambar, supaya tidak terbaca sebagai nol |
| Warna kalender Mading selalu ditemani daftar acaranya | Jenis hari terbaca tanpa mengandalkan warna |
| Navigasi bawah di HP, juga di admin | Terjangkau jempol. Di halaman edit admin diganti tombol kembali, karena bawah layar dipakai tombol Simpan |
| Tombol kembali ke atas berwarna papan nama | Beranda panjang. Muncul setelah satu layar, dan bingkai kremnya membuatnya terlihat di atas pita mana pun |
| Rekap setahun memakai papan nama dan langit beranda, lalu kalender dua belas bulan | Kalender adalah ciri beranda, jadi rekapnya terasa seperti beranda yang ditarik menjadi setahun |
| Satu hari di kalender setahun hanya satu warna, dari kategori yang paling jarang | Catatan ngoding ada hampir tiap hari dan akan menutupi kejadian lain |
| Grafik jam rekap: hanya jam tersibuk yang berwarna penuh dan diberi angka | Satu hal yang dibaca lebih dulu. Angka lainnya ada di tabel |
| Grafik gym mulai dari nol, dan jarak titiknya mengikuti tanggal | Kenaikan beban tidak terlihat lebih besar dari kenyataannya, dan masa libur kelihatan |
| Kalender bulan di kolom kiri halaman catatan, hanya di layar lebar | Owner menunjukkan catatan pendek terlihat kosong di kiri. Di HP tidak ada kolom kiri |
| Tautan sebelum dan sesudahnya tetap di kategori yang sama | Pembaca catatan cafe lanjut ke cafe lain, bukan ke catatan ngoding otomatis |
| Suara pendek dan pelan, hanya di tombol, Mading, dan paspor. Tautan menu dan tombol editor diam | Permintaan owner 2026-12-28, asal tidak mengganggu. Yang ditekan terus-menerus akan cepat bikin capek |
| Suara menyala dari awal, dengan tombol mati di header | Baru berbunyi setelah pengunjung menekan sesuatu, dan pilihannya diingat |
| Papan Mading memakai masonry, urutan tetap dari yang terbaru | Permintaan owner 2026-12-28. Catatan pendek di sebelah catatan berfoto meninggalkan ruang kosong |
| Foto berurutan di isi catatan: dua kolom berakhir rata, tepi foto terpotong paling banyak 20% | Permintaan owner 2026-12-28. Foto Instagram sama besar, jadi jumlah ganjil dulu menyisakan satu foto sendirian |
| Tombol Wrapped berwarna kuning papan nama | Permintaan owner 2026-12-28. Sama dengan warna judul di halaman tujuannya |
| Kartu perkenalan dan bintang di beranda berjarak tetap dari atas, tidak mengikuti tinggi kalender | Owner melihat keduanya bergeser saat pindah ke bulan yang barisnya beda (2026-12-28) |
| Foto catatan berbingkai polaroid dengan selotip | Permintaan owner. Foto tampil utuh dengan tanggalnya, seperti foto yang ditempel di buku harian |
| Link Google Maps yang berdiri sendiri menjadi kartu lokasi, bukan peta | Pilihan owner 2026-12-30. Ringan, dan tidak ada data pengunjung yang dikirim ke Google sebelum diklik |
| Crop ada di dialog upload, sebelum fotonya dikirim | Permintaan owner 2026-12-30. Berlaku untuk cover dan foto di isi Log, dan bagian yang dibuang tidak pernah sampai ke server |
| Stabilo empat warna di isi Log, dengan tinta gelap di kedua tema | Permintaan owner 2026-12-30. Warna hurufnya tidak bisa diubah, supaya tetap terbaca di tema terang dan gelap |
| Scrollbar tipis berwarna tema | Permintaan owner |

**Gerak** (permintaan owner 27 Desember 2026: halus, sebagai suasana)

| Gerakan | Alasan |
|---|---|
| Awan bergeser 38 sampai 54 detik, daun pohon bergoyang tiap 6 detik | Desa terasa hidup tanpa menarik mata dari tulisan. Berhenti lewat tombol jeda di kepala situs, dan pilihannya diingat |
| Bintang berkedip bergantian tiap 3 sampai 6 detik | Permintaan owner. Hanya di tema gelap, dan ikut berhenti lewat tombol jeda |
| Papan nama berayun sekali saat halaman dibuka | Ciri khas website mendapat satu momen |
| Polaroid berayun sekali, dan gambar galeri membesar menjadi foto di catatannya | Menunjukkan bahwa keduanya gambar yang sama |
| Halaman dan tema berganti dengan memudar 220 ms | Pergantian tidak menyentak. Filter, pencarian, dan admin tetap seketika karena sering dipakai |
| Ubin miring, kartu terangkat, tombol mengecil saat ditekan | Tanda bahwa bagian itu bisa dipakai |
| Layar pembuka: batang kayu tergambar, tunas tumbuh, layar terbuka dari tengah (sekitar 3,6 detik, bisa dilewati) | Mengenalkan logo. Sekali sampai browser ditutup, tidak ada di admin, dan bisa dilewati dengan klik atau tombol apa pun. |
| Kalender naik pelan, lalu tanggal dan kategorinya muncul menyerong (sekitar 1 detik) | Kalender adalah isi utama beranda. Bersama papan nama dan polaroid, geraknya menunggu layar pembuka terbuka. |
| Catatan baru ditempel lalu pinnya menancap (sekitar 0,5 detik), dan catatan yang dihapus hilang di balik kepulan debu | Permintaan owner. Menunjukkan catatannya sudah masuk papan atau sudah hilang. Hanya catatan itu yang bergerak |
| Isi papan ditempel berurutan dengan jeda 60 ms (sekitar 1 detik) saat Mading dibuka atau halaman papannya diganti | Permintaan owner. Menunjukkan bahwa isi papannya berganti. Semua catatan langsung ada di halaman, jadi tidak ada yang menunggu digulir |
| Paspor dilempar masuk seperti kartu lalu labelnya ditempel (sekitar 1,1 detik) saat kartunya masuk layar | Permintaan owner. Paspor adalah momen utama halaman Profil. Di HP animasinya menunggu sampai kartunya terlihat |
| Stempel ARRIVED dengan tanggal hari ini, dicap setelah paspor mendarat | Permintaan owner. Digambar sendiri dari garis tepi logo, dengan warna `--color-stamp` yang cuma dipakai di sini |
| Judul dan tombol X di dialog tetap di tempat, hanya isinya yang digulir | Permintaan owner. Scrollbar dijauhkan dari sudut melengkung |
| Daftar Log dan papan Kata Warga digulir di dalam kotak, ujungnya memudar | Permintaan owner, supaya halamannya tidak kepanjangan. Pudarnya hanya ada selama masih ada isi di arah itu. Tingginya disisakan supaya di HP halamannya tetap bisa digulir dari luar kotak |
| Editor Mading cuma tebal, miring, coret, daftar poin, dan emoji | Kertasnya kecil dan maksimal 255 karakter. Emoji di panel ini adalah isi yang dipilih orang, ikon tombolnya tetap Phosphor |
| Kustom Paspormu: isian langsung di kartu, tanpa label tertulis | Permintaan owner: cukup placeholder. Ikon tetap tampil, dan tiap isian punya nama untuk pembaca layar. Hasilnya digambar dengan canvas, bukan HTML |
| Panduan tiga langkah di Mading, sekali di kunjungan pertama dan bisa diulang dari ikon tanda tanya | Permintaan owner. Hanya di Mading, karena cuma di sini pengunjung bisa mengisi sesuatu |
| Kerangka halaman memudar pelan | Tanda halaman sedang dimuat. Baru muncul setelah 300 ms. |

Semua gerakan mati kalau perangkat meminta gerak dikurangi.

**Halaman error** memakai pemandangan pulau yang sama. Angka nolnya diganti penampang batang kayu dari logo. Teksnya selalu menyebut apa yang terjadi dan apa yang bisa dilakukan, dan tidak pernah menampilkan pesan teknis. `deploy/gangguan.html` di backend adalah versi mandiri untuk saat website mati, jadi warnanya disalin dari `src/styles.css`.

**Batas:** pemandangan di `src/components/scenery.tsx` digambar sendiri. Jangan memasang gambar, huruf, logo, atau musik dari Nintendo, Marvelous, atau Pokémon. Kit Figma yang dijadikan referensi memuat aset game, jadi hanya suasananya yang diambil. Pengecualian pertama atas permintaan pemilik: ikon Poké Ball untuk kategori Pokémon, digambar sendiri satu warna di `src/components/pokeball-icon.tsx`. Pengecualian kedua, juga atas permintaan pemilik (2026-12-28): sprite dan data dari PokeAPI, untuk Tim Pokémon di Profil dan paspor, stiker di catatan Mading, dan sisipan di isi Log, selalu disertai keterangan hak cipta. Jangan dipakai sebagai logo, hiasan, atau di bagian lain.

Tidak dipakai: glow, bayangan, emoji sebagai ikon, label huruf besar di atas judul, foto stok.
