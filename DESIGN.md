# DESIGN.md: Jurnal Pribadi

**Design read:** portofolio pribadi dengan jurnal harian, untuk calon rekan kerja dan sesama developer. ENERGY 3 / RHYTHM 3 / MOTION 1.

Tema: desa pulau, dibuat khusus. Pada 27 Desember 2026 owner meminta suasana seperti Animal Crossing New Horizons dan Story of Seasons, menggantikan tema Garden. Hijau `#1F6B45` tetap menjadi warna utama. Token ada di `src/styles.css`.

- **Karakter:** ramah, ceria, rapi.
- **Dunia:** pulau siang hari: langit, bukit, kertas krem, papan nama, atap kios. Mode gelap adalah malamnya.
- **Momen:** layar pertama dengan bukit, dan kalender bulan berisi ubin kategori.
- **Ciri khas:** papan nama kuning yang miring di atas balon dialog.

| Keputusan | Alasan |
|---|---|
| Balon dialog dan kartu paspor di layar pertama | Memperkenalkan pemilik seperti bertemu warga desa. Nama menjadi judul halaman |
| Proyek pertama selebar halaman, sisanya berpasangan | Owner menentukan mana yang utama lewat urutan di admin |
| Pita bergelombang dan garis miring | Atap kios Story of Seasons. Hanya untuk pengalaman, jurnal, dan saringan |
| Satu warna dan ikon per kategori | Isi kalender terbaca tanpa membuka catatan. Tulisan kategori selalu ikut, jadi arti tidak bergantung pada warna |
| Lima warna ubin, melebihi batas 3 warna antislop | Tiap warna punya satu arti tetap, dan hanya dipakai di ubin dan hari kalender |
| Baloo 2 untuk judul dan angka | Bulat dan tebal, cocok dengan papan nama |
| Nunito untuk antarmuka dan bacaan | Ujung hurufnya bulat, tetap jelas di ukuran kecil |
| Radius 14, 20, dan 32 | Tombol dan isian, gambar, lalu panel |
| Bagian tanpa isi disembunyikan | Portofolio tidak menampilkan kotak kosong atau data karangan |
| Navigasi bawah di HP | Terjangkau jempol |
| Tombol kembali ke atas berwarna papan nama | Beranda panjang. Muncul setelah satu layar, dan bingkai kremnya membuatnya terlihat di atas pita mana pun |
| Scrollbar tipis berwarna tema | Permintaan owner |

**Batas:** pemandangan di `src/components/scenery.tsx` digambar sendiri. Jangan memasang gambar, huruf, logo, atau musik dari Nintendo, Marvelous, atau Pokemon. Kit Figma yang dijadikan referensi memuat aset game, jadi hanya suasananya yang diambil.

Tidak dipakai: glow, bayangan, emoji sebagai ikon, label huruf besar di atas judul, foto stok.
